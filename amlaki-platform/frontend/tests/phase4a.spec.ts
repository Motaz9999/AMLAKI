import { test, expect, type Page } from "@playwright/test";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const field = (p: Page, name: string) => p.getByLabel(name, { exact: true });
const link = (p: Page, name: string) =>
  p.getByRole("link", { name, exact: true });
async function fits(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
test("owner session, profile, notification actions, error previews and logout", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("banner").getByRole("link", { name: "Log in" }).click();
  await button(page, "Log in").click();
  await expect(page.getByText("Enter your email address.")).toBeVisible();
  await button(page, "Use demo credentials").click();
  await button(page, "Show password").click();
  await expect(field(page, "Password")).toHaveAttribute("type", "text");
  await field(page, "Remember me").check();
  await button(page, "Log in").click();
  await expect(page.getByText("Portfolio overview")).toBeVisible();
  await link(page, "My profile").click();
  await expect(page.getByText("Personal details")).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("amlaki-session")),
  ).toBeTruthy();
  await field(page, "Full name").fill("Rana Ali");
  await expect(page.locator("input[type=file]")).toHaveCount(0);
  await field(page, "Email address").fill("zara@example.com");
  await button(page, "Save changes").click();
  await expect(page.getByText("Profile saved.")).toBeVisible();
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass("dark");
  await expect(field(page, "Full name")).toHaveValue("Rana Ali");
  await expect(link(page, "My profile")).toHaveText("Z");
  await expect(page.getByLabel("Profile initial")).toHaveText("Z");
  await button(page, "Notifications, 2 unread").click();
  await button(page, "Mark as read: Rent payment received").click();
  await expect(button(page, "Notifications, 1 unread")).toBeVisible();
  await link(page, "View all notifications →").click();
  await button(page, "Mark all as read").click();
  await button(page, "Unread (0)").click();
  await expect(page.getByText("You’re all caught up.")).toBeVisible();
  await button(page, "All").click();
  await button(page, "Clear read").click();
  await expect(page.getByText("No notifications yet.")).toBeVisible();
  await link(page, "My profile").click();
  await page.getByText("Local demo tools").click();
  await link(page, "Preview 404").click();
  await expect(page.getByText("Page not found")).toBeVisible();
  await link(page, "Return home").click();
  await link(page, "My profile").first().click();
  await button(page, "Sign out").click();
  await expect(page).toHaveURL(/login/);
  await page.goto("/app/profile");
  await expect(page).toHaveURL(/login/);
});
test("phone signup, password change, reset link and login with new password", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("region", {
      name: /Property management.*Without the complexity/,
    })
    .getByRole("link", { name: "Get Started" })
    .click();
  await field(page, "Full name").fill("Sam Ali");
  await field(page, "Email address").fill("sam@example.org");
  await field(page, "Password").fill("testpassword");
  await field(page, "Confirm password").fill("mistyped");
  await button(page, "Sign up").click();
  await expect(page.getByText("Passwords do not match.")).toBeVisible();
  await field(page, "Confirm password").fill("testpassword");
  await button(page, "Sign up").click();
  await expect(page.getByText("Portfolio overview")).toBeVisible();
  await link(page, "My profile").click();
  await expect(page.getByText("Personal details")).toBeVisible();
  await fits(page);
  await field(page, "Current password").fill("testpassword");
  await field(page, "New password").fill("otherpassword");
  await field(page, "Confirm new password").fill("otherpassword");
  await button(page, "Change password").click();
  await expect(page.getByText("Password changed.")).toBeVisible();
  await button(page, "Sign out").click();
  await link(page, "Forgot password?").click();
  await expect(
    page.getByRole("heading", { name: "Forgot password?" }),
  ).toBeVisible();
  await field(page, "Email address").fill("sam@example.org");
  await button(page, "Request reset link").click();
  await button(page, "Open reset link").click();
  await field(page, "New password").fill("finalpassword");
  await field(page, "Confirm password").fill("finalpassword");
  await button(page, "Reset password").click();
  await link(page, "Back to login").click();
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
  await field(page, "Email address").fill("sam@example.org");
  await field(page, "Password").fill("finalpassword");
  await button(page, "Log in").click();
  await expect(page.getByText("Portfolio overview")).toBeVisible();
  await link(page, "My profile").click();
  await expect(page.getByText("Personal details")).toBeVisible();
  expect(
    await page.evaluate(() => sessionStorage.getItem("amlaki-session")),
  ).toBeTruthy();
  await button(page, "Notifications, 1 unread").click();
  await button(page, "Mark all as read").click();
  await expect(button(page, "Notifications, 0 unread")).toBeVisible();
  await fits(page);
  await page.keyboard.press("Escape");
  await expect(button(page, "Notifications, 0 unread")).toBeFocused();
});
test("small screens, reduced motion, navigation and fallback routes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 820, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    for (const path of [
      "/",
      "/login",
      "/signup",
      "/forgot-password",
      "/missing",
      "/500",
    ]) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      await fits(page);
      if (path === "/500")
        await expect(page.getByText("Something went wrong")).toBeVisible();
      if (path === "/" && width === 320) {
        await button(page, "Open navigation").click();
        await expect(link(page, "Log in")).toBeVisible();
        await page.keyboard.press("Escape");
      }
    }
  }
});
test("guarded navigation, failed login and narrow notification menu", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/app/notifications");
  await button(page, "Use demo credentials").click();
  await field(page, "Password").fill("wrongpassword");
  await button(page, "Log in").click();
  await expect(page.getByText(/Email or password is incorrect/)).toBeVisible();
  await button(page, "Use demo credentials").click();
  await button(page, "Log in").click();
  await expect(page).toHaveURL(/app\/notifications/);
  await button(page, "Notifications, 2 unread").click();
  const popover = page.getByRole("dialog");
  await expect(popover).toBeVisible();
  const bounds = await popover.boundingBox();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.width + bounds!.x).toBeLessThanOrEqual(320);
  await fits(page);
  await page.keyboard.press("Escape");
  await link(page, "My profile").click();
  await expect(page.getByText("Personal details")).toBeVisible();
  await fits(page);
});

