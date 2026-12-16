import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { port: 4190 } });
await mkdir("docs", { recursive: true });
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 0.65,
  });
  p.setDefaultTimeout(3000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  await p.clock.install();
  await p.goto(server.resolvedUrls.local[0]);
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const shot = async (name) => {
    await p.waitForTimeout(300);
    await p.screenshot({ path: "docs/" + name + ".png", fullPage: true });
  };
  await shot("login");
  await click("Login as Demo Student");
  await shot("home");
  await click("Flip Card");
  await p.locator(".flipped").waitFor();
  await click("Flip Card");
  await click("Class QR Check-In");
  await p.locator("dialog select").selectOption("BCS2213");
  const pct = await p.locator("dialog .guard .ring").innerText();
  await shot("qr");
  const pattern = () => p.locator(".qr>svg").innerHTML();
  const start = await pattern();
  await p.clock.fastForward(30000);
  assert.notEqual(await pattern(), start);
  await click("Simulate Lecture Check-In");
  assert.notEqual(pct, await p.locator("dialog .guard .ring").innerText());
  await click("Close");
  await click("Book Study Room");
  await p.locator("dialog select").selectOption("Oculus Pod 2");
  await p.locator(".slots button:enabled").first().click();
  await click("Confirm reservation");
  await click("Close");
  await p.reload();
  await p.locator(".reservation").filter({ hasText: "Oculus Pod 2" }).waitFor();
  await click("Book Study Room");
  await click("Cancel booking");
  await click("Close");
  await click("Courses");
  await click("Check in");
  await p.getByText("Checked in", { exact: false }).waitFor();
  await click("Close");
  await click("Degree Roadmap");
  await p.locator('[data-code="BCS2233"]').click();
  assert.equal(await p.locator(".related").count(), 2);
  await shot("roadmap");
  await p.locator("nav button").filter({ hasText: "Timetable" }).click();
  await p.locator(".event").first().click();
  await click("View on Map");
  await p
    .locator(".plan button[aria-pressed=true]")
    .filter({ hasText: "Engineering" })
    .waitFor();
  await shot("map");
  for (const pin of await p.locator(".plan button").all()) {
    await pin.click();
    assert.equal(await pin.getAttribute("aria-pressed"), "true");
  }

  for (const width of [1440, 1024, 768, 390, 320]) {
    await p.setViewportSize({ width, height: 820 });
    for (const name of [
      "Home",
      "Timetable",
      "Courses",
      "Announcements",
      "Campus Map",
      "Profile",
    ]) {
      await p.locator("nav button").filter({ hasText: name }).click();
      await p.waitForTimeout(80);
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
        name + width,
      );
      if (width === 390 && name === "Home") await shot("phone");
    }
  }
  const fill = (name, value) =>
    p.locator('input[name="' + name + '"]').fill(value);
  const nav = (name) =>
    p.locator("nav button").filter({ hasText: name }).click();
  await click("Flip Card");
  await click("Class QR Check-In");
  const fits = async (selector) =>
    assert(
      await p
        .locator(selector)
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      selector,
    );
  await fits("dialog");
  await click("Close");
  await nav("Campus Map");
  await click("The Oculus Central Atrium");
  await click("Book Study Room");
  await fits("dialog");
  await click("Close");
  await nav("Courses");
  await click("Degree Roadmap");
  await fits(".graph");
  await nav("Profile");
  await fill("phone", "012 345 6789");
  await p
    .getByLabel("Update photo")
    .setInputFiles("public/images/uts-logo.png");
  await p.getByText("Preview ready.", { exact: false }).waitFor();
  await click("Save changes");
  await p.getByText("Profile saved.").waitFor();
  await p.reload();
  assert.equal(await p.locator("#phone").inputValue(), "012 345 6789");
  await click("Change password");
  await fill("current", "DemoOnly2027");
  await fill("next", "TestPass42");
  await fill("confirm", "TestPass42");
  await click("Save changes");
  await p.getByText("Password changed.").waitFor();
  await nav("Courses");
  await click("Register courses");
  await p.getByText("Clash", { exact: false }).waitFor();
  await click("Add");
  await click("Review changes");
  await click("Confirm changes");
  await p.getByText("6 courses · 18 credits").waitFor();
  await click("Registration slip");
  await p.getByText("18 total credits", { exact: false }).waitFor();
  await p.emulateMedia({ media: "print" });
  assert(await p.locator(".slip img").isVisible());
  await p.emulateMedia({ media: "screen" });
  await nav("Timetable");
  await click("Week");
  await p.locator(".event").first().click();
  await click("Close");
  await nav("Announcements");
  await p.locator("select").selectOption("Financial aid");
  await p.locator("input[type=search]").fill("voucher");
  await p.locator(".row").click();
  const download = p.waitForEvent("download");
  await p.locator("dialog a").click();
  assert.equal((await download).suggestedFilename(), "UTS-notice-3.txt");
  await click("Close");
  await p.getByLabel("Unread only").check();
  assert.equal(await p.locator(".row").count(), 0);
  await nav("Profile");
  await click("Sign out");
  await shot("mobile-login");
  await click("Forgot password?");
  await fill("id", "BCS0001");
  await fill("email", "bcs0001@student.example.edu");
  await click("Send verification email");
  await click("Open reset link");
  await fill("next", "Reset123");
  await fill("confirm", "Reset123");
  await click("Save password");
  await fill("id", "BCS0001");
  await fill("password", "Reset123");
  await click("Sign in");
  await nav("Profile");
  await click("Sign out");
  await click("Create account");
  await fill("full", "Taylor Lee");
  await fill("id", "ABC123");
  await fill("email", "test@example.com");
  await fill("next", "Test1234");
  await fill("confirm", "Test1234");
  await click("Create account");
  await p.getByText("Hello, Taylor Lee!").waitFor();
  console.log("Responsive and interaction checks passed");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
