import { ExecArgs } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { updateRegionsWorkflow } from "@medusajs/medusa/core-flows"

export default async function ({ container }: ExecArgs) {
  const region = container.resolve(Modules.REGION)
  const regions = await region.listRegions({}, { relations: ["payment_providers"] } as any)
  for (const r of regions as any[]) {
    const ids = new Set<string>((r.payment_providers || []).map((p: any) => p.id))
    ;["pp_niftipay_niftipay", "pp_wallid_wallid", "pp_squarecard_squarecard"].forEach((i) => ids.add(i)); ids.delete("pp_sandbox_sandbox")
    await updateRegionsWorkflow(container).run({ input: { selector: { id: r.id }, update: { payment_providers: [...ids] } } })
    console.log(r.name, [...ids])
  }
}
