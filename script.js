const pranks = [
  {
    id: "hacker",
    name: "Hacking Alert",
    category: "scary",
    difficulty: "High impact",
    tone: "A cinematic fake PC/mobile takeover screen with device panels, packet logs, and a lock countdown.",
    icon: "0x",
    color: "#ff5167",
    url: "device-control.live/session",
  },
  {
    id: "meeting",
    name: "Midnight Meeting",
    category: "scary",
    difficulty: "High impact",
    tone: "A fake video meeting where pre-recorded callers join one by one and turn unsettling.",
    icon: "cam",
    color: "#a78bfa",
    url: "meet-room.live/join",
  },
  {
    id: "jumpscare",
    name: "Focus Calibration",
    category: "scary",
    difficulty: "High impact",
    tone: "A clean eye-focus test that waits long enough to feel real.",
    icon: "!",
    color: "#ff5167",
    url: "secure-check.app/calibration",
  },
  {
    id: "update",
    name: "System Update",
    category: "system",
    difficulty: "Medium",
    tone: "A full-screen update flow with believable progress stalls.",
    icon: "%",
    color: "#69a8ff",
    url: "system-update.local/session",
  },
  {
    id: "scanner",
    name: "Browser Guard Scan",
    category: "system",
    difficulty: "Medium",
    tone: "A polished fake security scan with staged findings.",
    icon: "#",
    color: "#ffc15a",
    url: "browserguard.app/check",
  },
  {
    id: "terminal",
    name: "Remote Console",
    category: "scary",
    difficulty: "High impact",
    tone: "Terminal logs that build tension before the reveal.",
    icon: ">",
    color: "#62d978",
    url: "diagnostics-console.net/live",
  },
  {
    id: "captcha",
    name: "Identity Check",
    category: "social",
    difficulty: "Subtle",
    tone: "A normal verification box that keeps failing at the worst time.",
    icon: "?",
    color: "#27d3b2",
    url: "verify-now.app/human",
  },
  {
    id: "network",
    name: "Network Speed Test",
    category: "social",
    difficulty: "Subtle",
    tone: "Starts like a speed test, then reports a very personal result.",
    icon: "~",
    color: "#a78bfa",
    url: "speedmeter.app/test",
  },
];

const homeView = document.querySelector("#homeView");
const runnerView = document.querySelector("#runnerView");
const prankGrid = document.querySelector("#prankGrid");
const filterButtons = document.querySelectorAll("[data-filter]");
const previewTitle = document.querySelector("#previewTitle");
const difficultyLabel = document.querySelector("#difficultyLabel");
const previewUrl = document.querySelector("#previewUrl");
const previewScreen = document.querySelector("#previewScreen");
const selectedTone = document.querySelector("#selectedTone");
const nameInput = document.querySelector("#nameInput");
const delayInput = document.querySelector("#delayInput");
const messageInput = document.querySelector("#messageInput");
const shareLink = document.querySelector("#shareLink");
const copyBtn = document.querySelector("#copyBtn");
const copyTopBtn = document.querySelector("#copyTopBtn");
const runBtn = document.querySelector("#runBtn");
const previewBtn = document.querySelector("#previewBtn");
const exitBtn = document.querySelector("#exitBtn");
const prankStage = document.querySelector("#prankStage");
const jumpscare = document.querySelector("#jumpscare");

let selectedPrank = pranks[0].id;
let activeFilter = "all";
let timers = [];
let audioContext = null;
let jumpscareLoopActive = false;
let nextJumpscareScheduled = false;

function getAudioContext() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;

  if (!audioContext) {
    audioContext = new Context();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }

  return audioContext;
}

function setTimer(callback, delay) {
  const timer = window.setTimeout(callback, delay);
  timers.push(timer);
  return timer;
}

function trimChildren(element, maxItems, keepFirst = false) {
  while (element && element.children.length > maxItems) {
    const child = keepFirst ? element.children[1] : element.firstElementChild;
    if (!child) return;
    child.remove();
  }
}

function trimChildrenFromEnd(element, maxItems) {
  while (element && element.children.length > maxItems) {
    element.lastElementChild.remove();
  }
}

function scheduleAutoStart(button, delay = 900) {
  if (!button) return;
  setTimer(() => {
    if (!runnerView.classList.contains("hidden") && !button.disabled) {
      button.click();
    }
  }, delay);
}

function clearTimers() {
  timers.forEach((timer) => window.clearTimeout(timer));
  timers = [];
}

function cleanText(value, fallback) {
  const text = String(value || "").trim();
  return text || fallback;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function delayMs(level) {
  if (level === "quick") return 8000;
  if (level === "slow") return 28000;
  return 16000;
}

function currentPrank() {
  return pranks.find((item) => item.id === selectedPrank) || pranks[0];
}

function configFromInputs() {
  return {
    prank: selectedPrank,
    name: cleanText(nameInput.value, "friend"),
    delay: delayInput.value,
    message: cleanText(messageInput.value, "Please wait while verification continues."),
    autoStart: false,
  };
}

function configFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    prank: params.get("p") || selectedPrank,
    name: cleanText(params.get("n"), "friend"),
    delay: params.get("d") || "normal",
    message: cleanText(params.get("m"), "Please wait while verification continues."),
    autoStart: true,
  };
}

function buildLink() {
  const config = configFromInputs();
  const url = new URL(window.location.href);
  url.search = "";
  url.searchParams.set("p", config.prank);
  url.searchParams.set("n", config.name);
  url.searchParams.set("d", config.delay);
  url.searchParams.set("m", config.message);
  shareLink.value = url.toString();
}

