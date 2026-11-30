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
