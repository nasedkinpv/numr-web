import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

// The real desktop page and bridge over a recorded Tauri API.
async function openDesktop(page, { stored, unsaved = false, pending = [] }) {
	await page.route(/^https:\/\//, (route) => route.abort());
	for (const [url, file] of [
		["/", "index.html"],
		["/index.js", "index.js"],
		["/desktop.css", "desktop.css"],
	]) {
		const body = await readFile(new URL(`../../desktop/${file}`, import.meta.url), "utf8");
		const contentType = { html: "text/html", js: "text/javascript", css: "text/css" }[
			file.split(".").pop()
		];
		await page.route(`http://127.0.0.1:4173${url}`, (route) => route.fulfill({ body, contentType }));
	}
	await page.addInitScript(
		({ stored, unsaved, pending }) => {
			localStorage.setItem("numr-document", stored);
			localStorage.setItem("numr-desktop-unsaved", String(unsaved));
			window.calls = [];
			window.answer = false;
			window.questions = 0;
			window.listeners = {};
			// The dialog plugin replaces confirm with an async version.
			window.confirm = async () => {
				window.questions += 1;
				return window.answer;
			};
			window.__TAURI__ = {
				core: {
					invoke: async (command, args) => {
						window.calls.push([command, args]);
						return command === "pending_documents" ? pending : null;
					},
				},
				event: { listen: async (name, handler) => (window.listeners[name] = handler) },
				clipboardManager: {},
				opener: {},
				window: { getCurrentWindow: () => ({ setTitle: async () => {} }) },
			};
		},
		{ stored, unsaved, pending },
	);
	await page.goto("/");
	await expect
		.poll(() => page.evaluate(() => window.calls.map(([command]) => command)))
		.toContain("pending_documents");
}

const accepted = (page) =>
	page.evaluate(() =>
		window.calls.filter(([command]) => command === "accept_document").map(([, { id }]) => id),
	);
const open = (page, payload) =>
	page.evaluate((payload) => window.listeners["open-document"]({ payload }), payload);

test("opening a file asks before it replaces unsaved text", async ({ page }) => {
	await openDesktop(page, { stored: "1 + 1", unsaved: true });
	await open(page, { id: 0, content: "2 + 2", name: "two.numr" });
	await expect.poll(() => page.evaluate(() => window.questions)).toBe(1);
	await expect(page.locator(".cm-content")).toHaveText("1 + 1");
	expect(await accepted(page)).toEqual([]);

	await page.evaluate(() => (window.answer = true));
	await open(page, { id: 1, content: "3 + 3", name: "three.numr" });
	await expect(page.locator(".cm-content")).toHaveText("3 + 3");
	await expect(page.locator("#document-name")).toHaveText("three.numr");
	expect(await accepted(page)).toEqual([1]);

	// Nothing unsaved any more: no question.
	await open(page, { id: 2, content: "4 + 4", name: "four.numr" });
	await expect(page.locator(".cm-content")).toHaveText("4 + 4");
	expect(await page.evaluate(() => window.questions)).toBe(2);
});

test("a new document waits for the answer", async ({ page }) => {
	await openDesktop(page, { stored: "1 + 1", unsaved: true });
	await page.locator("#btn-new").click();
	await expect.poll(() => page.evaluate(() => window.questions)).toBe(1);
	await expect(page.locator(".cm-content")).toHaveText("1 + 1");
	await page.evaluate(() => (window.answer = true));
	await page.locator("#btn-new").click();
	await expect(page.locator(".cm-content")).toHaveText("");
});

test("unsaved edits of the last document survive a restart", async ({ page }) => {
	const pending = [{ id: 0, content: "on disk", name: "last.numr", restored: true }];
	await openDesktop(page, { stored: "edited", unsaved: true, pending });
	await expect(page.locator("#document-name")).toHaveText("last.numr •");
	await expect(page.locator(".cm-content")).toHaveText("edited");
	expect(await accepted(page)).toEqual([0]);
	expect(await page.evaluate(() => window.questions)).toBe(0);
});

test("a saved last document is read from disk", async ({ page }) => {
	const pending = [{ id: 0, content: "on disk", name: "last.numr", restored: true }];
	await openDesktop(page, { stored: "stale", pending });
	await expect(page.locator(".cm-content")).toHaveText("on disk");
	await expect(page.locator("#document-name")).toHaveText("last.numr");
});