function previewMarkup(prank, config) {
  const name = escapeHtml(config.name);

  if (prank.id === "jumpscare") {
    return `
      <div class="preview-card">
        <h3>Visual Focus Calibration</h3>
        <p>${name}, keep your eyes on the center point until the signal locks.</p>
        <div class="preview-target"></div>
        <div class="preview-meter"><span style="--meter: 71%; --meter-color: #69a8ff"></span></div>
      </div>
    `;
  }

  if (prank.id === "update") {
    return `
      <div class="preview-card">
        <h3>Working on updates</h3>
        <p>Do not turn off this device. Installing feature package 23H2.</p>
        <div class="preview-progress"><span style="--meter: 64%; --meter-color: #0067b8"></span></div>
      </div>
    `;
  }

  if (prank.id === "scanner") {
    return `
      <div class="preview-card">
        <h3>Browser Guard</h3>
        <p>Scanning cookies, extensions, permissions and local cache.</p>
        <div class="preview-progress"><span style="--meter: 82%; --meter-color: #ffc15a"></span></div>
      </div>
    `;
  }

  if (prank.id === "terminal") {
    return `
      <div class="preview-card dark">
        <div class="preview-terminal-lines">
          <span>$ establishing diagnostic tunnel</span>
          <span>$ target: ${name}</span>
          <span>$ session confidence: 98.7%</span>
          <span>$ waiting for operator...</span>
        </div>
      </div>
    `;
  }

  if (prank.id === "hacker") {
    return `
      <div class="preview-card dark breach-preview">
        <div class="breach-mini">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <h3>Device Control Warning</h3>
        <p>${name}'s device session is being isolated by the remote monitor.</p>
        <div class="breach-preview-grid">
          <span>Camera <strong>Blocked</strong></span>
          <span>Files <strong>Indexing</strong></span>
          <span>Screen <strong>Relay</strong></span>
          <span>Lock <strong>Armed</strong></span>
        </div>
        <div class="preview-progress"><span style="--meter: 67%; --meter-color: #ff5167"></span></div>
      </div>
    `;
  }

  if (prank.id === "meeting") {
    return `
      <div class="preview-card meeting-preview">
        <div class="mini-meeting-grid">
          <span class="mini-tile active">You</span>
          <span class="mini-tile">Nadia</span>
          <span class="mini-tile dim">Joining...</span>
          <span class="mini-tile danger">Unknown</span>
        </div>
        <h3>Team Sync</h3>
        <p>${name}, your meeting is ready. Four participants are waiting.</p>
      </div>
    `;
  }

  if (prank.id === "captcha") {
    return `
      <div class="preview-card">
        <h3>Identity Check</h3>
        <p>${name}, complete this quick verification to continue.</p>
        <div class="preview-captcha">
          <span class="preview-checkbox"></span>
          <strong>I'm not suspicious</strong>
        </div>
      </div>
    `;
  }

  return `
    <div class="preview-card">
      <h3>Internet Speed Test</h3>
      <p>Measuring latency, jitter and confidence score for ${name}.</p>
      <div class="preview-progress"><span style="--meter: 52%; --meter-color: #27d3b2"></span></div>
    </div>
  `;
}

function updatePreview() {
  const prank = currentPrank();
  const config = configFromInputs();
  previewTitle.textContent = prank.name;
  difficultyLabel.textContent = prank.difficulty;
  previewUrl.textContent = prank.url;
  selectedTone.textContent = prank.tone;
  previewScreen.style.setProperty(
    "--preview-bg",
    prank.id === "terminal" || prank.id === "hacker" || prank.id === "meeting" ? "#020403" : "#f4f6fa",
  );
  previewScreen.innerHTML = previewMarkup(prank, config);
}

function selectPrank(id) {
  selectedPrank = id;

  document.querySelectorAll(".prank-card").forEach((card) => {
    card.setAttribute("aria-pressed", String(card.dataset.id === id));
  });

  buildLink();
  updatePreview();
}

function renderCards() {
  const visible = pranks.filter((prank) => activeFilter === "all" || prank.category === activeFilter);

  prankGrid.innerHTML = visible
    .map(
      (prank) => `
        <button class="prank-card" data-id="${prank.id}" style="--accent: ${prank.color}" type="button" aria-pressed="${prank.id === selectedPrank}">
          <span class="card-icon">${escapeHtml(prank.icon)}</span>
          <span class="card-copy">
            <span class="card-topline">
              <h3>${escapeHtml(prank.name)}</h3>
              <span class="tag">${escapeHtml(prank.difficulty)}</span>
            </span>
            <p>${escapeHtml(prank.tone)}</p>
          </span>
        </button>
      `,
    )
    .join("");

  prankGrid.querySelectorAll(".prank-card").forEach((card) => {
    card.addEventListener("click", () => selectPrank(card.dataset.id));
  });
}

function beep(kind = "soft") {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === "danger" ? "sawtooth" : "sine";
    osc.frequency.setValueAtTime(kind === "danger" ? 110 : 720, now);
    osc.frequency.exponentialRampToValueAtTime(kind === "danger" ? 45 : 420, now + 0.28);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(kind === "danger" ? 0.36 : 0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  } catch {
    // Audio is decorative; browser autoplay rules should never break the prank.
  }
}

function scream() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.9, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);

    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }

    const noise = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const noiseGain = ctx.createGain();
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();

    noise.buffer = noiseBuffer;
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1300, now);
    filter.frequency.exponentialRampToValueAtTime(3100, now + 0.2);
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.82, now + 0.025);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.86);

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.7);
    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.exponentialRampToValueAtTime(0.46, now + 0.02);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

    noise.connect(filter).connect(noiseGain).connect(ctx.destination);
    osc.connect(oscGain).connect(ctx.destination);
    noise.start(now);
    osc.start(now);
    noise.stop(now + 0.9);
    osc.stop(now + 0.82);
  } catch {
    // Audio is optional.
  }
}

