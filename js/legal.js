// Control de Términos y Condiciones, Habeas Data (Ley 1581 de 2012) y Cookies
const LEGAL_STORAGE_KEY = "merkasano_legal_accepted_v1";

function initLegalConsent() {
  const accepted = localStorage.getItem(LEGAL_STORAGE_KEY);
  const modal = document.getElementById("legal-modal");
  if (!accepted && modal) {
    modal.classList.remove("hidden");
  }
}

function toggleLegalAcceptBtn() {
  const chk = document.getElementById("legal-checkbox");
  const btn = document.getElementById("btn-legal-accept");
  if (chk && btn) {
    btn.disabled = !chk.checked;
  }
}

function acceptLegalTerms() {
  const chk = document.getElementById("legal-checkbox");
  if (!chk || !chk.checked) return;
  localStorage.setItem(LEGAL_STORAGE_KEY, JSON.stringify({
    accepted: true,
    habeas_data: true,
    cookies: true,
    date: new Date().toISOString()
  }));
  document.getElementById("legal-modal").classList.add("hidden");
}

function hasAcceptedLegal() {
  return Boolean(localStorage.getItem(LEGAL_STORAGE_KEY));
}

document.addEventListener("DOMContentLoaded", initLegalConsent);
