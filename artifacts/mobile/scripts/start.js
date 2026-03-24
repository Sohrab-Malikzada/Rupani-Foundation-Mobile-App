#!/usr/bin/env node
/**
 * Fast-start wrapper for Expo development server.
 * Opens the target port immediately with a loading page,
 * then starts Expo Metro in the background.
 * Once Metro is ready, proxies all requests to it.
 */

const http = require("http");
const { spawn } = require("child_process");
const path = require("path");

const PORT = parseInt(process.env.PORT || "18115", 10);
const METRO_PORT = PORT + 1; // Use next port for Metro
const projectRoot = path.resolve(__dirname, "..");

let metroReady = false;
let startTime = Date.now();

const LOADING_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Rupani Foundation - Loading...</title>
  <meta http-equiv="refresh" content="5">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #1B5E20;
      color: white;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 24px;
    }
    .logo {
      width: 72px;
      height: 72px;
      background: #C8A84B;
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      font-weight: bold;
      color: white;
    }
    h1 { font-size: 28px; letter-spacing: 2px; }
    p { font-size: 14px; opacity: 0.7; }
    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid rgba(255,255,255,0.2);
      border-top-color: #C8A84B;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  </style>
</head>
<body>
  <div class="logo">RF</div>
  <h1>RUPANI FOUNDATION</h1>
  <div class="spinner"></div>
  <p>Starting application... This page will refresh automatically.</p>
</body>
</html>`;

// Proxy helper
function proxyRequest(req, res) {
  const options = {
    hostname: "localhost",
    port: METRO_PORT,
    path: req.url,
    method: req.method,
    headers: { ...req.headers, host: `localhost:${METRO_PORT}` },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on("error", () => {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(LOADING_HTML);
  });

  req.pipe(proxyReq, { end: true });
}

// Check if Metro is ready
function checkMetro() {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${METRO_PORT}/status`, { timeout: 2000 }, (res) => {
      resolve(res.statusCode === 200);
      res.resume();
    });
    req.on("error", () => resolve(false));
    req.on("timeout", () => { req.destroy(); resolve(false); });
  });
}

// Start the fast HTTP server immediately
const server = http.createServer((req, res) => {
  if (metroReady) {
    proxyRequest(req, res);
  } else {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(LOADING_HTML);
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`[Wrapper] Server ready on port ${PORT}. Starting Expo Metro on port ${METRO_PORT}...`);
  startExpo();
});

function startExpo() {
  const env = {
    ...process.env,
    PORT: METRO_PORT.toString(),
    EXPO_NO_TELEMETRY: "1",
  };

  // Run expo start directly
  const expo = spawn(
    "pnpm",
    ["exec", "expo", "start", "--localhost", "--port", String(METRO_PORT)],
    {
      stdio: ["ignore", "pipe", "pipe"],
      cwd: projectRoot,
      env,
    }
  );

  let metroAnnounced = false;

  if (expo.stdout) {
    expo.stdout.on("data", (data) => {
      const text = data.toString();
      process.stdout.write(text);
      if (!metroAnnounced && (text.includes("Web is waiting on") || text.includes(`localhost:${METRO_PORT}`))) {
        metroAnnounced = true;
        console.log("[Wrapper] Metro announced, beginning readiness polling...");
        pollMetro();
      }
    });
  }

  if (expo.stderr) {
    expo.stderr.on("data", (data) => {
      process.stderr.write(data);
    });
  }

  expo.on("exit", (code) => {
    console.log(`[Expo] exited with code ${code}`);
    process.exit(code || 0);
  });

  process.on("SIGTERM", () => expo.kill("SIGTERM"));
  process.on("SIGINT", () => expo.kill("SIGINT"));
}

async function pollMetro() {
  for (let i = 0; i < 180; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    const ready = await checkMetro();
    if (ready) {
      metroReady = true;
      const elapsed = Math.round((Date.now() - startTime) / 1000);
      console.log(`[Wrapper] Metro ready after ${elapsed}s — now proxying all traffic`);
      return;
    }
    if (i % 15 === 14) {
      console.log(`[Wrapper] Still waiting for Metro... (${Math.round((Date.now() - startTime) / 1000)}s elapsed)`);
    }
  }
  console.log("[Wrapper] Metro did not become ready after 6 minutes");
}
