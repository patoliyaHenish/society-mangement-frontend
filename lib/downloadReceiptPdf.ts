export interface ReceiptRow {
  label: string;
  value: string;
}

export function downloadReceiptPdf(options: {
  filename: string;
  title: string;
  subtitle?: string;
  rows: ReceiptRow[];
}) {
  const { filename, title, subtitle, rows } = options;

  // Render receipt at 2x resolution onto canvas so Unicode (₹, Hindi, Gujarati) renders cleanly
  const width = 1240;
  const paddingX = 96;
  const startY = 110;
  const rowHeight = 68;
  const headerHeight = subtitle ? 160 : 120;
  const tableHeight = rows.length * rowHeight;
  const footerHeight = 90;
  const height = Math.max(820, startY + headerHeight + tableHeight + footerHeight);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // White background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // Top accent bar
  ctx.fillStyle = "#059669";
  ctx.fillRect(0, 0, width, 16);

  // Title
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 40px system-ui, -apple-system, sans-serif";
  ctx.fillText(title, paddingX, startY + 20);

  // Subtitle
  if (subtitle) {
    ctx.fillStyle = "#475569";
    ctx.font = "22px system-ui, -apple-system, sans-serif";
    ctx.fillText(subtitle, paddingX, startY + 66, width - paddingX * 2);
  }

  // Divider
  let y = startY + headerHeight - 36;
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(paddingX, y);
  ctx.lineTo(width - paddingX, y);
  ctx.stroke();

  y += 24;
  const tableX = paddingX;
  const tableW = width - paddingX * 2;
  const labelW = Math.round(tableW * 0.42);

  // Rows
  rows.forEach((row, idx) => {
    const isLast = idx === rows.length - 1;
    // Label cell background
    ctx.fillStyle = isLast ? "#ecfdf5" : "#f8fafc";
    ctx.fillRect(tableX, y, labelW, rowHeight);

    // Value cell background
    ctx.fillStyle = isLast ? "#ecfdf5" : "#ffffff";
    ctx.fillRect(tableX + labelW, y, tableW - labelW, rowHeight);

    // Cell borders
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tableX, y, labelW, rowHeight);
    ctx.strokeRect(tableX + labelW, y, tableW - labelW, rowHeight);

    // Label text
    ctx.fillStyle = isLast ? "#065f46" : "#475569";
    ctx.font = isLast
      ? "bold 24px system-ui, -apple-system, sans-serif"
      : "600 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(row.label, tableX + 24, y + 43, labelW - 40);

    // Value text
    ctx.fillStyle = isLast ? "#047857" : "#0f172a";
    ctx.font = "bold 24px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      row.value || "—",
      tableX + labelW + 24,
      y + 43,
      tableW - labelW - 40
    );

    y += rowHeight;
  });

  // Footer
  ctx.fillStyle = "#94a3b8";
  ctx.font = "18px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `Generated on ${new Date().toLocaleDateString("en-IN")}`,
    paddingX,
    y + 52
  );

  // Convert canvas to JPEG bytes
  const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
  const base64 = dataUrl.split(",")[1];
  const binaryStr = atob(base64);
  const imgBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    imgBytes[i] = binaryStr.charCodeAt(i);
  }

  // Fit inside A4 points (595.28 x 841.89)
  const pageW = 595.28;
  const pageH = Math.min(841.89, Math.max(400, (height / width) * pageW));
  const drawW = pageW;
  const drawH = (height / width) * pageW;
  const offsetY = pageH - drawH;

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;

  const pushStr = (s: string) => {
    const b = encoder.encode(s);
    chunks.push(b);
    byteLength += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    byteLength += b.length;
  };

  pushStr("%PDF-1.4\n");

  // 1: Catalog
  offsets.push(byteLength);
  pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  // 2: Pages
  offsets.push(byteLength);
  pushStr("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

  // 3: Page
  offsets.push(byteLength);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // 4: Image XObject
  offsets.push(byteLength);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
  );
  pushBytes(imgBytes);
  pushStr("\nendstream\nendobj\n");

  // 5: Content stream
  const contentStream = `q\n${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} 0 ${offsetY.toFixed(2)} cm\n/Im0 Do\nQ\n`;
  offsets.push(byteLength);
  pushStr(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  // XRef table
  const xrefOffset = byteLength;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr("0000000000 65535 f \n");
  for (let i = 1; i < offsets.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  const blob = new Blob(chunks as BlobPart[], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