function showReveal(message) {
  let reveal = document.querySelector(".reveal");
  if (!reveal) {
    reveal = document.createElement("div");
    reveal.className = "reveal";
    document.body.appendChild(reveal);
  }

  reveal.innerHTML = `<strong>Session still active</strong><span></span>`;
  reveal.querySelector("span").textContent = message;
  reveal.classList.add("show");
}

function hideReveal() {
  const reveal = document.querySelector(".reveal");
  if (reveal) reveal.classList.remove("show");
}

function showJumpscare(message) {
  if (jumpscare.classList.contains("show")) return;
  jumpscareLoopActive = true;
  jumpscare.classList.add("show");
  jumpscare.setAttribute("aria-hidden", "false");
  scream();
  setTimer(() => {
    jumpscare.classList.remove("show");
    jumpscare.setAttribute("aria-hidden", "true");
    showReveal(message);
  }, 1350);
  if (!nextJumpscareScheduled) {
    nextJumpscareScheduled = true;
    setTimer(() => {
      nextJumpscareScheduled = false;
      if (jumpscareLoopActive) showJumpscare(message);
    }, 9200);
  }
}

function stopRunner() {
  clearTimers();
  jumpscareLoopActive = false;
  nextJumpscareScheduled = false;
  hideReveal();
  jumpscare.classList.remove("show");
  jumpscare.setAttribute("aria-hidden", "true");
  prankStage.innerHTML = "";
  document.title = "PulseDesk";
}

function openRunner(config) {
  stopRunner();
  homeView.classList.add("hidden");
  runnerView.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  runPrank(config);
}

function closeRunner() {
  stopRunner();
  runnerView.classList.add("hidden");
  homeView.classList.remove("hidden");
  document.body.style.overflow = "";
  if (window.location.search) {
    window.history.replaceState({}, "", window.location.pathname);
  }
}

function runPrank(config) {
  const prank = pranks.find((item) => item.id === config.prank) || pranks[0];
  const runners = {
    jumpscare: runJumpscare,
    update: runUpdate,
    scanner: runScanner,
    terminal: runTerminal,
    hacker: runHacker,
    meeting: runMeeting,
    captcha: runCaptcha,
    network: runNetwork,
  };
  document.title = prank.name;
  runners[prank.id](config);
}

function runJumpscare(config) {
  prankStage.innerHTML = `
    <section class="stage-center focus-stage">
      <div class="stage-card">
        <h2>Visual Focus Calibration</h2>
        <p id="focusStatus">${escapeHtml(config.name)}, keep your eyes on the center point until calibration completes.</p>
        <button class="focus-ring" id="targetBtn" type="button" aria-label="Focus target"></button>
        <button class="big-action" id="startFocus" type="button">Start calibration</button>
      </div>
    </section>
  `;

  const startFocus = document.querySelector("#startFocus");
  const targetBtn = document.querySelector("#targetBtn");
  const focusStatus = document.querySelector("#focusStatus");

  function startCalibration() {
    if (startFocus.disabled) return;
    getAudioContext();
    startFocus.disabled = true;
    targetBtn.classList.add("is-armed");
    focusStatus.textContent = "Measuring eye movement... stay still.";
    beep("soft");
    setTimer(() => {
      focusStatus.textContent = "Signal locked. Do not blink.";
      beep("soft");
    }, delayMs(config.delay) * 0.45);
    setTimer(() => showJumpscare(config.message), delayMs(config.delay));
  }

  startFocus.addEventListener("click", startCalibration);
  if (config.autoStart) scheduleAutoStart(startFocus, 1100);

  targetBtn.addEventListener("click", () => {
    if (startFocus.disabled) return;
    focusStatus.textContent = "Press start first.";
  });
}

function runUpdate(config) {
  prankStage.innerHTML = `
    <section class="stage-center system-stage">
      <div class="update-screen">
        <div class="spinner"></div>
        <h2>Working on updates</h2>
        <p id="updateText">0% complete. Please keep this device on.</p>
        <div class="progress-shell"><div class="progress-bar" id="progressBar"></div></div>
        <p id="updateSubtext">Installing security intelligence package...</p>
      </div>
    </section>
  `;

  const progressBar = document.querySelector("#progressBar");
  const updateText = document.querySelector("#updateText");
  const updateSubtext = document.querySelector("#updateSubtext");
  const steps = [
    [6, "Preparing components..."],
    [17, "Checking disk space..."],
    [34, "Installing security intelligence package..."],
    [58, "Applying configuration..."],
    [73, "Restart required after completion."],
    [88, "Finalizing..."],
    [99, "This is taking longer than expected."],
    [99, `${config.name}, please do not close this window.`],
  ];

  steps.forEach(([step, text], index) => {
    setTimer(() => {
      progressBar.style.width = `${step}%`;
      updateText.textContent = `${step}% complete.`;
      updateSubtext.textContent = text;
      if (index > 4) beep(index > 5 ? "danger" : "soft");
    }, 500 + index * (delayMs(config.delay) / 2.4));
  });

  setTimer(() => {
    const loopText = [
      "Finalizing security policy...",
      "Rechecking device integrity...",
      "Applying locked configuration...",
      "This is taking longer than expected.",
      `${config.name}, please keep this device on.`,
    ];
    let loopIndex = 0;
    function loopUpdate() {
      progressBar.style.width = `${96 + (loopIndex % 4)}%`;
      updateText.textContent = `${96 + (loopIndex % 4)}% complete.`;
      updateSubtext.textContent = loopText[loopIndex % loopText.length];
      beep(loopIndex % 2 === 0 ? "danger" : "soft");
      loopIndex += 1;
      setTimer(loopUpdate, 3200);
    }
    loopUpdate();
  }, delayMs(config.delay) + 5200);
}

