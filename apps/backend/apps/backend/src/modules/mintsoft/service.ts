import { MintsoftClient } from "./client"

export type MintsoftModuleOptions = {
  baseUrl?: string
  apiKey?: string
  username?: string
  password?: string
  /** Mintsoft warehouse orders are created against (GET /api/Warehouse) */
  warehouseId?: number
  /** Only needed if your Mintsoft login is a warehouse/admin user rather than a 3PL client user */
  clientId?: number
  /** Prefix for OrderNumber, so orders from different stores never collide at the 3PL */
  orderPrefix?: string
  /** Map Medusa shipping-method name → Mintsoft courier service name */
  courierMap?: Record<string, string>
  defaultCourierService?: string
  /** Mintsoft CourierServiceId of the default service (Royal Mail Tracked 24). Sent with the name so Mintsoft can't pick its own. */
  defaultCourierServiceId?: number
  /** Service for non-UK addresses (Royal Mail has no Tracked 24 abroad) */
  internationalCourierService?: string
  /** DPD orders to Highlands/islands postcodes are switched to this service */
  remoteCourierService?: string
  /** Override the built-in remote postcode list, e.g. ["HS","IV","PA20-49"] */
  remotePostcodes?: string[]
  channel?: string
  /** "placed" = send as soon as the order is placed; "captured" = wait until payment is captured */
  sendOn?: "placed" | "authorized" | "captured"
  /** Orders created before this date are never pushed automatically (ISO date) */
  startDate?: string
  /** Medusa stock location that represents the 3PL warehouse */
  stockLocationId?: string
  stockSync?: boolean
  notifyCustomer?: boolean
  /** Public URL of this Medusa backend – needed for webhooks */
  backendUrl?: string
  webhookSecret?: string
  useWebhooks?: boolean
  lookbackDays?: number
}

const bool = (v: unknown, dflt: boolean) =>
  v === undefined || v === null || v === "" ? dflt : ["1", "true", "yes", "on"].includes(String(v).toLowerCase())

const num = (v: unknown) => (v === undefined || v === null || v === "" ? undefined : Number(v))

/**
 * Accepts either JSON ({"UK Standard":"Royal Mail ..."}) or the simpler
 *   UK Standard=Royal Mail Tracked 24 Large Letter (LBT);UK Express=DPD Local Next Day - Pak 5
 * which is safer inside systemd EnvironmentFiles (no quotes needed).
 */
export function parseCourierMap(v: unknown): Record<string, string> {
  if (!v) return {}
  if (typeof v === "object") return v as Record<string, string>
  const s = String(v).trim()
  if (s.startsWith("{")) {
    try {
      return JSON.parse(s)
    } catch {
      return {}
    }
  }
  const out: Record<string, string> = {}
  for (const pair of s.split(";")) {
    const i = pair.indexOf("=")
    if (i > 0) out[pair.slice(0, i).trim()] = pair.slice(i + 1).trim()
  }
  return out
}

/**
 * Resolved from the container as `mintsoft`. Holds the configured API client and settings.
 * Every option can also come from env vars (see .env.example) – explicit options win.
 */
export default class MintsoftModuleService {
  readonly client: MintsoftClient
  readonly config: Required<
    Pick<
      MintsoftModuleOptions,
      "orderPrefix" | "sendOn" | "stockSync" | "notifyCustomer" | "useWebhooks" | "lookbackDays" | "courierMap"
    >
  > &
    MintsoftModuleOptions

  constructor({ logger }: { logger?: any }, options: MintsoftModuleOptions = {}) {
    const e = process.env
    this.config = {
      baseUrl: options.baseUrl ?? e.MINTSOFT_BASE_URL,
      apiKey: options.apiKey ?? e.MINTSOFT_API_KEY,
      username: options.username ?? e.MINTSOFT_USERNAME,
      password: options.password ?? e.MINTSOFT_PASSWORD,
      warehouseId: options.warehouseId ?? num(e.MINTSOFT_WAREHOUSE_ID),
      clientId: options.clientId ?? num(e.MINTSOFT_CLIENT_ID),
      orderPrefix: options.orderPrefix ?? e.MINTSOFT_ORDER_PREFIX ?? "",
      courierMap: options.courierMap ?? parseCourierMap(e.MINTSOFT_COURIER_MAP),
      defaultCourierService: options.defaultCourierService ?? e.MINTSOFT_DEFAULT_COURIER_SERVICE,
      defaultCourierServiceId: options.defaultCourierServiceId ?? num(e.MINTSOFT_DEFAULT_COURIER_SERVICE_ID),
      internationalCourierService: options.internationalCourierService ?? e.MINTSOFT_INTERNATIONAL_COURIER_SERVICE,
      remoteCourierService: options.remoteCourierService ?? e.MINTSOFT_REMOTE_COURIER_SERVICE,
      remotePostcodes:
        options.remotePostcodes ??
        (e.MINTSOFT_REMOTE_POSTCODES ? e.MINTSOFT_REMOTE_POSTCODES.split(",").map((s) => s.trim()) : undefined),
      channel: options.channel ?? e.MINTSOFT_CHANNEL,
      sendOn: (options.sendOn ?? (e.MINTSOFT_SEND_ON as any) ?? "captured") as any,
      startDate: options.startDate ?? e.MINTSOFT_START_DATE,
      stockLocationId: options.stockLocationId ?? e.MINTSOFT_STOCK_LOCATION_ID,
      stockSync: options.stockSync ?? bool(e.MINTSOFT_STOCK_SYNC, false),
      notifyCustomer: options.notifyCustomer ?? bool(e.MINTSOFT_NOTIFY_CUSTOMER, true),
      backendUrl: options.backendUrl ?? e.MINTSOFT_BACKEND_URL ?? e.MEDUSA_BACKEND_URL,
      webhookSecret: options.webhookSecret ?? e.MINTSOFT_WEBHOOK_SECRET,
      useWebhooks: options.useWebhooks ?? bool(e.MINTSOFT_USE_WEBHOOKS, false),
      lookbackDays: options.lookbackDays ?? num(e.MINTSOFT_LOOKBACK_DAYS) ?? 30,
    }

    this.client = new MintsoftClient({
      baseUrl: this.config.baseUrl,
      apiKey: this.config.apiKey,
      username: this.config.username,
      password: this.config.password,
      logger,
    })
  }

  get isConfigured() {
    return this.client.isConfigured && !!this.config.warehouseId
  }

  // ---- cached status lookup ------------------------------------------------
  private statusCache?: { at: number; byId: Map<number, string> }

  /** Map Mintsoft OrderStatusId → upper-case status name (cached 6h) */
  async statusNames(): Promise<Map<number, string>> {
    if (this.statusCache && Date.now() - this.statusCache.at < 6 * 3600_000) return this.statusCache.byId
    const list = await this.client.getOrderStatuses()
    const byId = new Map<number, string>()
    for (const s of list ?? []) {
      const id = Number(s.ID ?? s.Id ?? s.id)
      const name = String(s.Name ?? s.ExternalName ?? s.name ?? "").toUpperCase()
      if (!Number.isNaN(id)) byId.set(id, name)
    }
    this.statusCache = { at: Date.now(), byId }
    return byId
  }
}
