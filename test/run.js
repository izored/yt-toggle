// Loads the real extension into a throwaway headless Chrome and drives it.
// Requests to youtube.com are answered with test/fixture.html, so nothing here
// touches YouTube. No dependencies: Node 22+ and an installed Chrome.
//
//   npm test          run the checks
//   npm run assets    also redraw the icons and the README picture
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const extension = join(root, "extension");
const fixture = readFileSync(join(root, "test/fixture.html"), "utf8");
const chromePath = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((path) => path && existsSync(path));
if (!chromePath) throw new Error("Chrome not found. Set CHROME_PATH.");

const profile = mkdtempSync(join(tmpdir(), "yt-toggle-"));
const chrome = spawn(
  chromePath,
  ["--headless=new", "--remote-debugging-pipe", "--enable-unsafe-extension-debugging",
    "--no-first-run", "--no-default-browser-check", `--user-data-dir=${profile}`, "about:blank"],
  { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] },
);

// Minimal DevTools protocol client over Chrome's debugging pipe
let nextId = 0;
let buffer = "";
const pending = new Map();
chrome.stdio[4].setEncoding("utf8").on("data", (chunk) => {
  const messages = (buffer + chunk).split("\0");
  buffer = messages.pop();
  for (const message of messages.map((text) => JSON.parse(text))) {
    if (message.method === "Fetch.requestPaused") {
      const isPage = message.params.resourceType === "Document";
      send("Fetch.fulfillRequest", {
        requestId: message.params.requestId,
        responseCode: isPage ? 200 : 204,
        responseHeaders: [{ name: "Content-Type", value: "text/html; charset=utf-8" }],
        body: isPage ? Buffer.from(fixture).toString("base64") : "",
      }, message.sessionId);
    } else if (pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      message.error ? reject(new Error(message.error.message)) : resolve(message.result);
    }
  }
});
function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
  });
}