function runScanner(config) {
  prankStage.innerHTML = `
    <section class="stage-center scanner-stage">
      <div class="scanner-window">
        <div class="scanner-titlebar">
          <strong>Browser Guard</strong>
          <span class="scanner-status" id="scanStatus">Running scan</span>
        </div>
        <div class="scanner-body">
          <p id="scanText">Scanning browser storage for ${escapeHtml(config.name)}...</p>
          <div class="progress-shell"><div class="progress-bar" id="scanBar"></div></div>
          <div class="scanner-list" id="scannerList"></div>
        </div>
      </div>
    </section>
  `;

  const scanBar = document.querySelector("#scanBar");
  const scanStatus = document.querySelector("#scanStatus");
  const scanText = document.querySelector("#scanText");
  const scannerList = document.querySelector("#scannerList");
  const rows = [
    ["Cookies and sessions", "Clean"],
    ["Extension permissions", "Review"],
    ["Notification access", "Enabled"],
    ["Suspicious link click", "Detected"],
    ["Threat level", "Critical"],
  ];

  rows.forEach(([label, value], index) => {
    setTimer(() => {
      const percent = Math.min(100, (index + 1) * 21);
      scanBar.style.width = `${percent}%`;
      scanStatus.textContent = percent >= 100 ? "Scan complete" : "Running scan";
      scanText.textContent = `Checking ${label.toLowerCase()}...`;
      scannerList.insertAdjacentHTML(
        "beforeend",
        `<div class="scan-row"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`,
      );
      trimChildren(scannerList, 14);
      beep(index >= 3 ? "danger" : "soft");
      if (index === rows.length - 1) {
        const loopRows = [
          ["Background process", "Watching"],
          ["Browser permission", "Escalated"],
          ["Local storage", "Locked"],
          ["Identity score", "Review"],
        ];
        let loopIndex = 0;
        function loopScan() {
          const row = loopRows[loopIndex % loopRows.length];
          scanBar.style.width = `${92 + (loopIndex % 8)}%`;
          scanStatus.textContent = "Monitoring";
          scanText.textContent = config.message;
          scannerList.insertAdjacentHTML(
            "beforeend",
            `<div class="scan-row"><span>${escapeHtml(row[0])}</span><strong>${escapeHtml(row[1])}</strong></div>`,
          );
          trimChildren(scannerList, 14);
          scannerList.scrollTop = scannerList.scrollHeight;
          beep(loopIndex % 2 === 0 ? "danger" : "soft");
          loopIndex += 1;
          setTimer(loopScan, 3300);
        }
        loopScan();
      }
    }, 520 + index * (delayMs(config.delay) / 2.6));
  });
}

function runTerminal(config) {
  const name = escapeHtml(config.name);
  prankStage.innerHTML = `
    <section class="terminal-stage">
      <div class="terminal" id="terminal"></div>
    </section>
  `;

  const terminal = document.querySelector("#terminal");
  const lines = [
    "starting diagnostic tunnel...",
    "handshake accepted from browser session",
    `profile label: ${name}`,
    "enumerating visible permissions...",
    "camera: blocked",
    "microphone: blocked",
    "cookies: readable by this page only",
    "risk model: elevated",
    "operator note: session remains under observation",
    "awaiting remote confirmation...",
  ];

  lines.forEach((line, index) => {
    setTimer(() => {
      terminal.insertAdjacentHTML("beforeend", `<p class="terminal-line">$ ${line}</p>`);
      trimChildren(terminal, 90);
      terminal.scrollTop = terminal.scrollHeight;
      beep(index > 7 ? "danger" : "soft");
      if (index === lines.length - 1) {
        const loopLines = [
          "refreshing session hooks...",
          "monitoring active tab focus...",
          "permission retry scheduled...",
          "lock policy heartbeat received...",
          escapeHtml(config.message),
        ];
        let loopIndex = 0;
        function loopTerminal() {
          const line = loopLines[loopIndex % loopLines.length];
          terminal.insertAdjacentHTML("beforeend", `<p class="terminal-line">$ ${line}</p>`);
          trimChildren(terminal, 90);
          terminal.scrollTop = terminal.scrollHeight;
          beep(loopIndex % 2 === 0 ? "danger" : "soft");
          loopIndex += 1;
          setTimer(loopTerminal, 2600);
        }
        loopTerminal();
      }
    }, 240 + index * (delayMs(config.delay) / 3.4));
  });
}

function getDeviceProfile() {
  const ua = navigator.userAgent || "";
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const os = /Windows/i.test(ua)
    ? "Windows"
    : /Android/i.test(ua)
      ? "Android"
      : /iPhone|iPad|iPod/i.test(ua)
        ? "iOS"
        : /Mac OS/i.test(ua)
          ? "macOS"
          : /Linux/i.test(ua)
            ? "Linux"
            : "Unknown OS";
  const browser = /Edg\//i.test(ua)
    ? "Edge"
    : /Chrome\//i.test(ua)
      ? "Chrome"
      : /Firefox\//i.test(ua)
        ? "Firefox"
        : /Safari\//i.test(ua)
          ? "Safari"
          : "Browser";

  return {
    type: isMobile ? "Mobile device" : "Desktop PC",
    frame: isMobile ? "mobile" : "desktop",
    os,
    browser,
  };
}

