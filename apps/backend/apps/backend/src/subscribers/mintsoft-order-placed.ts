import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { pushOrderToMintsoft } from "../lib/mintsoft/sync"

/**
 * Send new orders to Mintsoft straight away. If payment isn't captured yet (and
 * MINTSOFT_SEND_ON=captured) the order is skipped here; the payment.captured
 * subscriber or the `mintsoft-push-pending` job sends it once the money lands.
 */
export default async function mintsoftOrderPlaced({ event, container }: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve("logger")
  // Give the store's own order.placed handler (#PP order number, confirmation emails) a head start
  await new Promise((r) => setTimeout(r, 5000))
  try {
    const res = await pushOrderToMintsoft(container, event.data.id)
    if (!res.ok && res.skipped) logger.info(`[mintsoft] order ${event.data.id} not sent yet: ${res.reason}`)
  } catch (e: any) {
    logger.error(`[mintsoft] order.placed handler failed for ${event.data.id}: ${e.message}`)
  }
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
