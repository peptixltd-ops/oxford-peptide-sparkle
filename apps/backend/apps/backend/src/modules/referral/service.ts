import { MedusaService } from "@medusajs/framework/utils"
import { ReferralAccount, ReferralRedemption } from "./models/referral"

class ReferralModuleService extends MedusaService({
  ReferralAccount,
  ReferralRedemption,
}) {}

export default ReferralModuleService
