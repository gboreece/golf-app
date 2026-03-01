import { test, expect } from "@playwright/test";

test("Garmin page — loads without crash", async ({ page: p }) => {
  const jsErrors: string[] = [];
  p.on("pageerror", err => jsErrors.push(err.message));
  await p.goto("/garmin", { waitUntil: "networkidle" });
  const crashCount = await p.locator("text=Application error").count();
  expect(crashCount).toBe(0);
  expect(jsErrors).toHaveLength(0);
});

test("Garmin page — shows import options", async ({ page: p }) => {
  await p.goto("/garmin", { waitUntil: "networkidle" });
  // Use exact match to avoid strict mode ambiguity
  await expect(p.getByText("Import Rounds", { exact: true })).toBeVisible();
  await expect(p.getByRole("button", { name: /Load sample Garmin data/ })).toBeVisible();
  await expect(p.getByRole("button", { name: /Connect Garmin Account/ })).toBeVisible();
});

test("Garmin page — loads mock data", async ({ page: p }) => {
  const jsErrors: string[] = [];
  p.on("pageerror", err => jsErrors.push(err.message));
  await p.goto("/garmin", { waitUntil: "networkidle" });
  await p.getByRole("button", { name: /Load sample Garmin data/ }).click();
  // After clicking, rounds list should appear — look for the sample data heading
  await expect(p.getByText(/Sample Data.*5 rounds/)).toBeVisible({ timeout: 5000 });
  expect(jsErrors).toHaveLength(0);
});

test("Garmin page — shows how-to export instructions", async ({ page: p }) => {
  await p.goto("/garmin", { waitUntil: "networkidle" });
  await expect(p.locator("text=How to export from Garmin Connect")).toBeVisible();
});