function runHacker(config) {
  const device = getDeviceProfile();
  const name = escapeHtml(config.name);
  const initial = escapeHtml(config.name.slice(0, 1) || "!");

  prankStage.innerHTML = `
    <section class="hacker-stage upgraded-hacker-stage">
      <div class="hack-grid-backdrop"></div>
      <div class="hacker-shell upgraded-hacker-shell">
        <header class="hack-command-bar">
          <div>
            <span class="hacker-kicker">Device Breach Response</span>
            <h2>Remote control handshake active</h2>
            <p id="hackSubtitle">${name}'s ${escapeHtml(device.type)} is being isolated.</p>
          </div>
          <div class="threat-stack">
            <span>Threat level</span>
            <strong id="hackerLive">Critical</strong>
          </div>
        </header>

        <div class="hack-layout">
          <section class="device-monitor">
            <div class="device-frame ${device.frame}" id="deviceFrame">
              <div class="device-screen" id="deviceScreen">
                <div class="screen-toolbar">
                  <span></span>
                  <strong id="deviceScreenTitle">LOCK SCREEN</strong>
                  <em id="screenClock">00:00</em>
                </div>
                <div class="screen-alert">
                  <span>${initial}</span>
                  <strong id="screenAlertTitle">REMOTE SESSION DETECTED</strong>
                  <small id="screenAlertText">Security policy cannot verify this connection.</small>
                </div>
                <div class="device-app-grid">
                  <span class="device-app" data-node="screen">Screen</span>
                  <span class="device-app" data-node="camera">Camera</span>
                  <span class="device-app" data-node="mic">Mic</span>
                  <span class="device-app" data-node="files">Files</span>
                  <span class="device-app" data-node="photos">Photos</span>
                  <span class="device-app" data-node="lock">Lock</span>
                </div>
                <div class="screen-sweep"></div>
              </div>
            </div>
            <div class="takeover-meter">
              <div>
                <span>Device takeover</span>
                <strong id="breachPercent">0%</strong>
              </div>
              <div class="progress-shell"><div class="progress-bar" id="breachBar"></div></div>
              <p id="breachStatus">Waiting for encrypted handshake...</p>
            </div>
          </section>

          <section class="hack-dashboard">
            <div class="hack-card identity-card">
              <span>Target profile</span>
              <strong>${name}</strong>
              <p>${escapeHtml(device.os)} / ${escapeHtml(device.browser)} fingerprint matched</p>
            </div>
            <div class="hack-card">
              <span>Lock timer</span>
              <strong id="breachCountdown">--</strong>
              <p id="timerCopy">Remote lock sequence is armed</p>
            </div>
            <div class="hack-card">
              <span>Risk score</span>
              <strong id="riskScore">12%</strong>
              <p>Unauthorized session confidence</p>
            </div>
            <div class="hack-card">
              <span>Permissions</span>
              <strong class="blocked" id="permissionState">Blocked</strong>
              <p>Camera, mic, and location are denied</p>
            </div>

            <div class="hack-card queue-card">
              <div class="breach-meter-head">
                <span>Data queue</span>
                <strong id="queueCount">0 items</strong>
              </div>
              <div class="packet-list" id="packetList"></div>
            </div>

            <div class="hack-card console-card">
              <div class="breach-meter-head">
                <span>Live command stream</span>
                <strong id="consoleStatus">Arming</strong>
              </div>
              <div class="hacker-log" id="breachLog" aria-live="polite"></div>
            </div>
          </section>
        </div>

        <div class="hack-lock-overlay" id="hackLockOverlay">
          <span>DEVICE LOCKED</span>
          <strong>Remote wipe sequence interrupted</strong>
          <p id="lockOverlayText">Final confirmation required.</p>
        </div>
      </div>
    </section>
  `;

  const breachBar = document.querySelector("#breachBar");
  const breachPercent = document.querySelector("#breachPercent");
  const breachStatus = document.querySelector("#breachStatus");
  const breachCountdown = document.querySelector("#breachCountdown");
  const breachLog = document.querySelector("#breachLog");
  const hackerLive = document.querySelector("#hackerLive");
  const riskScore = document.querySelector("#riskScore");
  const packetList = document.querySelector("#packetList");
  const queueCount = document.querySelector("#queueCount");
  const consoleStatus = document.querySelector("#consoleStatus");
  const permissionState = document.querySelector("#permissionState");
  const deviceFrame = document.querySelector("#deviceFrame");
  const screenAlertTitle = document.querySelector("#screenAlertTitle");
  const screenAlertText = document.querySelector("#screenAlertText");
  const screenClock = document.querySelector("#screenClock");
  const hackLockOverlay = document.querySelector("#hackLockOverlay");
  const lockOverlayText = document.querySelector("#lockOverlayText");
  const totalDelay = delayMs(config.delay) + 6200;
  let secondsLeft = Math.max(8, Math.ceil(totalDelay / 1000));
  let queueItems = 0;
  let clockSeconds = 0;

  function tickCountdown() {
    breachCountdown.textContent = `00:${String(secondsLeft).padStart(2, "0")}`;
    secondsLeft -= 1;
    if (secondsLeft >= 0) {
      setTimer(tickCountdown, 1000);
    }
  }

  function tickClock() {
    clockSeconds += 1;
    screenClock.textContent = `00:${String(clockSeconds).padStart(2, "0")}`;
    setTimer(tickClock, 1000);
  }

  function addPacket(label, state) {
    queueItems += 1;
    queueCount.textContent = `${queueItems} item${queueItems === 1 ? "" : "s"}`;
    packetList.insertAdjacentHTML(
      "afterbegin",
      `<p><span>${escapeHtml(label)}</span><strong>${escapeHtml(state)}</strong></p>`,
    );
    trimChildrenFromEnd(packetList, 8);
  }

  function addLog(line, danger = false) {
    breachLog.insertAdjacentHTML(
      "beforeend",
      `<p class="hacker-line ${danger ? "danger" : ""}">[${new Date().toLocaleTimeString()}] ${escapeHtml(line)}</p>`,
    );
    trimChildren(breachLog, 80);
    breachLog.scrollTop = breachLog.scrollHeight;
  }

  function activateNode(node, danger = false) {
    const tile = document.querySelector(`[data-node="${node}"]`);
    if (!tile) return;
    tile.classList.add(danger ? "danger" : "active");
  }

  const events = [
    {
      percent: 8,
      risk: 18,
      node: "screen",
      status: "Screen relay request accepted...",
      packet: ["Screen relay", "mirroring"],
      log: "Screen relay channel opened",
    },
    {
      percent: 19,
      risk: 31,
      node: "files",
      status: "Indexing local file names...",
      packet: ["Desktop / downloads", "indexing"],
      log: `Profile label resolved: ${config.name}`,
    },
    {
      percent: 32,
      risk: 46,
      node: "camera",
      danger: true,
      status: "Camera permission denied. Retrying through overlay...",
      packet: ["Camera", "blocked"],
      log: "Camera request blocked by browser sandbox",
    },
    {
      percent: 46,
      risk: 59,
      node: "mic",
      danger: true,
      status: "Microphone permission denied. Audio monitor simulated...",
      packet: ["Microphone", "blocked"],
      log: "Microphone request denied; fallback monitor armed",
    },
    {
      percent: 61,
      risk: 73,
      node: "photos",
      status: device.frame === "mobile" ? "Gallery labels detected..." : "Media folders detected...",
      packet: [device.frame === "mobile" ? "Gallery" : "Pictures", "queued"],
      log: "Media directory labels added to queue",
    },
    {
      percent: 77,
      risk: 86,
      node: "lock",
      danger: true,
      status: "Remote lock policy injected...",
      packet: ["Lock screen", "armed"],
      log: "Remote lock screen prepared",
    },
    {
      percent: 91,
      risk: 96,
      node: "lock",
      danger: true,
      status: "Final confirmation pending. Do not close this window.",
      packet: ["Session owner", "unknown"],
      log: "Operator confirmation requested",
    },
    {
      percent: 100,
      risk: 100,
      node: "lock",
      danger: true,
      status: "Device locked.",
      packet: ["Reveal", "queued"],
      log: "Lock overlay deployed",
      final: true,
    },
  ];

  tickCountdown();
  tickClock();
  getAudioContext();
  addLog("Handshake request received from secure-session relay");

  events.forEach((event, index) => {
    setTimer(() => {
      breachBar.style.width = `${event.percent}%`;
      breachPercent.textContent = `${event.percent}%`;
      riskScore.textContent = `${event.risk}%`;
      breachStatus.textContent = event.status;
      consoleStatus.textContent = event.percent > 75 ? "Critical" : "Running";
      hackerLive.textContent = event.percent > 90 ? "Locked" : "Critical";
      permissionState.textContent = event.percent > 45 ? "Denied" : "Blocked";
      screenAlertTitle.textContent = event.percent > 75 ? "REMOTE LOCK ARMED" : "REMOTE SESSION DETECTED";
      screenAlertText.textContent = event.status;
      deviceFrame.classList.toggle("panic", event.percent > 70);
      activateNode(event.node, event.danger);
      addPacket(event.packet[0], event.packet[1]);
      addLog(event.log, event.percent > 70);
      beep(event.percent > 70 ? "danger" : "soft");

      if (event.final) {
        hackLockOverlay.classList.add("show");
        lockOverlayText.textContent = `${config.name}, final control confirmation failed.`;
        scream();
        const loopLogs = [
          "Lock heartbeat still active",
          "Retrying remote confirmation",
          "Screen relay remains connected",
          "Local override blocked",
          config.message,
        ];
        let loopIndex = 0;
        function loopLock() {
          lockOverlayText.textContent = loopLogs[loopIndex % loopLogs.length];
          addLog(loopLogs[loopIndex % loopLogs.length], true);
          beep("danger");
          loopIndex += 1;
          setTimer(loopLock, 2800);
        }
        setTimer(loopLock, 1600);
      }
    }, 420 + index * (totalDelay / events.length));
  });
}

