import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { useEffect } from "react"

/**
 * Cosmetic only (the server enforces the real restriction): for delivery
 * accounts, hide sidebar entries other than Orders. Full admins see no change.
 */
const HIDE = ["dashboard", "abandoned-carts", "products", "inventory", "customers", "promotions", "price-lists", "settings", "categories", "collections", "reservations"]

const DeliveryMenuWidget = () => {
  useEffect(() => {
    fetch("/admin/users/me", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((b) => {
        const email = String(b?.user?.email || "").toLowerCase()
        const role = String(b?.user?.metadata?.role || "").toLowerCase()
        if (email === "chelseaduttonwilding@icloud.com" || role === "fulfilment") {
          if (document.querySelector("style[data-delivery-menu]")) return
          const style = document.createElement("style")
          style.dataset.deliveryMenu = "1"
          style.textContent = HIDE.map((h) => `a[href$="/${h}"], a[href*="/${h}/"]:not([href*="/orders"])`).join(",") + "{display:none!important}"
          document.head.appendChild(style)
        }
      })
      .catch(() => {})
  }, [])
  return null
}

export const config = defineWidgetConfig({ zone: "order.list.before" })
export default DeliveryMenuWidget
