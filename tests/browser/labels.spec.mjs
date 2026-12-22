import { expect, test } from "@playwright/test";

const DOCUMENT = "Rent (march): 850\nItem 1: 42.50\n# --- Trip\nTrain: 38";

test.beforeEach(async ({ page }) => {
	await page.route(/^https:\/\//, (route) => route.abort());
	await page.addInitScript((content) => {
		localStorage.clear();
		localStorage.setItem("numr-document", content);
	}, DOCUMENT);
	await page.goto("/");
	await expect(page.locator("[data-numr-result-anchor]").first()).toBeVisible();
});

test("a label is one quiet token", async ({ page }) => {
	await expect(page.locator(".cm-line .numr-token-label")).toHaveText([
		"Rent (march):",
		"Item 1:",
		"Train:",
	]);
});

test("a separator shows its title until it is edited", async ({ page }) => {
	const line = page.locator(".cm-line").nth(2);
	await page.locator(".cm-line").nth(0).click();
	await expect(line).toHaveText("Trip");
	await expect(line).toHaveClass(/numr-separator/);
	await expect(page.locator(".numr-separator-rule")).toHaveCount(1);
	const height = async (index) =>
		(await page.locator(".cm-line").nth(index).boundingBox()).height;
	expect(await height(2)).toBe(await height(1));

	await line.click();
	await expect(line).toHaveText("# --- Trip");
	await page.keyboard.press("End");
	await page.keyboard.type("!");
	await page.locator(".cm-line").nth(0).click();
	await expect(line).toHaveText("Trip!");
	await expect
		.poll(() => page.evaluate(() => localStorage.getItem("numr-document")))
		.toContain("# --- Trip!");
});

test("the interface fills the width unless the centered column is on", async ({ page }) => {
	const box = (selector) => page.locator(selector).boundingBox();
	const right = ({ x, width }) => x + width;
	await page.setViewportSize({ width: 1600, height: 640 });
	expect(right(await box(".numr-results"))).toBeGreaterThan(1580);

	await page.locator("#btn-settings").click();
	const toggle = page.locator("#setting-centered");
	await expect(toggle).not.toBeChecked();
	await toggle.click();
	expect(await page.evaluate(() => localStorage.getItem("numr-centered"))).toBe("true");
	const numbers = await box(".numr-line-numbers");
	const results = await box(".numr-results");
	expect(right(results) - numbers.x).toBeCloseTo(840, -1);
	expect(numbers.x).toBeCloseTo(1600 - right(results), -1);
	for (const selector of ["header .logo", "#btn-settings"]) {
		expect(Math.abs((await box(selector)).x - numbers.x)).toBeLessThan(16);
	}
	expect(Math.abs(right(await box("#totals")) - right(results))).toBeLessThan(16);
	expect((await box("footer")).width).toBe(1600);

	await page.setViewportSize({ width: 400, height: 640 });
	expect((await box(".numr-line-numbers")).x).toBe(0);
	expect(right(await box(".numr-results"))).toBe(400);
});
