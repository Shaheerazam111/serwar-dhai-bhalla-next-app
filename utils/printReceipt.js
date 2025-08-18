export const printReceipt = (
  items,
  totalAmount,
  footerLabel,
  showQR = false,
  createdAt = new Date(),
  invoiceNumber = null
) => {
  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    alert("Please allow popups for printing");
    return false;
  }

  const styleTag = `
    <style>
      @page { size: auto; margin: 0; }
      body {
        font-family: monospace;
        font-size: 12px;
        margin: 0;
        padding: 20px;
        width: 70mm;
      }
      .receipt { width: 100%; margin: 0 auto; }
      .line { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 3px 0; }
      .vertical { display: flex; flex-direction: column; gap: 4px; }
      .center { text-align: center; font-weight: bold; margin: 3px 0; }
      .large { font-size: 32px; }
      .extra-large { font-size: 48px; }
      .adjust { margin-top: -16px; }
      .adjust-sm { margin-top: -6px; }
      hr { border: none; border-top: 1px dashed #000; margin: 8px 0; }
      .barcode { text-align: center; margin-top: 10px; }
      .bold { font-weight: bold; font-size: 14px; }
      .receipt img { max-width: 100%; height: auto; }
      .print-btn {
        display: block;
        margin: 20px auto;
        padding: 10px 20px;
        background: #007bff;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
      }
      @media print {
        .print-btn { display: none; }
      }
      .invoice-number { 
        font-weight: bold; 
        margin-bottom: 5px;
        text-align: center;
      }
    </style>
  `;

  const printContents = `
    <div class="receipt">
      <div class="center extra-large">SR</div>
      <div class="center large adjust">Foods</div>
      <div class="center adjust-sm">Sarwar Dahi Bhaly</div>
      <hr />
      ${invoiceNumber ? `<div class="invoice-number">Invoice #: ${invoiceNumber}</div>` : ''}
      <div class="line"><strong>Date:</strong> ${new Date(
        createdAt
      ).toLocaleString()}</div>
      <hr />
      ${items
        .map(
          (item) => `
        <div class="line bold">
          <div class="vertical">
            <div>${item.name} x${item.quantity}</div>
            <div>${
              item.flavour || item.flavor
                ? `(${item.flavour || item.flavor})`
                : ""
            }</div>
          </div>
          <div class="vertical center">
            <div>${item.priceType}</div>
            <div>( Rs ${item.price.toFixed(2)} )</div>
          </div>
        </div>`
        )
        .join("")}
      <hr />
      <div class="line bold">
        <strong>Total:</strong>
        <strong>Rs ${totalAmount.toFixed(2)}</strong>
      </div>
      <hr />
      <div class="center">*** ${footerLabel} ***</div>
      ${
        showQR
          ? `
        <div class="barcode">
          <img src="https://api.qrserver.com/v1/create-qr-code/?data=https://maps.app.goo.gl/fiad7ZsdMgehnzR79&size=100x100" 
               alt="Location QR" style="width: 100px;" />
          <div class="center">Scan for Location</div>
        </div>`
          : ""
      }
      <button class="print-btn" onclick="window.print()">Print Receipt</button>
    </div>
  `;

  printWindow.document.write(`
    <html>
      <head>
        <title>${footerLabel}</title>
        ${styleTag}
      </head>
      <body>
        ${printContents}
        <script>
          // Attempt auto-print after a short delay
          setTimeout(() => {
            try {
              window.print();
              setTimeout(() => window.close(), 1000);
            } catch(e) {
              // If auto-print fails, the print button remains available
            }
          }, 300);
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
  return true;
};
