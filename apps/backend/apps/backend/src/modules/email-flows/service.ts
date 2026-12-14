import { MedusaService } from "@medusajs/framework/utils"
import EmailSend from "./models/email-send"
import EmailSuppression from "./models/email-suppression"

class EmailFlowsModuleService extends MedusaService({ EmailSend, EmailSuppression }) {}

export default EmailFlowsModuleService
