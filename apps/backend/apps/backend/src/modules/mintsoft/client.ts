/**
 * Thin, dependency-free client for the Mintsoft REST API.
 *
 * Auth (since 1 May 2024): POST /api/Auth with { Username, Password } returns an
 * API key, which is sent on every request in the `ms-apikey` header. Keys expire
 * after 24h unless an admin sets the user's key to "never expire" – if you have a
 * static key, set MINTSOFT_API_KEY and the username/password are not needed.
 */

export type MintsoftClientOptions = {
  baseUrl?: string
  apiKey?: string
  username?: string
  password?: string
  /** ms timeout per request */
  timeout?: number
  logger?: { info: (m: string) => void; warn: (m: string) => void; error: (m: string) => void }
}

export class MintsoftApiError extends Error {
  status: number
  body: unknown
  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = "MintsoftApiError"
    this.status = status
    this.body = body
  }
}

const KEY_TTL_MS = 23 * 60 * 60 * 1000 // refresh an hour before Mintsoft's 24h expiry

export class MintsoftClient {
  private baseUrl: string
  private staticKey?: string
  private username?: string
  private password?: string
  private timeout: number
  private cachedKey?: { key: string; expires: number }
  private logger?: MintsoftClientOptions["logger"]

  constructor(opts: MintsoftClientOptions) {
    this.baseUrl = (opts.baseUrl || "https://api.mintsoft.co.uk").replace(/\/+$/, "")
    this.staticKey = opts.apiKey || undefined
    this.username = opts.username || undefined
    this.password = opts.password || undefined
    this.timeout = opts.timeout ?? 30_000
    this.logger = opts.logger

    if (!this.staticKey && !(this.username && this.password)) {
      this.logger?.warn(
        "[mintsoft] No credentials configured – set MINTSOFT_API_KEY or MINTSOFT_USERNAME + MINTSOFT_PASSWORD"
      )
    }
  }

  get isConfigured() {
    return !!(this.staticKey || (this.username && this.password))
  }

  // ---------------------------------------------------------------- auth

  private async getKey(forceRefresh = false): Promise<string> {
    if (this.staticKey) return this.staticKey
    if (!forceRefresh && this.cachedKey && this.cachedKey.expires > Date.now()) {
      return this.cachedKey.key
    }
    if (!this.username || !this.password) {
      throw new MintsoftApiError("Mintsoft credentials are not configured", 0, null)
    }
    const res = await this.raw("POST", "/api/Auth", {
      body: { Username: this.username, Password: this.password },
      auth: false,
    })
    // Mintsoft returns the key either as a bare JSON string or inside an object
    const key =
      typeof res === "string"
        ? res
        : (res as any)?.ApiKey ?? (res as any)?.APIKey ?? (res as any)?.Key ?? (res as any)?.key
    if (!key || typeof key !== "string") {
      throw new MintsoftApiError("Mintsoft auth did not return an API key", 0, res)
    }
    this.cachedKey = { key: key.replace(/^"|"$/g, ""), expires: Date.now() + KEY_TTL_MS }
    return this.cachedKey.key
  }

  // ------------------------------------------------------------- transport

