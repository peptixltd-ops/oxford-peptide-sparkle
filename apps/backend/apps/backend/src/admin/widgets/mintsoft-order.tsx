import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminOrder, DetailWidgetProps } from "@medusajs/framework/types"
import { Badge, Button, Container, Heading, Text, toast } from "@medusajs/ui"
import { useCallback, useEffect, useState } from "react"

// @ts-ignore – injected by Vite in the admin build
const BACKEND: string = (import.meta.env?.VITE_BACKEND_URL as string) || ""

type Info = {
  configured: boolean
  send_on: string
  local: {
    mintsoft_order_id: number | null
    mintsoft_order_number: string | null
    status: "not_sent" | "sent" | "error" | "despatched" | "cancelled"
    error: string | null
    sent_at: string | null
    despatched_at: string | null
    tracking_number: string | null
    tracking_url: string | null
  }
  live: null | { error?: string; state?: string; status_name?: string; tracking?: { number: string; url: string } }
}

const colour: Record<string, "grey" | "blue" | "green" | "red" | "orange"> = {
  not_sent: "grey",
  sent: "blue",
  despatched: "green",
  error: "red",
  cancelled: "orange",
}
const label: Record<string, string> = {
  not_sent: "Not sent",
  sent: "With 3PL",
  despatched: "Despatched",
  error: "Error",
  cancelled: "Cancelled in Mintsoft",
}

class Forbidden extends Error {}

async function call(path: string, method = "GET") {
  const r = await fetch(`${BACKEND}/admin/mintsoft${path}`, { method, credentials: "include" })
  if (r.status === 403) throw new Forbidden("forbidden")
  const body = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(body?.message || body?.error || r.statusText)
  return body
}

const MintsoftOrderWidget = ({ data: order }: DetailWidgetProps<AdminOrder>) => {
  const [info, setInfo] = useState<Info | null>(null)
  const [busy, setBusy] = useState<"" | "send" | "sync">("")
  const [hidden, setHidden] = useState(false)

  const load = useCallback(() => {
    call(`/orders/${order.id}`)
      .then(setInfo)
      .catch((e) => (e instanceof Forbidden ? setHidden(true) : toast.error("Mintsoft", { description: e.message })))
  }, [order.id])

  useEffect(load, [load])

  const send = async () => {
    setBusy("send")
    try {
      const r = await call(`/orders/${order.id}/send`, "POST")
      if (r.ok) toast.success("Sent to Mintsoft", { description: `Mintsoft order #${r.mintsoftOrderId}` })
      else if (r.skipped) toast.info("Not sent", { description: r.reason })
      else toast.error("Mintsoft rejected the order", { description: r.error })
    } catch (e: any) {
      toast.error("Mintsoft", { description: e.message })
    } finally {
      setBusy("")
      load()
    }
  }

  const sync = async () => {
    setBusy("sync")
    try {
      const r = await call(`/orders/${order.id}/sync`, "POST")
      toast.info("Mintsoft checked", { description: `Status: ${r.state}` })
      if (r.state === "despatched") setTimeout(() => window.location.reload(), 800)
    } catch (e: any) {
      toast.error("Mintsoft", { description: e.message })
    } finally {
      setBusy("")
      load()
    }
  }

  const l = info?.local
  if (hidden) return null // delivery-only accounts can't see Mintsoft details
  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Mintsoft (3PL)</Heading>
        {l && <Badge color={colour[l.status] ?? "grey"}>{label[l.status] ?? l.status}</Badge>}
      </div>

      <div className="flex flex-col gap-y-2 px-6 py-4">
        {!info && <Text size="small" className="text-ui-fg-subtle">Loading…</Text>}
        {info && !info.configured && (
          <Text size="small" className="text-ui-fg-error">
            Mintsoft isn't configured – check the MINTSOFT_* environment variables.
          </Text>
        )}
        {l?.mintsoft_order_id && (
          <Text size="small">
            Mintsoft order <b>#{l.mintsoft_order_id}</b> ({l.mintsoft_order_number})
          </Text>
        )}
        {info?.live?.status_name && (
          <Text size="small" className="text-ui-fg-subtle">Live status: {info.live.status_name}</Text>
        )}
        {info?.live?.error && (
          <Text size="small" className="text-ui-fg-error">Couldn't reach Mintsoft: {info.live.error}</Text>
        )}
        {l?.tracking_number && (
          <Text size="small">
            Tracking:{" "}
            {l.tracking_url ? (
              <a className="text-ui-fg-interactive" href={l.tracking_url} target="_blank" rel="noreferrer">
                {l.tracking_number}
              </a>
            ) : (
              l.tracking_number
            )}
          </Text>
        )}
        {l?.error && <Text size="small" className="text-ui-fg-error">{l.error}</Text>}
        {l?.status === "not_sent" && info?.send_on !== "placed" && (
          <Text size="small" className="text-ui-fg-subtle">
            Sends automatically once payment is {info?.send_on}.
          </Text>
        )}
      </div>

      <div className="flex gap-x-2 px-6 py-4">
        {l && !l.mintsoft_order_id && l.status !== "cancelled" && (
          <Button size="small" variant="secondary" isLoading={busy === "send"} onClick={send}>
            {l.status === "error" ? "Retry send" : "Send to Mintsoft now"}
          </Button>
        )}
        {l?.status === "sent" && (
          <Button size="small" variant="secondary" isLoading={busy === "sync"} onClick={sync}>
            Check for despatch
          </Button>
        )}
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "order.details.side.after",
})

export default MintsoftOrderWidget
