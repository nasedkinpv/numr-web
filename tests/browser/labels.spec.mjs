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

test("results stay near the text on a wide screen", async ({ page }) => {
	await page.setViewportSize({ width: 1600, height: 640 });
	const content = await page.locator(".cm-content").boundingBox();
	const results = await page.locator(".numr-results").boundingBox();
	expect(content.width).toBeLessThan(800);
	expect(Math.abs(results.x - (content.x + content.width))).toBeLessThan(2);
	await page.setViewportSize({ width: 400, height: 640 });
	const narrow = await page.locator(".numr-results").boundingBox();
	expect(narrow.x + narrow.width).toBeLessThanOrEqual(400);
});