test("defaults to Zinc light and preserves an explicit theme across routes and reloads", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const canvas = page.locator("html");
  await expect(canvas).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(canvas).toHaveCSS("color", "rgb(9, 9, 11)");
  await button(page, "Switch to dark mode").click();
  await page
    .getByRole("region", {
      name: /Property management.*Without the complexity/,
    })
    .getByRole("link", { name: "Get Started" })
    .click();
  await page.reload();
  await expect(canvas).toHaveCSS("background-color", "rgb(9, 9, 11)");
  await button(page, "Switch to light mode").click();
  await page.reload();
  await expect(canvas).toHaveCSS("background-color", "rgb(255, 255, 255)");
});

for (const width of [375, 1280]) {
  test(
    "landing layout and section navigation at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      await page.goto("/");
      const hero = page.getByRole("region", {
        name: /Property management.*Without the complexity/,
      });
      await expect(hero.getByText("Portfolio overview")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await fits(page);
      const mobile = width < 768;
      const start = hero.getByRole("link", { name: "Get Started" });
      const explore = hero.getByRole("link", { name: "Explore platform" });
      await expect(start).toHaveAttribute("href", "/signup");
      await expect(explore).toHaveAttribute("href", "#platform");
      const first = await start.boundingBox();
      const second = await explore.boundingBox();
      expect(first && second).toBeTruthy();
      if (mobile) {
        expect(first!.width).toBe(second!.width);
        expect(second!.y).toBeGreaterThan(first!.y + first!.height);
        await expect(hero.getByText("Recent payments")).toBeHidden();
      } else {
        expect(first!.y).toBe(second!.y);
        await expect(hero.getByText("Recent payments")).toBeVisible();
      }
      for (const label of ["Features", "How It Works"]) {
        if (mobile) {
          await button(page, "Open navigation").click();
          await expect(page.getByRole("dialog")).toBeVisible();
        }
        if (mobile) {
          const heights = await page
            .locator("button:visible,a:visible")
            .evaluateAll((nodes) =>
              nodes.map((n) => n.getBoundingClientRect().height),
            );
          expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
        }
        await page
          .getByRole(mobile ? "dialog" : "banner")
          .getByRole("link", { name: label, exact: true })
          .click();
        await expect(page.getByRole("dialog")).toHaveCount(0);
        await expect(
          page.getByRole("heading", {
            name: label === "Features" ? "One place for every rental." : label,
            exact: true,
          }),
        ).toBeInViewport();
        await expect(page.getByRole("banner")).toHaveCSS("top", "0px");
        expect((await page.getByRole("banner").boundingBox())?.y).toBe(0);
        await fits(page);
      }
    },
  );
}

for (const width of [375, 1280]) {
  test(
    "interactive marketing preview and FAQ at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 810 });
      await page.goto("/");
      await link(page, "Explore platform").click();
      for (const label of ["Properties", "Leases", "Repairs"]) {
        await page.getByRole("tab", { name: label, exact: true }).click();
        await expect(
          page.getByRole("heading", { name: label + " preview" }),
        ).toBeVisible();
        await fits(page);
      }
      await page.getByRole("tab", { name: "Tenants", exact: true }).click();
      await expect(page.getByText("Next rent payment")).toBeVisible();
      await page.getByRole("tab", { name: "Property owners" }).click();
      await expect(page.getByText(/Latest payment/)).toBeVisible();
      const faq = button(page, "How do tenants get access?");
      await faq.click();
      await expect(faq).toHaveAttribute("aria-expanded", "true");
      await expect(page.getByText(/Public sign-up/)).toBeVisible();
      await faq.click();
      await expect(faq).toHaveAttribute("aria-expanded", "false");
      await fits(page);
    },
  );
}