function runMeeting(config) {
  const name = escapeHtml(config.name);
  prankStage.innerHTML = `
    <section class="meeting-stage">
      <div class="meeting-shell">
        <div class="meeting-topbar">
          <div>
            <strong>Team Sync</strong>
            <span id="meetingStatus">Waiting room</span>
          </div>
          <span class="recording-pill" id="recordingPill">REC 00:00</span>
        </div>

        <div class="meeting-lobby" id="meetingLobby">
          <div class="lobby-camera">
            <span>${escapeHtml(config.name.slice(0, 1) || "Y")}</span>
          </div>
          <h2>Ready to join?</h2>
          <p>${name}, 4 people are already in this meeting.</p>
          <button class="big-action" id="joinMeetingBtn" type="button">Join now</button>
        </div>

        <div class="meeting-room hidden" id="meetingRoom">
          <div class="video-grid" id="videoGrid">
            <div class="video-tile self-tile is-live" data-person="You">
              <div class="avatar-ring you">${escapeHtml(config.name.slice(0, 1) || "Y")}</div>
              <span class="tile-name">${name}</span>
              <span class="mic-state">Muted</span>
            </div>
            <div class="video-tile" id="tileNadia" data-person="Nadia">
              <div class="avatar-ring">N</div>
              <span class="tile-name">Nadia</span>
              <span class="mic-state">Joining...</span>
            </div>
            <div class="video-tile" id="tileSami" data-person="Sami">
              <div class="avatar-ring">S</div>
              <span class="tile-name">Sami</span>
              <span class="mic-state">Joining...</span>
            </div>
            <div class="video-tile" id="tileRafi" data-person="Rafi">
              <div class="avatar-ring">R</div>
              <span class="tile-name">Rafi</span>
              <span class="mic-state">Joining...</span>
            </div>
            <div class="video-tile unknown-tile" id="tileUnknown" data-person="Unknown">
              <div class="avatar-ring">?</div>
              <span class="tile-name">Unknown</span>
              <span class="mic-state">Waiting...</span>
            </div>
          </div>

          <aside class="meeting-side">
            <div class="participant-list" id="participantList">
              <strong>Participants</strong>
              <span>${name} (you)</span>
            </div>
            <div class="meeting-chat" id="meetingChat">
              <strong>Chat</strong>
            </div>
          </aside>
        </div>

        <div class="meeting-controls">
          <button type="button">Mute</button>
          <button type="button">Camera</button>
          <button class="danger-control" type="button">Leave</button>
        </div>
      </div>
    </section>
  `;

  const lobby = document.querySelector("#meetingLobby");
  const room = document.querySelector("#meetingRoom");
  const joinButton = document.querySelector("#joinMeetingBtn");
  const meetingStatus = document.querySelector("#meetingStatus");
  const recordingPill = document.querySelector("#recordingPill");
  const participantList = document.querySelector("#participantList");
  const meetingChat = document.querySelector("#meetingChat");
  const pace = delayMs(config.delay) / 4.8;
  let recordingSeconds = 0;

  function addParticipant(label) {
    participantList.insertAdjacentHTML("beforeend", `<span>${escapeHtml(label)}</span>`);
    trimChildren(participantList, 12, true);
  }

  function addChat(person, text, scary = false) {
    meetingChat.insertAdjacentHTML(
      "beforeend",
      `<p class="${scary ? "scary" : ""}"><span>${escapeHtml(person)}</span>${escapeHtml(text)}</p>`,
    );
    trimChildren(meetingChat, 19, true);
    meetingChat.scrollTop = meetingChat.scrollHeight;
  }

  function activateTile(id, mode = "normal") {
    const tile = document.querySelector(id);
    tile.classList.add("is-live");
    tile.classList.toggle("is-unsettled", mode === "unsettled");
    tile.classList.toggle("is-danger", mode === "danger");
    tile.querySelector(".mic-state").textContent = mode === "normal" ? "Muted" : "Audio unstable";
  }

  function tickRecording() {
    recordingSeconds += 1;
    recordingPill.textContent = `REC 00:${String(recordingSeconds).padStart(2, "0")}`;
    setTimer(tickRecording, 1000);
  }

  function startMeeting() {
    if (joinButton.disabled) return;
    getAudioContext();
    joinButton.disabled = true;
    lobby.classList.add("hidden");
    room.classList.remove("hidden");
    meetingStatus.textContent = "Connected";
    tickRecording();
    beep("soft");

    const events = [
      () => {
        activateTile("#tileNadia");
        addParticipant("Nadia");
        addChat("Nadia", "Can everyone hear me?");
        meetingStatus.textContent = "Nadia joined";
      },
      () => {
        activateTile("#tileSami");
        addParticipant("Sami");
        addChat("Sami", "I thought this meeting was tomorrow.");
        meetingStatus.textContent = "Sami joined";
      },
      () => {
        activateTile("#tileRafi", "unsettled");
        addParticipant("Rafi");
        addChat("Rafi", "Why is the camera already recording?");
        meetingStatus.textContent = "Connection unstable";
        beep("danger");
      },
      () => {
        document.querySelector("#tileNadia").classList.add("is-unsettled");
        addChat("Nadia", `${config.name}, look behind you.`, true);
        meetingStatus.textContent = "Audio detected from another room";
        beep("danger");
      },
      () => {
        activateTile("#tileUnknown", "danger");
        addParticipant("Unknown caller");
        addChat("Unknown", "You joined too late.", true);
        meetingStatus.textContent = "Unknown participant joined";
        beep("danger");
      },
      () => {
        document.querySelectorAll(".video-tile").forEach((tile) => tile.classList.add("is-watching"));
        addChat("System", "All participants are watching.", true);
        meetingStatus.textContent = "Recording saved";
        beep("danger");
      },
      () => showJumpscare(config.message),
    ];

    events.forEach((event, index) => {
      setTimer(event, 700 + index * pace);
    });
  }

  joinButton.addEventListener("click", startMeeting);
  if (config.autoStart) scheduleAutoStart(joinButton, 1400);
}

