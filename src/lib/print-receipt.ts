/**
 * Prints an HTML element cleanly using a hidden iframe, avoiding modal clipping,
 * sidebar/header bleed, and popup-blocker issues on 80mm thermal and A4 printers.
 */
export function printReceiptElement(element: HTMLElement | null, title = "Receipt"): void {
  if (!element || typeof window === "undefined") return;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    window.print();
    return;
  }

  // Collect stylesheets from parent document so Tailwind classes work in the iframe
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((node) => node.outerHTML)
    .join("\n");

  doc.open();
  doc.write(`<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${title}</title>
    ${styles}
    <style>
      @page {
        margin: 4mm;
      }
      html, body {
        margin: 0;
        padding: 0;
        background: #ffffff !important;
        color: #111827 !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .print-wrapper {
        width: 100%;
        max-width: 80mm;
        margin: 0 auto;
        padding: 4px;
      }
    </style>
  </head>
  <body>
    <div class="print-wrapper">
      ${element.innerHTML}
    </div>
  </body>
</html>`);
  doc.close();

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1000);
    }
  };

  // Wait briefly for styles to apply before printing
  setTimeout(triggerPrint, 250);
}