  private async raw(
    method: "GET" | "POST" | "PUT" | "DELETE",
    path: string,
    opts: { query?: Record<string, any>; body?: unknown; auth?: boolean; retried?: boolean } = {}
  ): Promise<any> {
    const url = new URL(this.baseUrl + path)
    for (const [k, v] of Object.entries(opts.query ?? {})) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v))
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
      // Mintsoft's docs note blocked calls can be fixed by sending a User-Agent
      "User-Agent": "medusa-mintsoft/1.0",
    }
    if (opts.body !== undefined) headers["Content-Type"] = "application/json"
    if (opts.auth !== false) headers["ms-apikey"] = await this.getKey()

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), this.timeout)
    let res: Response
    try {
      res = await fetch(url, {
        method,
        headers,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        signal: controller.signal,
      })
    } catch (e: any) {
      throw new MintsoftApiError(`Mintsoft ${method} ${path} failed: ${e?.message ?? e}`, 0, null)
    } finally {
      clearTimeout(timer)
    }

    const text = await res.text()
    let parsed: any = text
    try {
      parsed = text ? JSON.parse(text) : null
    } catch {
      /* not JSON – keep text */
    }

    // Expired / rotated key: refresh once (only meaningful for username/password auth)
    if (res.status === 401 && opts.auth !== false && !opts.retried && !this.staticKey) {
      await this.getKey(true)
      return this.raw(method, path, { ...opts, retried: true })
    }

    if (!res.ok) {
      const msg =
        (parsed && (parsed.Message || parsed.message || parsed.ExceptionMessage)) ||
        (typeof parsed === "string" ? parsed.slice(0, 300) : res.statusText)
      throw new MintsoftApiError(`Mintsoft ${method} ${path} → ${res.status}: ${msg}`, res.status, parsed)
    }
    return parsed
  }

  get<T = any>(path: string, query?: Record<string, any>): Promise<T> {
    return this.raw("GET", path, { query })
  }
  post<T = any>(path: string, body?: unknown, query?: Record<string, any>): Promise<T> {
    return this.raw("POST", path, { body, query })
  }
  put<T = any>(path: string, body?: unknown, query?: Record<string, any>): Promise<T> {
    return this.raw("PUT", path, { body, query })
  }

  // ------------------------------------------------------------- endpoints

  /** PUT /api/Order – create an order. Returns the Mintsoft order id. */
  async createOrder(order: MintsoftOrderInput): Promise<{ orderId: number; raw: any }> {
    const res = await this.put("/api/Order", order)
    // Response is normally an array of results: [{ Success, OrderId, Message, ... }]
    const first = Array.isArray(res) ? res[0] : res
    const success = first?.Success ?? first?.success ?? true
    const orderId = first?.OrderId ?? first?.OrderID ?? first?.ID ?? first?.Id ?? first?.id
    if (!success || !orderId) {
      const msg = first?.Message ?? first?.message ?? JSON.stringify(res).slice(0, 500)
      throw new MintsoftApiError(`Mintsoft rejected order ${order.OrderNumber}: ${msg}`, 200, res)
    }
    return { orderId: Number(orderId), raw: res }
  }

  /** GET /api/Order/{id} */
  getOrder(id: number | string) {
    return this.get(`/api/Order/${id}`)
  }

  /** GET /api/Order/Statuses – [{ ID, Name, ExternalName }] */
  getOrderStatuses(): Promise<any[]> {
    return this.get("/api/Order/Statuses")
  }

  /**
   * Register despatch / cancel callbacks for an order.
   * Fields per Mintsoft "API - Set up order webhooks":
   *  ExtraCode1 = despatch URL, ExtraCode2 = cancel URL, ExtraCode4 = Authorization header value
   */
  addConnectAction(orderId: number, action: Record<string, any>) {
    return this.put(`/api/Order/${orderId}/ConnectActions`, action)
  }

  /** Cancel an order that hasn't been picked yet. Verify the path in Swagger for your account. */
  cancelOrder(orderId: number) {
    return this.post(`/api/Order/${orderId}/Cancel`)
  }

  /** GET /api/Product/StockLevels?WarehouseId= – [{ ProductId, SKU, Level, ... }] */
  getStockLevels(warehouseId: number | string): Promise<any[]> {
    return this.get("/api/Product/StockLevels", { WarehouseId: warehouseId })
  }

  getWarehouses(): Promise<any[]> {
    return this.get("/api/Warehouse")
  }

  getCourierServices(): Promise<any[]> {
    return this.get("/api/Courier/Services")
  }
}

// ------------------------------------------------------------------- types

export type MintsoftOrderItem = {
  SKU: string
  Quantity: number
  UnitPrice?: number
  UnitPriceVat?: number
  Discount?: number
  Details?: string
}

export type MintsoftOrderInput = {
  ClientId?: number
  OrderNumber: string
  ExternalOrderReference?: string
  WarehouseId?: number
  Warehouse?: string
  CourierService?: string
  CourierServiceId?: number
  Title?: string
  FirstName?: string
  LastName?: string
  CompanyName?: string
  Address1?: string
  Address2?: string
  Address3?: string
  Town?: string
  County?: string
  PostCode?: string
  Country: string
  Email?: string
  Phone?: string
  Mobile?: string
  Currency?: string
  OrderValue?: number
  ShippingTotalExVat?: number
  ShippingTotalVat?: number
  DiscountTotalExVat?: number
  DiscountTotalVat?: number
  TotalVat?: number
  DeliveryNotes?: string
  Comments?: string
  Channel?: string
  Tags?: string
  OrderItems: MintsoftOrderItem[]
}
