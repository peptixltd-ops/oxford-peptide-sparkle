import test from "node:test"
import assert from "node:assert/strict"
import { emailImgSrc, emailThumbnailUrl, isLocalPreviewSrc, productSlugFromThumbnail } from "./email-images"

const SITE = "https://oxfordresearchpeptides.com"

test("rewrites relative webp cart thumbnails to public PNG", () => {
  assert.equal(
    emailThumbnailUrl("/products/tirzepatide.webp", "tirzepatide", SITE),
    `${SITE}/brand/products/tirzepatide.png`,
  )
  assert.equal(
    emailThumbnailUrl("/products/bacteriostatic-water.webp", null, SITE),
    `${SITE}/brand/products/bacteriostatic-water.png`,
  )
})

test("rewrites absolute storefront webp and ignores preview/localhost", () => {
  assert.equal(
    emailThumbnailUrl("https://oxfordresearchpeptides.com/products/tirzepatide.webp", null, SITE),
    `${SITE}/brand/products/tirzepatide.png`,
  )
  assert.equal(
    emailThumbnailUrl("http://localhost:9000/products/tirzepatide.webp", "tirzepatide", SITE),
    `${SITE}/brand/products/tirzepatide.png`,
  )
})

test("falls back to product handle when the variant has no thumbnail", () => {
  assert.equal(emailThumbnailUrl(null, "bacteriostatic-water", SITE), `${SITE}/brand/products/bacteriostatic-water.png`)
  assert.equal(emailThumbnailUrl("", "tirzepatide", SITE), `${SITE}/brand/products/tirzepatide.png`)
  assert.equal(emailThumbnailUrl(null, null, SITE), null)
})

test("keeps local preview assets used by render scripts", () => {
  assert.equal(isLocalPreviewSrc("assets/vial-tirzepatide.png"), true)
  assert.equal(emailImgSrc("assets/vial-tirzepatide.png"), "assets/vial-tirzepatide.png")
  assert.equal(productSlugFromThumbnail("/products/tirzepatide.webp"), "tirzepatide")
})
