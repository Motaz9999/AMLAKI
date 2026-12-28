import { test, expect, type Page } from "@playwright/test";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const link = (p: Page, name: string) =>
  p.getByRole("link", { name, exact: true });
const field = (p: Page, name: string) => p.getByLabel(name, { exact: true });
async function login(p: Page, role: string) {
  await p.goto("/login");
  await p
    .getByRole("button", { name: new RegExp("^" + role + "$", "i") })
    .click();
  await button(p, "Use demo credentials").click();
  await button(p, "Log in").click();
  await expect(p).toHaveURL(new RegExp("/app/" + role + "$"));
  await expect(p.locator("main h1")).toBeVisible();
}
test.use({ actionTimeout: 6500 });
test("owner creates and edits a property, unit, tenant and lease", async ({
  page: p,
}) => {
  await login(p, "owner");
  await link(p, "Add property").click();
  await field(p, "Property name").fill("Maple House");
  await field(p, "City").fill("Amman");
  await field(p, "Street address").fill("7 West Street");
  await button(p, "Save property").click();
  const card = p.locator("article").filter({ hasText: "Maple House" });
  await card.getByText("Edit").click();
  await field(p, "Property name").fill("Maple Villa");
  await button(p, "Save property").click();
  await p
    .locator("article")
    .filter({ hasText: "Maple Villa" })
    .getByText("View units")
    .click();
  await button(p, "Add unit").click();
  await field(p, "Unit number").fill("7G");
  await expect(p.getByRole("dialog").locator("input")).toHaveCount(1);
  await button(p, "Save unit").click();
  await expect(p.getByText("Maple Villa · 7G")).toBeVisible();
  await link(p, "Tenants").click();
  await button(p, "Add tenant").click();
  await field(p, "Full name").fill("Test Tenant");
  await field(p, "Email address").fill("new@example.org");
  await field(p, "Initial password").fill("Password123");
  await button(p, "Save tenant").click();
  await expect(p.getByText("Test Tenant")).toBeVisible();
  await link(p, "Leases").click();
  await button(p, "New lease").click();
  await p.getByLabel("Vacant unit").selectOption({ label: "Maple Villa · 7G" });
  await p
    .getByRole("dialog")
    .getByLabel("Tenant")
    .selectOption({ label: "Test Tenant" });
  await expect(p.getByRole("dialog").locator("input[type=file]")).toHaveCount(
    0,
  );
  await field(p, "Monthly rent (JOD)").fill("950");
  await button(p, "Create lease").click();
  await expect(p.getByText("Maple Villa · 7G")).toBeVisible();
  await link(p, "Details").first().click();
  await expect(p.getByText("Issued invoices")).toBeVisible();
  await expect(link(p, "Invoice")).toHaveCount(1);
  const leaseUrl = p.url();
  await link(p, "Units").click();
  await expect(
    p.getByRole("heading", { name: "Units", exact: true }),
  ).toBeVisible();
  await expect(p.getByText("JOD 950")).toBeVisible();
  await link(p, "Invoices & payments").click();
  await expect(
    p.getByRole("heading", { name: "Invoices & payments" }),
  ).toBeVisible();
  await expect(button(p, "Add invoice")).toHaveCount(0);
  await p.goto(leaseUrl);

  await button(p, "Terminate lease").click();
  await button(p, "Confirm termination").click();
  await expect(p.getByText("Terminated", { exact: true })).toBeVisible();
});
test("tenant submission and owner confirmation share one invoice", async ({
  page: p,
}) => {
  await login(p, "tenant");
  await link(p, "View invoice").click();
  const invoice = p.url().split("/").pop();
  await button(p, "Pay online").click();
  await button(p, "Submit demo payment").click();
  await expect(p.getByText("In review")).toBeVisible();
  await login(p, "owner");
  await p.goto("/app/owner/invoices/" + invoice);
  await button(p, "Confirm payment").click();
  await button(p, "Confirm receipt").click();
  await expect(p.getByText("Paid", { exact: true }).first()).toBeVisible();
  await login(p, "tenant");
  await p.goto("/app/tenant/invoices/" + invoice);
  await expect(p.getByText("Paid", { exact: true }).first()).toBeVisible();
  await p.goto("/app/tenant/leases/L-241");
  await expect(p.getByText("Page not found")).toBeVisible();
  await p.goto("/app/admin/users");
  await expect(p).toHaveURL(/app\/tenant$/);
});
test("mobile repair, owner update and private owner expense", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 375, height: 812 });
  await login(p, "tenant");
  await expect(p.getByText("Assigned tasks")).toHaveCount(0);
  await button(p, "Open workspace menu").click();
  await expect(p.getByRole("dialog")).not.toContainText("Assigned tasks");
  await p.keyboard.press("Escape");
  await link(p, "Create request").click();
  await field(p, "Issue title").fill("Door handle");
  await p.getByLabel("Category").selectOption("Other");
  await field(p, "Description").fill("Loose handle");
  await button(p, "Send request").click();
  await expect(p.getByText("Door handle")).toBeVisible();
  await login(p, "owner");
  await p.goto("/app/owner/maintenance");
  await link(p, "Details").first().click();
  await expect(button(p, "Start work")).toBeVisible();
  await expect(button(p, "Assign to tenant")).toHaveCount(0);
  await button(p, "Add update").click();
  await field(p, "Update").fill("Visit confirmed");
  await button(p, "Save update").click();
  await expect(p.getByText(/Visit confirmed/)).toBeVisible();
  await button(p, "Start work").click();
  await button(p, "Save update").click();
  await button(p, "Complete repair").click();
  await field(p, "Resolution").fill("Handle fixed");
  await p.getByLabel(/Private repair cost/).fill("35");
  await button(p, "Save update").click();
  await expect(p.getByText("Completed", { exact: true })).toBeVisible();
  await p.goto("/app/owner/reports");
  await expect(p.getByText(/JOD 35$/)).toBeVisible();
  await expect(p.getByText("Door handle")).toBeVisible();
});
test("admin changes package terms, pauses subscription and suspends owner", async ({
  page: p,
}) => {
  await login(p, "admin");
  await expect(
    p.getByRole("heading", { name: "Admin dashboard" }),
  ).toBeVisible();
  await expect(p.locator("main")).not.toContainText(/tenant|properties|units/i);
  await link(p, "Subscriptions").first().click();
  await expect(button(p, "Edit package")).toHaveCount(3);
  await button(p, "Edit package").first().click();
  await field(p, "Total price (JOD)").fill("20");
  await button(p, "Save package").click();
  await expect(p.getByText(/JOD 20/)).toBeVisible();
  await button(p, "Pause").click();
  await button(p, "Confirm").click();
  await expect(p.getByText("Paused")).toBeVisible();
  await link(p, "Users & roles").click();
  await expect(p.getByRole("heading", { name: "Users & roles" })).toBeVisible();
  await expect(p.locator("main")).not.toContainText(/tenant|omar/i);
  await expect(p.getByRole("option")).toHaveCount(2);
  await field(p, "Search records").fill("rana");
  await button(p, "Suspend").click();
  await button(p, "Confirm suspension").click();
  await expect(p.getByText("Suspended")).toBeVisible();
  await button(p, "Sign out").click();
  await p.goto("/login");
  await p.getByRole("button", { name: /^owner$/i }).click();
  await button(p, "Use demo credentials").click();
  await button(p, "Log in").click();
  await expect(p.getByText("This account is suspended.")).toBeVisible();
});

