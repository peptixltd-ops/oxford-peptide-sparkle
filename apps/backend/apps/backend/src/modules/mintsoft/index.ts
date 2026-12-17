import { Module } from "@medusajs/framework/utils"
import MintsoftModuleService from "./service"

export const MINTSOFT_MODULE = "mintsoft"

export default Module(MINTSOFT_MODULE, {
  service: MintsoftModuleService,
})

export * from "./client"
export type { MintsoftModuleOptions } from "./service"
export { MintsoftModuleService }
