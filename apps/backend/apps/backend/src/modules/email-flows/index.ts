import { Module } from "@medusajs/framework/utils"
import EmailFlowsModuleService from "./service"

export const EMAIL_FLOWS_MODULE = "email_flows"

export default Module(EMAIL_FLOWS_MODULE, { service: EmailFlowsModuleService })
