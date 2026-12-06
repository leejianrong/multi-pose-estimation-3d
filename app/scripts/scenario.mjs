// Drive the sim in headless Chromium and print its final report as JSON.
// usage: node scenario.mjs <url> <screenshot.png> [timeout_s]
import { chromium } from "playwright";

const [url, shot, timeoutS = "180"] = process.argv.slice(2);
// POSESIM_GL=hardware renders on the real GPU (needs a working GL stack); default is software.
const hardware = process.env.POSESIM_GL === "hardware";
const browser = await chromium.launch({
  headless: !hardware, // headless Chromium on Linux falls back to SwiftShader; a headed window gets the GPU
  args: hardware
    ? ["--ignore-gpu-blocklist", "--enable-gpu-rasterization"]
    : ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1100, height: 560 } });
page.on("pageerror", (e) => console.error("pageerror:", e.message));
page.on("console", (m) => m.type() === "error" && console.error("console:", m.text()));
await page.goto(url);
try {
  await page.waitForFunction(() => document.title === "DONE" || window.__error, null, { timeout: Number(timeoutS) * 1000, polling: 500 });
} catch (e) {
  console.error("timeout waiting for scenario");
}
await page.screenshot({ path: shot });
const out = await page.evaluate(() => window.__report ?? { error: window.__error ?? "no report" });
out.gl_renderer = await page.evaluate(() => {
  const gl = document.createElement("canvas").getContext("webgl2");
  const ext = gl?.getExtension("WEBGL_debug_renderer_info");
  return gl && ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown";
});
console.log(JSON.stringify(out));
await browser.close();
