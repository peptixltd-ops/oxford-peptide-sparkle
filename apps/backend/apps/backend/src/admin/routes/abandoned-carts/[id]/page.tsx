import { Heading, Badge, Container, Text, Button } from "@medusajs/ui"
import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"

type Cart = {
  id: string; created_at: string; updated_at: string; email: string; customer_name: string
  checkout: boolean; currency: string; item_total: number
  items: Array<{ title: string; variant?: string | null; quantity: number; total: number }>
  reminders: Array<{ template: string; flow: string; status: string; reason?: string | null; sent_at: string | null; created_at: string; step?: number | null }>
  recovered: boolean
  recovered_order?: { id: string; order_number: string; created_at: string } | null
  restore_url: string
}

const gbp = (n: number, ccy = "gbp") =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: ccy.toUpperCase() }).format(n || 0)
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" })

export default function AbandonedCartDetail() {
  const { id } = useParams<{ id: string }>()
  const [cart, setCart] = useState<Cart | null>(null)
  const [error, setError] = useState("")
  useEffect(() => {
    if (!id) return
    fetch(`/admin/abandoned-carts/${id}`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : r.json().then((j) => Promise.reject(new Error(j.message || r.statusText)))))
      .then((b) => setCart(b.cart))
      .catch((e) => setError(e.message || "Not found"))
  }, [id])

  if (error) return <Text className="text-ui-fg-error">{error}</Text>
  if (!cart) return <Text className="text-ui-fg-muted">Loading…</Text>

  return (
    <div className="flex flex-col gap-y-4">
      <div>
        <Link to="/abandoned-carts" className="text-ui-fg-interactive text-sm">← Abandoned carts</Link>
        <div className="mt-2 flex items-center gap-x-3 flex-wrap">
          <Heading level="h1">{cart.customer_name || cart.email || "Anonymous visitor"}</Heading>
          {!cart.email
            ? <Badge color="grey">No email</Badge>
            : cart.recovered
            ? <Badge color="green">Recovered{cart.recovered_order ? ` · ${cart.recovered_order.order_number}` : ""}</Badge>
            : <Badge color="orange">Open</Badge>}
        </div>
        <Text size="small" className="text-ui-fg-muted">{cart.email || "No email entered"} · Last activity {when(cart.updated_at)} · Started {when(cart.created_at)}</Text>
      </div>

      <Container className="p-4 flex flex-col gap-y-3">
        <Heading level="h2">Items</Heading>
        {cart.items.map((i, n) => (
          <div key={n} className="flex justify-between gap-x-4">
            <Text size="small">{i.title}{i.variant ? ` — ${i.variant}` : ""} ×{i.quantity}</Text>
            <Text size="small">{gbp(i.total, cart.currency)}</Text>
          </div>
        ))}
        <div className="flex justify-between border-t border-ui-border-base pt-2">
          <Text weight="plus">Total</Text>
          <Text weight="plus">{gbp(cart.item_total, cart.currency)}</Text>
        </div>
        <Text size="small" className="text-ui-fg-muted">{cart.checkout ? "Checkout was started (address entered)." : "Cart only — no checkout address yet."}</Text>
        <div>
          <a href={cart.restore_url} target="_blank" rel="noreferrer">
            <Button variant="secondary">Open restore-cart link</Button>
          </a>
          <Text size="xsmall" className="text-ui-fg-muted mt-2 block break-all">{cart.restore_url}</Text>
        </div>
      </Container>

      <Container className="p-4 flex flex-col gap-y-3">
        <Heading level="h2">Reminder emails</Heading>
        {!cart.reminders.length ? <Text size="small" className="text-ui-fg-muted">No reminder emails have been sent for this cart.</Text> : cart.reminders.map((r, i) => (
          <div key={i} className="flex items-baseline justify-between gap-x-3">
            <div>
              <Text size="small" weight="plus">{r.template.replace("marketing.", "")}</Text>
              {r.reason ? <Text size="xsmall" className="text-ui-fg-muted block">{r.reason}</Text> : null}
            </div>
            <Text size="small" className="text-ui-fg-subtle whitespace-nowrap">{r.status}{r.sent_at ? ` · ${when(r.sent_at)}` : ` · ${when(r.created_at)}`}</Text>
          </div>
        ))}
      </Container>

      {cart.recovered_order ? (
        <Container className="p-4">
          <Heading level="h2">Recovered order</Heading>
          <Text size="small">The customer later placed {cart.recovered_order.order_number} on {when(cart.recovered_order.created_at)}.</Text>
        </Container>
      ) : null}
    </div>
  )
}
