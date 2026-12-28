// Captura, compresión de imagen (máx 1200px) y envío al backend de Apps Script
function compressImageToBase64(file, maxWidth = 1200, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl.split(",")[1]); // solo Base64
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function analyzeReceipt(file) {
  if (!MERCASANO_CONFIG.APPS_SCRIPT_URL || !file) {
    // Modo demo local si no hay URL de Apps Script configurada
    return new Promise((resolve) => setTimeout(() => resolve(DEMO_RESULT), 1600));
  }

  const base64Image = await compressImageToBase64(
    file,
    MERCASANO_CONFIG.MAX_IMAGE_WIDTH,
    MERCASANO_CONFIG.JPEG_QUALITY
  );

  const userProfile = JSON.parse(localStorage.getItem("merkasano_user") || "{}");

  const payload = {
    action: "scan_receipt",
    image_base64: base64Image,
    mime_type: "image/jpeg",
    user_email: userProfile.email || "piloto@merkasano.local",
    user_name: userProfile.name || "Invitado"
  };

  const resp = await fetch(MERCASANO_CONFIG.APPS_SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify(payload)
  });

  if (!resp.ok) throw new Error("Error conectando con el servidor MercaSano");
  const json = await resp.json();
  if (json.error) throw new Error(json.error);
  return json.data;
}
