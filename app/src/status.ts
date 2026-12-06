/** Text for the dashboard while camera nodes or fusion are unreachable ("" when all are up). */
export function waitingBanner(down: string[]): string {
  if (down.length === 0) return "";
  return (
    `Waiting for: ${down.join(", ")}\n` +
    `Only the Vite app is running. Start the pipeline in other terminals:\n` +
    `  uv run camera-node --camera cam0 --calibration calibration/cam0.json --port 9001  (cam1: 9002, cam2: 9003)\n` +
    `  uv run fusion --port 9100 --nodes ws://127.0.0.1:9001/poses ws://127.0.0.1:9002/poses ws://127.0.0.1:9003/poses\n` +
    `or run scripts/run_scenario.py to start everything headless.`
  );
}