test("billing rolls over once per calendar month and stops after termination", async ({
  page: p,
}) => {
  await p.clock.setFixedTime(new Date("2027-01-31T12:00:00"));
  await login(p, "owner");
  const path = "/app/owner/leases/L-240";
  await p.goto(path);
  await expect(link(p, "Invoice")).toHaveCount(8);
  await p.clock.setFixedTime(new Date("2027-02-01T12:00:00"));
  await p.reload();
  await expect(link(p, "Invoice")).toHaveCount(9);
  await button(p, "Terminate lease").click();
  await button(p, "Confirm termination").click();
  await expect(p.getByText("Terminated", { exact: true })).toBeVisible();
  await p.clock.setFixedTime(new Date("2027-03-01T12:00:00"));
  await p.reload();
  await expect(link(p, "Invoice")).toHaveCount(9);
});

test("admins share all owners and subscriptions across logins", async ({
  page: p,
}) => {
  await login(p, "admin");
  await link(p, "Users & roles").click();
  for (const role of ["admin", "owner"]) {
    await field(p, "New account role").selectOption(role);
    await button(p, "Add " + role).click();
    await field(p, "Full name").fill(
      role === "admin" ? "Dana Ali" : "Samir Karim",
    );
    await field(p, "Email address").fill(role + "-shared@example.com");
    await field(p, "Initial password").fill("SharedDemo2026!");
    await button(p, "Save account").click();
    await expect(p.getByText(role + "-shared@example.com")).toBeVisible();
  }
  await button(p, "Sign out").click();
  await p.goto("/login");
  await field(p, "Email address").fill("admin-shared@example.com");
  await field(p, "Password").fill("SharedDemo2026!");
  await button(p, "Log in").click();
  await expect(p).toHaveURL(/\/app\/admin(\/users)?$/);
  await link(p, "Users & roles").click();
  await expect(p.getByText("rana@example.com")).toBeVisible();
  await expect(p.getByText("owner-shared@example.com")).toBeVisible();
  await expect(p.locator("main")).not.toContainText(/tenant|omar/i);
  await field(p, "Search records").fill("Samir");
  await button(p, "Suspend").click();
  await button(p, "Confirm suspension").click();
  await expect(p.getByText("Suspended")).toBeVisible();
  await link(p, "Subscriptions").first().click();
  await button(p, "Pause").click();
  await button(p, "Confirm").click();
  await expect(p.getByText("Paused")).toBeVisible();
  await login(p, "admin");
  await link(p, "Subscriptions").first().click();
  await expect(p.getByText("Paused")).toBeVisible();
  await link(p, "Users & roles").click();
  await expect(p.getByText("owner-shared@example.com")).toBeVisible();
  await expect(button(p, "Reactivate")).toBeVisible();
});
