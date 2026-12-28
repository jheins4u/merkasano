// Renderizado dinámico de resultados (API real o recibo de ejemplo)
const DEMO_RESULT = {
  tienda: "Supermercado Ejemplo",
  total_pagado: 84200,
  ahorro_potencial: 28400,
  porcentaje_ahorro: 22,
  indice_salud: 68,
  porcentaje_naturales: 72,
  riesgo_azucar_sodio: 44,
  eficiencia_presupuesto: 78,
  productos: [
    { nombre: "Huevos AA x30", precio: 18500, categoria: "verde", nota: "Proteína base de alta calidad" },
    { nombre: "Pechuga de pollo 1kg", precio: 16900, categoria: "verde", nota: "Natural sin aditivos" },
    { nombre: "Yogur griego comercial", precio: 12400, categoria: "amarillo", nota: "Moderado: revisa azúcar añadida" },
    { nombre: "Salchichas económicas", precio: 14900, categoria: "rojo", nota: "Ultraprocesado · Alto sodio" },
    { nombre: "Jugo de caja x6 + Galletas", precio: 21500, categoria: "rojo", nota: "Ultraprocesado · Azúcar alta" }
  ],
  alertas: [
    { producto: "Salchichas económicas", detalle: "Contienen nitritos, exceso de sodio y harinas de relleno. Su consumo frecuente se asocia con retención de líquidos e inflamación vascular." },
    { producto: "Jugos de caja y galletas", detalle: "Equivalen a más de 180 g de azúcar añadida en la semana. Generan picos de insulina seguidos de fatiga rápida." }
  ],
  swaps: [
    { original: "Jugos de caja + galletas ($21.500)", alternativa: "Avena en hojuelas + banano ($10.000)", ahorro: 11500, razon: "Mayor saciedad y casi 100% menos azúcar refinada." },
    { original: "Salchichas económicas ($14.900)", alternativa: "Lentejas o carne molida magra ($8.000)", ahorro: 6900, razon: "Proteína real sin nitritos ni conservantes." },
    { original: "Frutas y huevos en cadena", alternativa: "Plaza de mercado local", ahorro: 10000, razon: "Mejor frescura por debajo del precio promedio de cadena." }
  ]
};

function formatCOP(num) {
  return "$" + Number(num || 0).toLocaleString("es-CO");
}

function renderScanResults(data) {
  window.lastScanResult = data;

  document.getElementById("res-ahorro").innerHTML = `${formatCOP(data.ahorro_potencial)} <span>COP</span>`;
  document.getElementById("res-pct-ahorro").textContent = `-${data.porcentaje_ahorro || 18}% gasto`;
  document.getElementById("res-indice").textContent = `${data.indice_salud || 68} / 100`;

  const barNat = document.getElementById("bar-naturales");
  const barRiesgo = document.getElementById("bar-riesgo");
  const barPres = document.getElementById("bar-presupuesto");

  barNat.setAttribute("data-width", (data.porcentaje_naturales || 70) + "%");
  barRiesgo.setAttribute("data-width", (data.riesgo_azucar_sodio || 40) + "%");
  barPres.setAttribute("data-width", (data.eficiencia_presupuesto || 75) + "%");

  document.getElementById("val-naturales").textContent = (data.porcentaje_naturales || 70) + "%";
  document.getElementById("val-riesgo").textContent = (data.riesgo_azucar_sodio || 40) + "%";
  document.getElementById("val-presupuesto").textContent = (data.eficiencia_presupuesto || 75) + "%";

  // Resumen
  const sumPanel = document.getElementById("panel-summary");
  sumPanel.innerHTML = (data.productos || []).map(p => {
    const dotClass = p.categoria === "verde" ? "dot-green" : p.categoria === "amarillo" ? "dot-yellow" : "dot-red";
    const isDanger = p.categoria === "rojo";
    return `
      <div class="item-card ${isDanger ? "danger" : ""}">
        <div class="item-left">
          <span class="dot ${dotClass}"></span>
          <div>
            <p class="item-name">${p.nombre}</p>
            <p class="item-note ${isDanger ? "danger" : ""}">${p.nota || ""}</p>
          </div>
        </div>
        <span class="item-price">${formatCOP(p.precio)}</span>
      </div>`;
  }).join("");

  // Alertas
  const alerts = data.alertas || [];
  document.getElementById("tab-alerts").textContent = `Alertas (${alerts.length})`;
  const alertPanel = document.getElementById("panel-alerts");
  alertPanel.innerHTML = alerts.map(a => `
    <div class="detail-card danger">
      <h3 class="detail-title" style="color: var(--terracota);">${a.producto}</h3>
      <p class="detail-body">${a.detalle}</p>
    </div>`).join("") +
    `<p class="disclaimer">Orientación educativa basada en etiquetado nutricional. No reemplaza consulta médica ni nutricional profesional.</p>`;

  // Swaps
  const swapsPanel = document.getElementById("panel-swaps");
  swapsPanel.innerHTML = (data.swaps || []).map(s => `
    <div class="detail-card">
      <span class="saving-tag">Ahorras ${formatCOP(s.ahorro)}</span>
      <p class="strikethrough">${s.original}</p>
      <p class="detail-title">${s.alternativa}</p>
      <p class="detail-body">${s.razon || ""}</p>
    </div>`).join("");

  // Animar barras
  document.querySelectorAll(".bar-fill").forEach(el => {
    el.style.width = "0%";
    setTimeout(() => { el.style.width = el.getAttribute("data-width"); }, 80);
  });
}
