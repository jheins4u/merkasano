// Lógica principal de navegación, slider, perfil y escaneo
window.currentView = "scan";
window.freeScansLeft = parseInt(localStorage.getItem("merkasano_scans_left") || String(MERCASANO_CONFIG.MAX_FREE_SCANS), 10);

let slideIdx = 0;
function goSlide(idx) {
  slideIdx = idx;
  const track = document.getElementById("slider-track");
  if (track) track.style.transform = `translateX(-${idx * 100}%)`;
  document.querySelectorAll(".s-dot").forEach((d, i) => d.classList.toggle("active", i === idx));
}
setInterval(() => goSlide((slideIdx + 1) % 3), 4500);

function navigate(section) {
  window.currentView = section;
  ["view-scan", "view-loading", "view-results", "view-progress", "view-plans", "view-tips"].forEach(v => {
    document.getElementById(v).classList.add("hidden");
  });
  document.getElementById("view-" + section).classList.remove("hidden");

  ["scan", "progress", "plans", "tips"].forEach(n => {
    const btn = document.getElementById("nav-" + n);
    if (btn) btn.classList.toggle("active", n === section);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateQuotaUI() {
  const pill = document.getElementById("quota-pill");
  const lockBanner = document.getElementById("lock-banner");
  const btnCam = document.getElementById("btn-camera");
  const btnDemo = document.getElementById("btn-demo");

  const left = window.freeScansLeft;
  pill.textContent = left > 0 ? `${left} gratis` : "0 gratis";
  pill.classList.toggle("empty", left === 0);

  const locked = left <= 0;
  lockBanner.classList.toggle("hidden", !locked);
  btnCam.disabled = locked;
  btnDemo.disabled = locked;
}

function resetDemoQuota() {
  window.freeScansLeft = MERCASANO_CONFIG.MAX_FREE_SCANS;
  localStorage.setItem("merkasano_scans_left", String(window.freeScansLeft));
  updateQuotaUI();
  navigate("scan");
}

function triggerScanInput() {
  if (window.freeScansLeft <= 0) return navigate("plans");
  document.getElementById("receipt-input").click();
}

document.addEventListener("DOMContentLoaded", () => {
  const savedUser = JSON.parse(localStorage.getItem("merkasano_user") || "null");
  if (savedUser && savedUser.name) applyUserGreeting(savedUser.name);

  document.getElementById("receipt-input").addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) {
      startAnalysisFlow(e.target.files[0]);
    }
  });

  updateQuotaUI();
});

async function startAnalysisFlow(file = null) {
  if (window.freeScansLeft <= 0) {
    updateQuotaUI();
    return;
  }

  document.getElementById("view-scan").classList.add("hidden");
  document.getElementById("view-results").classList.add("hidden");
  document.getElementById("view-loading").classList.remove("hidden");

  const bar = document.getElementById("loading-bar");
  const status = document.getElementById("loading-status");
  bar.style.width = "25%";
  status.textContent = file ? "Comprimiendo y enviando tirilla..." : "Leyendo recibo de ejemplo...";

  setTimeout(() => { bar.style.width = "60%"; status.textContent = "Analizando ingredientes y precios..."; }, 500);

  try {
    const resultData = await analyzeReceipt(file);
    window.freeScansLeft = Math.max(0, window.freeScansLeft - 1);
    localStorage.setItem("merkasano_scans_left", String(window.freeScansLeft));
    updateQuotaUI();

    bar.style.width = "100%";
    status.textContent = "Listo.";
    setTimeout(() => {
      document.getElementById("view-loading").classList.add("hidden");
      document.getElementById("view-results").classList.remove("hidden");
      window.currentView = "results";
      renderScanResults(resultData);
    }, 250);
  } catch (err) {
    alert("No pudimos analizar la foto: " + err.message);
    navigate("scan");
  }
}

function switchTab(tabName) {
  ["summary", "alerts", "swaps"].forEach(t => {
    document.getElementById("tab-" + t).classList.toggle("active", t === tabName);
    document.getElementById("panel-" + t).classList.toggle("hidden", t !== tabName);
  });
}

function resetToScan() {
  document.getElementById("receipt-input").value = "";
  document.getElementById("loading-bar").style.width = "12%";
  switchTab("summary");
  navigate("scan");
}

// Perfil / Login
function openLoginModal() { document.getElementById("login-modal").classList.remove("hidden"); }
function closeLoginModal() { document.getElementById("login-modal").classList.add("hidden"); }
function selectGoal(btn) {
  document.querySelectorAll(".goal-pill").forEach(p => p.classList.remove("selected"));
  btn.classList.add("selected");
}
function applyUserGreeting(fullName) {
  const first = fullName.split(" ")[0];
  document.getElementById("user-label").textContent = first;
  document.getElementById("user-avatar").textContent = first.charAt(0).toUpperCase();
  document.getElementById("hero-greeting").innerHTML = `Hola, ${first}.<br>Merca mejor.`;
}
function saveDemoUser() {
  const name = document.getElementById("input-name").value.trim() || "Camila";
  const email = document.getElementById("input-email").value.trim() || "piloto@merkasano.local";
  const goalBtn = document.querySelector(".goal-pill.selected");
  const goal = goalBtn ? goalBtn.textContent : "Ambos";
  localStorage.setItem("merkasano_user", JSON.stringify({ name, email, goal }));
  applyUserGreeting(name);
  closeLoginModal();
}
