import { ModuleProvider, Modules } from "@medusajs/framework/utils"
import NiftiPayProviderService from "./service"

export default ModuleProvider(Modules.PAYMENT, { services: [NiftiPayProviderService] })
