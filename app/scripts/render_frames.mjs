// Render the scripted scenario offline and write the camera JPEGs to disk.
// usage: node render_frames.mjs <url> <frames_dir> [timeout_s]   (prints the render report as JSON)
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const [url, dir, timeoutS = "900"] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const hardware = process.env.POSESIM_GL === "hardware";
const browser = await chromium.launch({
  headless: !hardware,
  args: hardware
    ? ["--ignore-gpu-blocklist", "--enable-gpu-rasterization"]
    : ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
page.on("pageerror", (e) => console.error("pageerror:", e.message));
page.on("console", (m) => m.type() === "error" && console.error("console:", m.text()));
await page.exposeFunction("__saveFrame", (cam, frame, b64) => {
  writeFileSync(`${dir}/${cam}_${String(frame).padStart(5, "0")}.jpg`, Buffer.from(b64, "base64"));
});
await page.goto(url);
await page.waitForFunction(() => document.title === "DONE" || window.__error, null, { timeout: Number(timeoutS) * 1000, polling: 500 });
const out = await page.evaluate(() => window.__report ?? { error: window.__error ?? "no report" });
console.log(JSON.stringify(out));
await browser.close();