async function openTab(url, intercept = false) {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  if (intercept) await call("Fetch.enable");
  await call("Page.enable");
  await call("Page.navigate", { url });
  const run = async (expression) => {
    const { result, exceptionDetails } = await call("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  return { call, run };
}

async function until(label, check) {
  for (const end = Date.now() + 5000; Date.now() < end; ) {
    if (await check().catch(() => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(`Timed out: ${label}`);
}

let failures = 0;
function check(label, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${ok ? "" : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`}`);
}

async function main() {
  const { id } = await send("Extensions.loadUnpacked", { path: extension });
  const page = await openTab("https://www.youtube.com/", true);
  const popup = await openTab(`chrome-extension://${id}/popup.html`);
  await until("popup ready", () => popup.run("document.getElementById('status').textContent.trim() !== ''"));

  // The browser sizes the popup window to the page, so leftovers below the footer show as a gap
  check("popup ends at its footer", await popup.run("document.body.getBoundingClientRect().height - document.querySelector('main').getBoundingClientRect().height"), 0);

  const state = () => page.run("document.documentElement.getAttribute('data-yt-toggle')");
  // Every fixture element that should react carries data-hide="<feature id>".
  // Elements marked data-hide="never" must survive every combination.
  const wrong = (on) => page.run(`[...document.querySelectorAll("[data-hide]")]
    .filter((el) => (getComputedStyle(el).display === "none") !== ${JSON.stringify(on)}.includes(el.dataset.hide))
    .map((el) => el.dataset.hide + ": " + el.dataset.name)`);
  const click = (selector) => popup.run(`document.querySelector(${JSON.stringify(selector)}).click()`);

  await until("content script ran", async () => (await state()) !== null);
  check("fresh install hides Playables only", await state(), "playables");
  check("  and the page agrees", await wrong(["playables"]), []);

  const ids = await popup.run("YT_TOGGLE.features.map((feature) => feature.id)");
  for (const feature of ids) {
    const targets = await page.run(`document.querySelectorAll('[data-hide="${feature}"]').length`);
    check(`${feature}: fixture has elements to hide`, targets > 0, true);
  }

  await click('[data-id="playables"] input');
  await until("Playables off", async () => (await state()) === "");
  check("nothing on hides nothing", await wrong([]), []);

  for (const feature of ids) {
    await click(`[data-id="${feature}"] input`);
    await until(`${feature} on`, async () => (await state()) === feature);
    check(`${feature}: hides its own parts and nothing else`, await wrong([feature]), []);
    await click(`[data-id="${feature}"] input`);
    await until(`${feature} off`, async () => (await state()) === "");
  }

  for (const feature of ids) await click(`[data-id="${feature}"] input`);
  await until("all on", async () => (await state()) === ids.join(" "));
  check("everything on", await wrong(ids), []);
  check("popup counts them", await popup.run("document.getElementById('status').textContent"), `Hiding ${ids.length} of ${ids.length}`);

  await click("#enabled");
  await until("master off", async () => (await state()) === "");
  check("master switch off restores YouTube", await wrong([]), []);

  await click("#enabled");
  await until("master on", async () => (await state()) === ids.join(" "));
  await popup.call("Page.reload");
  await until("popup reopened", () => popup.run(`document.getElementById('status').textContent === 'Hiding ${ids.length} of ${ids.length}'`));
  check("choices survive closing the popup", await popup.run("[...document.querySelectorAll('input')].every((input) => input.checked)"), true);

  if (process.argv.includes("--assets")) await assets(popup, click, ids);
}

async function assets(popup, click, ids) {
  const shoot = async (tab, file, clip, scale) => {
    const { data } = await tab.call("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { ...clip, scale } });
    writeFileSync(join(root, file), Buffer.from(data, "base64"));
  };

  const icon = await openTab("about:blank");
  await icon.call("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  const svg = readFileSync(join(extension, "icons/icon.svg"), "utf8");
  await icon.run(`document.body.style.margin = 0; document.body.innerHTML = ${JSON.stringify(svg)}; document.querySelector("svg").style.display = "block"`);
  for (const size of [16, 32, 48, 128]) {
    await icon.run(`document.querySelector("svg").setAttribute("width", ${size})`);
    await shoot(icon, `extension/icons/${size}.png`, { x: 0, y: 0, width: size, height: size }, 1);
  }

  for (const feature of ids.slice(2)) await click(`[data-id="${feature}"] input`); // show a typical mix
  await popup.call("Page.reload");
  await until("popup redrawn", () => popup.run(`document.querySelector('img').complete && document.getElementById('status').textContent === 'Hiding 2 of ${ids.length}'`));
  const shots = [];
  for (const scheme of ["light", "dark"]) {
    await popup.call("Emulation.setEmulatedMedia", { features: [
      { name: "prefers-color-scheme", value: scheme },
      { name: "prefers-reduced-motion", value: "reduce" }, // no half-finished fades in the shot
    ] });
    await new Promise((resolve) => setTimeout(resolve, 400));
    const height = await popup.run("document.querySelector('main').getBoundingClientRect().height");
    const clip = { x: 0, y: 0, width: 320, height, scale: 2 };
    shots.push((await popup.call("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip })).data);
  }

  // README picture: both appearances side by side
  const hero = await openTab("about:blank");
  await hero.run(`document.documentElement.style.background = "#d9dbe3";
    document.body.style.cssText = "box-sizing:border-box;margin:0;width:880px;height:max-content;padding:56px 0;display:flex;align-items:flex-start;justify-content:center;gap:48px;background:#d9dbe3";
    document.body.innerHTML = ${JSON.stringify(shots)}.map((data) => '<img width="320" style="border-radius:16px" src="data:image/png;base64,' + data + '">').join("");
    Promise.all([...document.images].map((image) => image.decode()))`);
  const height = await hero.run("document.images[0].getBoundingClientRect().height + 112"); // 56px above and below
  await shoot(hero, "docs/images/popup.png", { x: 0, y: 0, width: 880, height }, 2);
  console.log("Icons and README picture written.");
}

const exited = new Promise((resolve) => chrome.once("exit", resolve));
const watchdog = setTimeout(() => {
  console.error("Timed out after 60s");
  chrome.kill();
  process.exit(1);
}, 60000);
try {
  await main();
} catch (error) {
  failures++;
  console.error(error);
}
clearTimeout(watchdog);
send("Browser.close").catch(() => {});
await exited;
try {
  rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
} catch {
  console.warn(`Could not remove temporary profile ${profile}`);
}
console.log(failures ? `\n${failures} failed` : "\nAll passed");
process.exit(failures ? 1 : 0);
