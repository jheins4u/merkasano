/**
 * MercaSano Backend — Google Apps Script (Gemini + Google Sheets)
 * 1. Pega este código en Extensiones > Apps Script dentro de tu hoja MercaSano_DB.
 * 2. En Configuración del proyecto > Propiedades de la secuencia de comandos,
 *    agrega la propiedad: GEMINI_API_KEY con tu llave de Google AI Studio.
 * 3. Implementa como "Aplicación web" (Ejecutar como: Yo / Quién tiene acceso: Cualquier usuario).
 * 4. Pega la URL resultante en js/config.js -> APPS_SCRIPT_URL.
 */

const GEMINI_MODEL = "gemini-2.5-flash";

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.action === "scan_receipt") {
      const data = processReceiptWithGemini(body.image_base64, body.mime_type || "image/jpeg");
      saveScanToSheets(body.user_email || "piloto@merkasano.local", data);
      return jsonResponse({ ok: true, data: data });
    }
    if (body.action === "chat_advisor") {
      const reply = chatWithGemini(body.question, body.context, body.last_scan);
      return jsonResponse({ ok: true, reply: reply });
    }
    return jsonResponse({ error: "Acción no reconocida" });
  } catch (err) {
    return jsonResponse({ error: err.message });
  }
}

function processReceiptWithGemini(base64Image, mimeType) {
  const apiKey = PropertiesService.getScriptProperties().getProperty("GEMINI_API_KEY");
  if (!apiKey) throw new Error("Falta GEMINI_API_KEY en Script Properties");

  const prompt = `Eres MercaSano, un auditor nutricional y de ahorro para supermercados en Colombia (D1, Ara, Éxito, Olímpica, Ísimo, plazas).
Analiza la imagen de esta tirilla o lista de mercado y devuelve ÚNICAMENTE un objeto JSON válido (sin markdown, sin comillas invertidas) con esta estructura exacta:
{
  "tienda": "Nombre estimado",
  "total_pagado": 0,
  "ahorro_potencial": 0,
  "porcentaje_ahorro": 0,
  "indice_salud": 0,
  "porcentaje_naturales": 0,
  "riesgo_azucar_sodio": 0,
  "eficiencia_presupuesto": 0,
  "productos": [
    {"nombre": "", "precio": 0, "categoria": "verde|amarillo|rojo", "nota": ""}
  ],
  "alertas": [
    {"producto": "", "detalle": ""}
  ],
  "swaps": [
    {"original": "", "alternativa": "", "ahorro": 0, "razon": ""}
  ]
}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
  const payload = {
    contents: [{
      parts: [
        { text: prompt },
        { inline_data: { mime_type: mimeType, data: base64Image } }
      ]
    }],
    generationConfig: { responseMimeType: "application/json" }
  };

  const res = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  const json = JSON.parse(res.getContentText());
  const text = json.candidates[0].content.parts[0].text;
  return JSON.parse(text);
}

function chatWithGemini(question, context, lastScan) {
  const apiKey = PropertiesService.getScriptProperties().getProperty("GEMINI_API_KEY");
  if (!apiKey) throw new Error("Falta GEMINI_API_KEY");

  const prompt = `Eres el Asesor IA de MercaSano en Colombia. Responde de forma clara, breve (máximo 3 frases) y sin tecnicismos médicos.
Contexto de pantalla: ${context || "general"}.
Último recibo escaneado: ${lastScan ? JSON.stringify(lastScan) : "ninguno"}.
Pregunta del usuario: ${question}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
  const res = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    muteHttpExceptions: true
  });

  const json = JSON.parse(res.getContentText());
  return json.candidates[0].content.parts[0].text;
}

function saveScanToSheets(userEmail, data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const id = "MS-" + new Date().getTime();
  const fecha = new Date().toISOString();

  const shEscaneos = ss.getSheetByName("Escaneos");
  if (shEscaneos) {
    shEscaneos.appendRow([
      id, fecha, userEmail, data.tienda || "",
      data.total_pagado || 0, data.ahorro_potencial || 0,
      data.indice_salud || 0, data.porcentaje_naturales || 0,
      data.riesgo_azucar_sodio || 0
    ]);
  }

  const shProductos = ss.getSheetByName("Productos");
  if (shProductos && Array.isArray(data.productos)) {
    data.productos.forEach(p => {
      shProductos.appendRow([
        id, fecha, data.tienda || "", p.nombre || "",
        p.precio || 0, p.categoria || "", p.nota || "", ""
      ]);
    });
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