function runCaptcha(config) {
  prankStage.innerHTML = `
    <section class="stage-center captcha-stage">
      <div class="stage-card captcha-card">
        <h2>Identity Check</h2>
        <p id="captchaText">${escapeHtml(config.name)}, complete this verification to continue.</p>
        <button class="captcha-box" id="captchaBox" type="button">
          <span class="fake-check" id="fakeCheck"></span>
          <span>I'm not suspicious</span>
        </button>
        <p class="captcha-note" id="captchaNote"></p>
        <button class="big-action" id="captchaSubmit" type="button">Continue</button>
      </div>
    </section>
  `;

  const fakeCheck = document.querySelector("#fakeCheck");
  const captchaText = document.querySelector("#captchaText");
  const captchaNote = document.querySelector("#captchaNote");
  let attempts = 0;

  function fail() {
    attempts += 1;
    fakeCheck.classList.toggle("checked", attempts % 2 === 1);
    captchaNote.textContent =
      attempts < 3 ? "Verification confidence too low. Try again." : "Verification still pending.";
    captchaText.textContent =
      attempts < 3 ? `${config.name}, please confirm more carefully.` : config.message;
    beep(attempts < 3 ? "soft" : "danger");
    if (attempts === 3) {
      const loopText = [
        "Additional confirmation required.",
        "Identity score unstable.",
        "Security challenge reset.",
        config.message,
      ];
      let loopIndex = 0;
      function loopCaptcha() {
        fakeCheck.classList.toggle("checked");
        captchaNote.textContent = loopText[loopIndex % loopText.length];
        beep("danger");
        loopIndex += 1;
        setTimer(loopCaptcha, 2600);
      }
      setTimer(loopCaptcha, 1400);
    }
  }

  document.querySelector("#captchaBox").addEventListener("click", fail);
  document.querySelector("#captchaSubmit").addEventListener("click", fail);
  if (config.autoStart) {
    setTimer(fail, 1200);
    setTimer(fail, 2800);
    setTimer(fail, 4400);
  }
}

