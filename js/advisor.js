// Agente Asesor IA contextual flotante
const AI_CONTEXTS = {
  scan: {
    label: "Contexto: Escaneo de mercado",
    greeting: "Hola, soy tu Asesor MercaSano. Sube tu tirilla o prueba el recibo de ejemplo y te digo dónde estás gastando de más.",
    replies: ["¿Qué tiendas leen?", "¿Cómo ahorro más?", "¿Cuántos escaneos tengo?"]
  },
  results: {
    label: "Contexto: Resultados de tu recibo",
    greeting: "Analicé tu compra. ¿Tienes dudas sobre algún producto, alerta de salud o sustituto sugerido?",
    replies: ["¿Por qué me marcaste en rojo?", "Sugiere desayunos sanos"]
  },
  plans: {
    label: "Contexto: Planes MercaSano",
    greeting: "En esta beta oficial tienes el plan Gratis activo (3 escaneos). Los planes Básico y Completo estarán disponibles próximamente.",
    replies: ["¿Qué traerá el Básico?", "¿Qué traerá el Completo?"]
  },
  progress: {
    label: "Contexto: Tu evolución mensual",
    greeting: "Aquí verás el consolidado de tus mercados auditados y cuánto has reducido los ultraprocesados.",
    replies: ["¿Cómo subo mi puntaje?"]
  },
  tips: {
    label: "Contexto: Tips prácticos",
    greeting: "¿Buscas un tip específico para ahorrar en proteína, verduras o loncheras?",
    replies: ["Ahorrar en proteína", "Evitar gastos hormiga"]
  }
};

function openAiChat() {
  const ctx = AI_CONTEXTS[window.currentView] || AI_CONTEXTS.scan;
  document.getElementById("ai-context-label").textContent = ctx.label;
  document.getElementById("chat-box").innerHTML = `<div class="msg msg-bot">${ctx.greeting}</div>`;
  document.getElementById("quick-replies").innerHTML = ctx.replies
    .map(r => `<button class="qr-btn" onclick="sendQuickReply('${r}')">${r}</button>`)
    .join("");
  document.getElementById("ai-modal").classList.remove("hidden");
}

function closeAiChat() {
  document.getElementById("ai-modal").classList.add("hidden");
}

function sendQuickReply(text) {
  document.getElementById("chat-input").value = text;
  sendChatMsg();
}

async function sendChatMsg() {
  const input = document.getElementById("chat-input");
  const text = input.value.trim();
  if (!text) return;

  const box = document.getElementById("chat-box");
  box.innerHTML += `<div class="msg msg-user">${text}</div>`;
  input.value = "";
  box.scrollTop = box.scrollHeight;

  if (MERCASANO_CONFIG.APPS_SCRIPT_URL) {
    try {
      const resp = await fetch(MERCASANO_CONFIG.APPS_SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "chat_advisor",
          question: text,
          context: window.currentView,
          last_scan: window.lastScanResult || null
        })
      });
      const json = await resp.json();
      if (json && json.reply) {
        box.innerHTML += `<div class="msg msg-bot">${json.reply}</div>`;
        box.scrollTop = box.scrollHeight;
        return;
      }
    } catch (e) {
      // Si falla la red, usa respuesta local
    }
  }

  setTimeout(() => {
    box.innerHTML += `<div class="msg msg-bot">${getSmartLocalReply(text.toLowerCase())}</div>`;
    box.scrollTop = box.scrollHeight;
  }, 320);
}

function getSmartLocalReply(q) {
  if (q.includes("tiendas") || q.includes("leen")) return "Puedes subir tirillas de D1, Ara, Éxito, Olímpica, Ísimo o incluso fotos de tu lista escrita a mano.";
  if (q.includes("rojo") || q.includes("salchicha")) return "Los productos en rojo suelen tener exceso de sodio, nitritos o azúcar añadida. Reemplazarlos por proteína real te ahorra dinero y mejora tu salud.";
  if (q.includes("desayuno")) return "Avena en hojuelas con banano y huevos revueltos da más saciedad que jugos de caja y galletas, y cuesta cerca de $11.500 menos por semana.";
  if (q.includes("escaneo")) return `En el plan Gratis beta te quedan ${window.freeScansLeft} escaneos disponibles.`;
  if (q.includes("básico")) return "Próximamente: escaneos ilimitados, alertas de ultraprocesados e historial de ahorro por 3 meses ($9.900 COP/mes).";
  if (q.includes("completo")) return "Próximamente: todo lo de Básico más Asesor IA 24/7, perfil familiar (niños, diabetes, HTA) y recetas semanales ($19.900 COP/mes).";
  if (q.includes("proteína")) return "Los huevos AA, las lentejas y los frijoles suelen aportar hasta 3 veces más proteína por peso invertido que los embutidos.";
  if (q.includes("hormiga")) return "Haz la lista antes de salir y nunca merques con hambre. Los snacks y bebidas azucaradas representan en promedio el 18% del sobrecosto de una tirilla.";
  return "Buen punto. Cuando conectes tu URL de Google Apps Script en js/config.js, responderé con Gemini usando tus facturas reales.";
}
