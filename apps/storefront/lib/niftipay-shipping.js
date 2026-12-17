"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shippingMethodSchema = void 0;
exports.niftiPayShipping = niftiPayShipping;
exports.niftiPayShippingTitle = niftiPayShippingTitle;
const zod_1 = require("zod");
exports.shippingMethodSchema = zod_1.z.enum(["express", "standard"]).default("standard");
/** Goods total used for the shipping quote. During the public promo, pass the amount AFTER 30% (and before Pay by bank). */
function niftiPayShipping(subtotal, country, method = "standard", opts = {}) {
    if (country === "RU" || country === "BY")
        throw new Error("Shipping to Russia and Belarus is not available.");
    if (country !== "GB")
        return 15;
    if (method === "express")
        return subtotal >= 15 ? 0 : 5.99;
    if (opts.publicPromo)
        return subtotal >= 15 ? 0 : 4.99;
    return subtotal >= 15 ? 0 : 3.99;
}
function niftiPayShippingTitle(country, method) {
    return country !== "GB" ? "International Shipping" : method === "standard" ? "Standard Shipping (Royal Mail Tracked 24)" : "Express Shipping (Royal Mail priority)";
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibmlmdGlwYXktc2hpcHBpbmcuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyJuaWZ0aXBheS1zaGlwcGluZy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFNQSw0Q0FNQztBQUVELHNEQUVDO0FBaEJELDZCQUF3QjtBQUVYLFFBQUEsb0JBQW9CLEdBQUcsT0FBQyxDQUFDLElBQUksQ0FBQyxDQUFDLFNBQVMsRUFBRSxVQUFVLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUMsQ0FBQztBQUd4Riw0SEFBNEg7QUFDNUgsU0FBZ0IsZ0JBQWdCLENBQUMsUUFBZ0IsRUFBRSxPQUFlLEVBQUUsU0FBaUMsVUFBVSxFQUFFLE9BQWtDLEVBQUU7SUFDbkosSUFBSSxPQUFPLEtBQUssSUFBSSxJQUFJLE9BQU8sS0FBSyxJQUFJO1FBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyxrREFBa0QsQ0FBQyxDQUFDO0lBQzlHLElBQUksT0FBTyxLQUFLLElBQUk7UUFBRSxPQUFPLEVBQUUsQ0FBQztJQUNoQyxJQUFJLE1BQU0sS0FBSyxTQUFTO1FBQUUsT0FBTyxRQUFRLElBQUksRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQztJQUMzRCxJQUFJLElBQUksQ0FBQyxXQUFXO1FBQUUsT0FBTyxRQUFRLElBQUksRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQztJQUN2RCxPQUFPLFFBQVEsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDO0FBQ25DLENBQUM7QUFFRCxTQUFnQixxQkFBcUIsQ0FBQyxPQUFlLEVBQUUsTUFBOEI7SUFDbkYsT0FBTyxPQUFPLEtBQUssSUFBSSxDQUFDLENBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxDQUFDLENBQUMsTUFBTSxLQUFLLFVBQVUsQ0FBQyxDQUFDLENBQUMsMkNBQTJDLENBQUMsQ0FBQyxDQUFDLHdDQUF3QyxDQUFDO0FBQ3RLLENBQUMifQ==