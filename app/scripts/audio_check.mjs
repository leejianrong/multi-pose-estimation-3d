// Usage: node scripts/audio_check.mjs <url of audio-check.html>
// Prints {scenario: {left, right}} measured from an offline render of the real Tone.js graph.
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const url = process.argv[2];
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(url);
await page.waitForFunction(() => document.title === "ready", null, { timeout: 30000 });

const spk = (id, x, y, channel) => ({ id, position: [x, y, 1], channel });
const pair = [spk("L", -3.5, 2.7, "left"), spk("R", 3.5, 2.7, "right")];
const scenarios = {
  near_left: [pair, [-2.7, 1.2]],
  near_right: [pair, [2.6, 0.6]],
  middle: [pair, [0, 1.5]],
  // the right-channel speaker is moved over to the left side of the room
  right_speaker_moved_left: [[pair[0], spk("R", -1.0, 2.7, "right")], [-2.7, 1.2]],
  // four speakers: two per channel
  four_speakers_near_left: [[spk("a", -3.5, 2.7, "left"), spk("b", -3.5, -2.7, "left"), spk("c", 3.5, 2.7, "right"), spk("d", 3.5, -2.7, "right")], [-3, -2]],
};
const out = {};
for (const [name, [speakers, source]] of Object.entries(scenarios)) {
  out[name] = await page.evaluate(([s, p]) => window.__measure(s, p), [speakers, source]);
}
// each action patch, rendered alone: what does it sound like
const patches = JSON.parse(readFileSync(new URL("../../config/room.json", import.meta.url), "utf8")).action_sounds;
out.actions = {};
for (const [name, patch] of Object.entries(patches)) {
  out.actions[name] = await page.evaluate((p) => window.__measureAction(p), patch);
}
// limb mapping: the same drone with the filter closed and open, quiet and loud
out.timbre = {
  dark_quiet: await page.evaluate(() => window.__measureTimbre(300, 0.25)),
  bright_quiet: await page.evaluate(() => window.__measureTimbre(5000, 0.25)),
  bright_loud: await page.evaluate(() => window.__measureTimbre(5000, 1)),
};
await browser.close();
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(JSON.stringify(out));