function runNetwork(config) {
  prankStage.innerHTML = `
    <section class="stage-center focus-stage">
      <div class="stage-card">
        <h2>Internet Speed Test</h2>
        <p id="networkText">Testing download speed for ${escapeHtml(config.name)}...</p>
        <div class="progress-shell"><div class="progress-bar" id="networkBar"></div></div>
        <button class="big-action" id="networkStart" type="button">Start test</button>
      </div>
    </section>
  `;

  const networkStart = document.querySelector("#networkStart");
  const networkText = document.querySelector("#networkText");
  const networkBar = document.querySelector("#networkBar");
  const states = [
    [18, "Pinging nearest server..."],
    [39, "Testing download speed..."],
    [63, "Testing upload speed..."],
    [86, "Calculating connection risk score..."],
    [100, `${config.name}'s result: manual review required.`],
  ];

  function startNetwork() {
    if (networkStart.disabled) return;
    getAudioContext();
    networkStart.disabled = true;
    networkStart.textContent = "Testing...";
    states.forEach(([percent, text], index) => {
      setTimer(() => {
        networkBar.style.width = `${percent}%`;
        networkText.textContent = text;
        beep(index === states.length - 1 ? "danger" : "soft");
        if (index === states.length - 1) {
          const loopStates = [
            "Rechecking packet loss...",
            "Testing background route...",
            "Connection risk remains high.",
            config.message,
          ];
          let loopIndex = 0;
          function loopNetwork() {
            networkBar.style.width = `${92 + (loopIndex % 8)}%`;
            networkText.textContent = loopStates[loopIndex % loopStates.length];
            beep(loopIndex % 2 === 0 ? "danger" : "soft");
            loopIndex += 1;
            setTimer(loopNetwork, 3000);
          }
          loopNetwork();
        }
      }, 300 + index * (delayMs(config.delay) / 2.7));
    });
  }

  networkStart.addEventListener("click", startNetwork);
  if (config.autoStart) scheduleAutoStart(networkStart, 1100);
}

async function copyLink(button = copyBtn) {
  buildLink();
  shareLink.focus();
  shareLink.select();

  try {
    await navigator.clipboard.writeText(shareLink.value);
    button.dataset.originalLabel = button.textContent.trim();
    button.innerHTML = button === copyBtn ? '<svg><use href="#icon-copy"></use></svg>' : '<svg><use href="#icon-copy"></use></svg> Copied';
  } catch {
    document.execCommand("copy");
    button.dataset.originalLabel = button.textContent.trim();
    button.innerHTML = button === copyBtn ? '<svg><use href="#icon-copy"></use></svg>' : '<svg><use href="#icon-copy"></use></svg> Selected';
  }

  setTimer(() => {
    if (button === copyBtn) {
      button.innerHTML = '<svg><use href="#icon-copy"></use></svg>';
      return;
    }
    button.innerHTML = '<svg><use href="#icon-copy"></use></svg> Copy link';
  }, 1300);
}

renderCards();
selectPrank(selectedPrank);
buildLink();

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    renderCards();
  });
});

[nameInput, delayInput, messageInput].forEach((input) => {
  input.addEventListener("input", () => {
    buildLink();
    updatePreview();
  });
  input.addEventListener("change", () => {
    buildLink();
    updatePreview();
  });
});

copyBtn.addEventListener("click", () => copyLink(copyBtn));
copyTopBtn.addEventListener("click", () => copyLink(copyTopBtn));
runBtn.addEventListener("click", () => openRunner(configFromInputs()));
previewBtn.addEventListener("click", () => openRunner(configFromInputs()));
exitBtn.addEventListener("click", closeRunner);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !runnerView.classList.contains("hidden")) {
    closeRunner();
  }
});

const incoming = configFromUrl();
if (new URLSearchParams(window.location.search).has("p")) {
  selectedPrank = incoming.prank;
  nameInput.value = incoming.name;
  delayInput.value = incoming.delay;
  messageInput.value = incoming.message;
  selectPrank(incoming.prank);
  openRunner(incoming);
}
