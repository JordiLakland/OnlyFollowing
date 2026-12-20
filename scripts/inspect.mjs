// Runs JavaScript inside the page shown by the dev app and prints the result.
// Usage: node scripts/inspect.mjs "JS expression"
import { execSync } from 'node:child_process';
const sdk = process.env.ANDROID_HOME || `${process.env.HOME}/Library/Android/sdk`;
const adb = `${sdk}/platform-tools/adb`;
const pid = execSync(`${adb} shell pidof app.onlyfollowing.dev || true`).toString().trim();
if (!pid) { console.error('The dev app is not running. Start it with scripts/run.sh'); process.exit(1); }
execSync(`${adb} forward tcp:9333 localabstract:webview_devtools_remote_${pid}`);
const pages = await (await fetch('http://127.0.0.1:9333/json')).json();
const page = pages.find(p => p.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
const expr = process.argv[2] || 'location.href';
ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate',
  params: { expression: expr, awaitPromise: true, returnByValue: true } }));
ws.onmessage = (m) => {
  const r = JSON.parse(m.data);
  if (r.id !== 1) return;
  const v = r.result?.result?.value ?? r.result?.exceptionDetails?.text ?? r.result;
  console.log(typeof v === 'string' ? v : JSON.stringify(v, null, 2));
  ws.close(); process.exit(0);
};
