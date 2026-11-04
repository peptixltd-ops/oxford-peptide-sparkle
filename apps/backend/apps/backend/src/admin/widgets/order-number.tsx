import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Text } from "@medusajs/ui"

const OrderNumberWidget = ({ data }: { data: { display_id?: number; metadata?: Record<string, any> } }) => {
  const pp = data.metadata?.order_number || data.metadata?.shopify_order_name
  if (!pp) return null
  return (
    <Container className="flex items-center justify-between px-6 py-4">
      <div>
        <Text size="small" className="text-ui-fg-subtle">Order number</Text>
        <Heading level="h1">{pp}</Heading>
      </div>
      <Text size="small" className="text-ui-fg-muted">Medusa ref #{data.display_id}</Text>
    </Container>
  )
}

export const config = defineWidgetConfig({ zone: "order.details.side.before" })
export default OrderNumberWidget
