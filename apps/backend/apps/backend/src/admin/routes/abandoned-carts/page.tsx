import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ShoppingCart } from "@medusajs/icons"
import { Badge, Container, Heading, Select, Table, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

type Reminder = { template: string; status: string; sent_at: string | null; step?: number | null }
type Row = {
  anonymous?: boolean; item_count?: number
  id: string; created_at: string; updated_at: string; email: string; customer_name: string
  checkout: boolean; currency: string; item_total: number; items: Array<{ title: string; variant?: string | null; quantity: number }>
  reminders: Reminder[]; reminders_sent: number
  recovered: boolean; recovered_order?: { id: string; order_number: string } | null
}
type Payload = {
  filter: string; days: number
  counts: { open: number; recovered: number; all: number; anonymous: number }
  anonymous?: { shown: number; went_to_checkout: number; duplicates: number; with_items: number }
  carts: Row[]
}

const gbp = (n: number, ccy = "gbp") =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: ccy.toUpperCase() }).format(n || 0)
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" })
const stepLabel = (r: Reminder) => {
  if (r.template.includes("abandoned_cart")) return "Cart reminder"
  const n = r.step || (r.template.match(/_(\d+)$/) ? Number(RegExp.$1) : null)
  return n ? `Checkout ${n}` : r.template.replace("marketing.", "")
}

export default function AbandonedCartsPage() {
  const [filter, setFilter] = useState("open")
  const [days, setDays] = useState("90")
  const [data, setData] = useState<Payload | null>(null)
  const [error, setError] = useState("")
  useEffect(() => {
    setError("")
    fetch(`/admin/abandoned-carts?filter=${filter}&days=${days}`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : r.json().then((j) => Promise.reject(new Error(j.message || r.statusText)))))
      .then(setData)
      .catch((e) => setError(e.message || "Could not load abandoned carts"))
  }, [filter, days])

  return (
    <div className="flex flex-col gap-y-4">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <Heading level="h1">Abandoned carts</Heading>
          <Text size="small" className="text-ui-fg-muted">
            {filter === "anonymous"
              ? "Baskets with items where the visitor never reached the checkout form, so we have no email for them. No reminders can be sent."
              : "Checkouts and carts where a customer entered an email but did not complete the order. The email is only captured when they press Pay, so earlier drop-offs are under Anonymous baskets."}
          </Text>
        </div>
        <div className="flex items-center gap-x-2">
          <Select value={filter} onValueChange={setFilter}>
            <Select.Trigger className="w-[220px]"><Select.Value /></Select.Trigger>
            <Select.Content>
              <Select.Item value="open">Open{data ? ` (${data.counts.open})` : ""}</Select.Item>
              <Select.Item value="recovered">Recovered{data ? ` (${data.counts.recovered})` : ""}</Select.Item>
              <Select.Item value="all">All{data ? ` (${data.counts.all})` : ""}</Select.Item>
              <Select.Item value="anonymous">Anonymous baskets{data ? ` (${data.counts.anonymous})` : ""}</Select.Item>
            </Select.Content>
          </Select>
          <Select value={days} onValueChange={setDays}>
            <Select.Trigger className="w-[140px]"><Select.Value /></Select.Trigger>
            <Select.Content>
              <Select.Item value="30">Last 30 days</Select.Item>
              <Select.Item value="90">Last 90 days</Select.Item>
              <Select.Item value="365">Last year</Select.Item>
            </Select.Content>
          </Select>
        </div>
      </div>

      <Container className="p-0 overflow-hidden">
        {error ? <Text className="p-4 text-ui-fg-error">{error}</Text> : null}
        {!data && !error ? <Text className="p-4 text-ui-fg-muted">Loading…</Text> : null}
        {data && !data.carts.length ? (
          <Text className="p-6 text-ui-fg-muted">No {filter === "all" ? "" : filter + " "}abandoned carts in this period.</Text>
        ) : null}
        {data && data.carts.length ? (
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>Date</Table.HeaderCell>
                <Table.HeaderCell>Customer</Table.HeaderCell>
                <Table.HeaderCell>Items</Table.HeaderCell>
                <Table.HeaderCell>Total</Table.HeaderCell>
                <Table.HeaderCell>Reminders</Table.HeaderCell>
                <Table.HeaderCell>Status</Table.HeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {data.carts.map((c) => (
                <Table.Row key={c.id} className="cursor-pointer">
                  <Table.Cell>
                    <Link to={`/abandoned-carts/${c.id}`} className="text-ui-fg-base">
                      <Text size="small">{when(c.updated_at)}</Text>
                    </Link>
                  </Table.Cell>
                  <Table.Cell>
                    <Link to={`/abandoned-carts/${c.id}`} className="text-ui-fg-base">
                      <Text size="small" weight="plus">{c.anonymous ? "Anonymous visitor" : c.customer_name || "—"}</Text>
                      <Text size="xsmall" className="text-ui-fg-muted block">{c.anonymous ? "No email entered" : c.email}</Text>
                    </Link>
                  </Table.Cell>
                  <Table.Cell>
                    <Text size="small">{c.items.map((i) => `${i.title}${i.variant ? ` (${i.variant})` : ""} ×${i.quantity}`).join(", ") || "—"}</Text>
                    <Text size="xsmall" className="text-ui-fg-muted">{c.anonymous ? `${c.item_count || c.items.length} item${(c.item_count || c.items.length) === 1 ? "" : "s"} · basket only` : c.checkout ? "Checkout started" : "Cart only"}</Text>
                  </Table.Cell>
                  <Table.Cell><Text size="small">{gbp(c.item_total, c.currency)}</Text></Table.Cell>
                  <Table.Cell>
                    {c.reminders.length ? c.reminders.map((r, i) => (
                      <Text key={i} size="xsmall" className="block">
                        {stepLabel(r)} · {r.status}{r.sent_at ? ` · ${when(r.sent_at)}` : ""}
                      </Text>
                    )) : <Text size="small" className="text-ui-fg-muted">{c.anonymous ? "No email, none possible" : "None yet"}</Text>}
                  </Table.Cell>
                  <Table.Cell>
                    {c.anonymous ? (
                      <Badge color="grey" size="2xsmall">No email</Badge>
                    ) : c.recovered ? (
                      <Badge color="green" size="2xsmall">Recovered{c.recovered_order ? ` · ${c.recovered_order.order_number}` : ""}</Badge>
                    ) : (
                      <Badge color="orange" size="2xsmall">Open</Badge>
                    )}
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        ) : null}
      </Container>
      {data && filter === "anonymous" && data.anonymous ? (
        <Text size="xsmall" className="text-ui-fg-muted">
          Not listed: {data.anonymous.went_to_checkout} basket{data.anonymous.went_to_checkout === 1 ? "" : "s"} that went on to the checkout with the same items,
          and {data.anonymous.duplicates} repeat basket{data.anonymous.duplicates === 1 ? "" : "s"} created within 30 minutes of an identical one.
        </Text>
      ) : null}
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Abandoned carts",
  icon: ShoppingCart,
})
