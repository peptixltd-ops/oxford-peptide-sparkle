import { ModuleProvider, Modules } from "@medusajs/framework/utils"
import CardCheckoutProviderService from "./service"

export default ModuleProvider(Modules.PAYMENT, { services: [CardCheckoutProviderService] })
