import { test, expect } from "@playwright/test";

async function enter(page: import("@playwright/test").Page) {
  await page.goto("/");
  const box = page.getByRole("checkbox", { name: /18 or over/i });
  await box.waitFor({ state: "visible" });
  await box.click();
  await page.getByRole("dialog", { name: /age confirmation/i }).waitFor({ state: "hidden" });
  const reject = page.getByRole("button", { name: "REJECT" });
  if (await reject.isVisible().catch(() => false)) {
    await reject.click();
  }
}

test("home shop product cart and checkout form", async ({ page }, testInfo) => {
  await enter(page);
  await expect(page.getByRole("heading", { name: /Gold Standard/i })).toBeVisible();
  await expect(page.getByRole("img", { name: /research vials/i })).toBeVisible();
  const shot = (name: string) => page.screenshot({ path: `/workspace/artifacts/screenshots/${testInfo.project.name}-${name}.png`, fullPage: true });
  await shot("home");
  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: "All Research Peptides" })).toBeVisible();
  await expect(page.getByText("RT GLP").first()).toBeVisible();
  await expect(page.getByText(/Semaglutide/i)).toHaveCount(0);
  await shot("shop");
  await page.goto("/products/retatrutide");
  await expect(page.getByRole("heading", { name: "RT GLP" })).toBeVisible();
  await expect(page.getByText(/£\d+\.\d{2}/).first()).toBeVisible();
  await shot("product");
  await page.getByRole("button", { name: "ADD TO CART" }).first().click();
  await expect(page.getByText("ADDED TO CART")).toBeVisible();
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Your Cart" })).toBeVisible();
  await shot("cart");
  await page.goto("/checkout");
  const checkout = page.locator("main");
  await checkout.getByLabel("Email").fill("playwright.buyer@example.com");
  await checkout.getByLabel("First name").fill("Play");
  await checkout.getByLabel("Last name").fill("Wright");
  const phone = checkout.getByLabel("Phone");
  if (await phone.count()) await phone.fill("07700900000");
  await checkout.getByLabel("Address").fill("131a Movers Lane");
  await checkout.getByLabel("City").fill("Barking");
  await checkout.getByLabel("Postcode").fill("IG11 7UQ");
  await shot("checkout");
  // Do not place an order. Sandbox card checkout was removed; never click a live pay button in this test.
  await expect(page.getByLabel("Sandbox card number")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "PLACE SANDBOX ORDER" })).toHaveCount(0);
});

test("retired semaglutide product redirects and research article remains", async ({ page }) => {
  await page.goto("/products/semaglutide");
  await expect(page).toHaveURL(/\/shop$/);
  await enter(page);
  await page.goto("/compounds/semaglutide");
  await expect(page.getByText(/not sold/i)).toBeVisible();
});

test("discount link stores the code without typing", async ({ page }) => {
  await page.goto("/discount/OXFORDWELCOME10");
  await expect(page).toHaveURL(/discount=OXFORDWELCOME10/);
});

test("robots.txt matches the environment", async ({ request }) => {
  const response = await request.get("/robots.txt");
  const body = await response.text();
  if (process.env.NEXT_PUBLIC_STAGING === "true") {
    expect(body).toContain("Disallow: /");
  } else {
    expect(body).not.toMatch(/Disallow:\s*\/\s*$/m);
  }
});
