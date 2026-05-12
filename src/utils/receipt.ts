import type { BankDetails } from "@/services/payment";
import type { Order } from "@/services/orders";
import { PaymentMethod } from "@/services/payment";
import { generateReceiptNumber } from "@/utils/formatting";

const RECEIPT_PAPER_SIZES: Record<
  string,
  { width: string; fontSize: string; logoSize: string }
> = {
  "58mm": { width: "58mm", fontSize: "11px", logoSize: "50px" },
  "80mm": { width: "80mm", fontSize: "13px", logoSize: "60px" },
  A4: { width: "210mm", fontSize: "14px", logoSize: "80px" },
  Letter: { width: "8.5in", fontSize: "14px", logoSize: "80px" },
};

interface ReceiptDiscount {
  amount: number;
  label: string;
}

interface ReceiptCashPayment {
  amountTendered: number;
  changeDue: number;
}

interface ReceiptBusinessSettings {
  businessName: string;
  businessAddress?: string;
  businessLogo?: string | null;
  receiptFooter?: string;
  receiptPaperSize?: string;
}

interface ReceiptRenderOptions extends ReceiptBusinessSettings {
  order: Order;
  paymentMethodName: string;
  formatCurrency: (value: number) => string;
  bankDetails?: BankDetails;
  printedAt?: string;
  discount?: ReceiptDiscount;
  cashPayment?: ReceiptCashPayment;
}

function getPageType(paperSize: string, width: string): string {
  if (paperSize === "A4") return "A4";
  if (paperSize === "Letter") return "letter";
  return `${width} auto`;
}

function buildCustomerSection(order: Order, smallInfoFontSize: string): string {
  if (!order.customerName) return "";

  const extraLines: string[] = [];
  if (order.customerNumber) {
    extraLines.push(
      `<div style="font-size: ${smallInfoFontSize}; color: #333;">Customer #: ${order.customerNumber}</div>`,
    );
  }
  if (order.customerEmail) {
    extraLines.push(
      `<div style="font-size: ${smallInfoFontSize}; color: #333;">${order.customerEmail}</div>`,
    );
  }
  if (order.customerPhone) {
    extraLines.push(
      `<div style="font-size: ${smallInfoFontSize}; color: #333;">${order.customerPhone}</div>`,
    );
  }
  if (order.customerTin) {
    extraLines.push(
      `<div style="font-size: ${smallInfoFontSize}; color: #333;">TIN: ${order.customerTin}</div>`,
    );
  }

  return `
    <div class="customer" style="margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px dashed #000;">
      <div style="font-weight: bold; margin-bottom: 4px;">Customer:</div>
      <div>${order.customerName}</div>
      ${extraLines.join("")}
    </div>
  `;
}

function buildMarketerSection(order: Order, smallInfoFontSize: string): string {
  if (!order.marketerId && !order.marketerName) {
    return "";
  }

  const reference = order.marketerId
    ? ` (#${order.marketerId.slice(0, 8).toUpperCase()})`
    : "";

  return `<div style="font-size: ${smallInfoFontSize}; color: #333;">Assigned Marketer: ${order.marketerName || "Unknown marketer"}${reference}</div>`;
}

function buildBankTransferSection(
  order: Order,
  bankDetails?: BankDetails,
): string {
  if (order.paymentMethod !== PaymentMethod.BANK_TRANSFER || !bankDetails) {
    return "";
  }

  const detailLines: string[] = [];
  if (bankDetails.accountName)
    detailLines.push(`<div>Account Name: ${bankDetails.accountName}</div>`);
  if (bankDetails.accountNumber)
    detailLines.push(`<div>Account Number: ${bankDetails.accountNumber}</div>`);
  if (bankDetails.bankName)
    detailLines.push(`<div>Bank: ${bankDetails.bankName}</div>`);
  if (bankDetails.swiftCode)
    detailLines.push(`<div>SWIFT: ${bankDetails.swiftCode}</div>`);
  if (bankDetails.routingNumber)
    detailLines.push(`<div>Routing: ${bankDetails.routingNumber}</div>`);
  if (bankDetails.additionalInfo)
    detailLines.push(`<div>${bankDetails.additionalInfo}</div>`);

  return `
    <div class="bank-transfer" style="margin-top: 10px; padding: 8px; background: #f5f5f5; border: 1px solid #ddd;">
      <div style="font-weight: bold; margin-bottom: 4px;">Bank Transfer Details:</div>
      ${detailLines.join("")}
    </div>
  `;
}

function buildItemsHtml(
  order: Order,
  formatCurrency: (value: number) => string,
): string {
  return order.items
    .map((item) => {
      const soldType = item.quantityTypeSnapshot === "BOX" ? "boxes" : "units";
      return `
        <tr>
          <td>${item.productName}</td>
          <td style="text-align:center;">${item.quantity} ${soldType}</td>
          <td style="text-align:right;">${formatCurrency(item.unitPrice)}</td>
          <td style="text-align:right;">${formatCurrency(item.totalPrice)}</td>
        </tr>`;
    })
    .join("");
}

function buildReceiptHtml(params: {
  receiptNumber: string;
  pageType: string;
  isLargePaper: boolean;
  config: { width: string; fontSize: string; logoSize: string };
  headerFontSize: string;
  addressFontSize: string;
  receiptNumberFontSize: string;
  metaFontSize: string;
  subtotalFontSize: string;
  totalFontSize: string;
  footerFontSize: string;
  businessLogo?: string | null;
  businessName: string;
  businessAddress?: string;
  orderId: string;
  printedAt: string;
  paymentMethodName: string;
  salespersonSection: string;
  marketerSection: string;
  customerSection: string;
  itemsHtml: string;
  subtotal: number;
  tax: number;
  totalAmount: number;
  discountRow: string;
  cashPaymentRows: string;
  bankTransferSection: string;
  receiptFooter?: string;
  formatCurrency: (value: number) => string;
}) {
  const taxRow =
    params.tax > 0
      ? `<div class="row tax"><span>VAT/Tax</span><span>${params.formatCurrency(params.tax)}</span></div>`
      : "";

  return `
    <html>
      <head>
        <title>Receipt ${params.receiptNumber}</title>
        <style>
          @media print {
            @page {
              size: ${params.pageType};
              margin: ${params.isLargePaper ? "10mm" : "2mm"};
            }
            body { margin: 0; }
          }
          body {
            font-family: 'Courier New', monospace;
            margin: ${params.isLargePaper ? "20px" : "8px"};
            color: #000;
            width: ${params.config.width};
            max-width: ${params.config.width};
            font-size: ${params.config.fontSize};
          }
          .receipt-container {
            width: 100%;
            max-width: ${params.config.width};
          }
          .header { text-align: center; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 2px solid #000; }
          .logo { margin: 0 auto 8px; }
          .logo img { max-height: ${params.config.logoSize}; width: auto; }
          .business-name { margin: 4px 0; font-size: ${params.headerFontSize}; font-weight: bold; }
          .business-address { margin: 2px 0; font-size: ${params.addressFontSize}; color: #333; }
          .receipt-number { margin: 6px 0 0; font-size: ${params.receiptNumberFontSize}; font-weight: bold; }
          .meta { font-size: ${params.metaFontSize}; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px dashed #000; }
          .meta div { margin: 2px 0; }
          table { width: 100%; border-collapse: collapse; font-size: ${params.config.fontSize}; margin-bottom: 8px; }
          th, td { padding: 4px 2px; text-align: left; }
          th { border-bottom: 1px solid #000; font-weight: bold; }
          td { border-bottom: 1px dashed #ccc; }
          .totals { margin-top: 10px; font-size: ${params.config.fontSize}; border-top: 1px solid #000; padding-top: 8px; }
          .row { display: flex; justify-content: space-between; margin: 4px 0; }
          .row.subtotal, .row.tax { font-size: ${params.subtotalFontSize}; }
          .row.total { font-weight: bold; font-size: ${params.totalFontSize}; border-top: 2px solid #000; padding-top: 6px; margin-top: 6px; }
          .row.payment-info { margin-top: 8px; padding-top: 6px; border-top: 1px dashed #000; }
          .row.change { color: #000; font-weight: 600; }
          .footer { margin-top: 16px; text-align: center; font-size: ${params.footerFontSize}; padding-top: 10px; border-top: 2px solid #000; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
        </style>
      </head>
      <body>
        <div class="receipt-container">
          <div class="header">
            ${params.businessLogo ? `<div class="logo"><img src="${params.businessLogo}" alt="${params.businessName}" /></div>` : ""}
            <div class="business-name">${params.businessName}</div>
            ${params.businessAddress ? `<div class="business-address">${params.businessAddress.split("\n").join("<br>")}</div>` : ""}
            <div class="receipt-number">Receipt #${params.receiptNumber}</div>
          </div>
          <div class="meta">
            <div>Order: ${params.orderId.slice(0, 8).toUpperCase()}</div>
            <div>Date: ${params.printedAt}</div>
            <div>Payment: ${params.paymentMethodName}</div>
            ${params.salespersonSection}
            ${params.marketerSection}
          </div>
          ${params.customerSection}
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th class="text-center">Qty</th>
                <th class="text-right">Price</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>${params.itemsHtml}</tbody>
          </table>
          <div class="totals">
            <div class="row subtotal"><span>Subtotal</span><span>${params.formatCurrency(params.subtotal)}</span></div>
            ${params.discountRow}
            ${taxRow}
            <div class="row total"><span>TOTAL</span><span>${params.formatCurrency(params.totalAmount)}</span></div>
            ${params.cashPaymentRows}
          </div>
          ${params.bankTransferSection}
          <div class="footer">${params.receiptFooter ?? ""}</div>
        </div>
      </body>
    </html>
  `;
}

export function renderReceiptHtml(options: ReceiptRenderOptions): string {
  const paperSize = options.receiptPaperSize || "80mm";
  const config = RECEIPT_PAPER_SIZES[paperSize] || RECEIPT_PAPER_SIZES["80mm"];
  const pageType = getPageType(paperSize, config.width);
  const isLargePaper = paperSize === "A4" || paperSize === "Letter";
  const smallInfoFontSize = isLargePaper ? "11px" : "10px";
  const discountRow = options.discount
    ? `<div class="row discount" style="color: #059669;"><span>Discount (${options.discount.label})</span><span>-${options.formatCurrency(options.discount.amount)}</span></div>`
    : "";
  const cashPaymentRows = options.cashPayment
    ? `
      <div class="row payment-info"><span>Amount Tendered</span><span>${options.formatCurrency(options.cashPayment.amountTendered)}</span></div>
      <div class="row change"><span>Change</span><span>${options.formatCurrency(options.cashPayment.changeDue)}</span></div>
    `
    : "";

  return buildReceiptHtml({
    receiptNumber: generateReceiptNumber(options.order.id),
    pageType,
    isLargePaper,
    config,
    headerFontSize: isLargePaper ? "18px" : "16px",
    addressFontSize: isLargePaper ? "11px" : "10px",
    receiptNumberFontSize: isLargePaper ? "12px" : "11px",
    metaFontSize: isLargePaper ? "11px" : "10px",
    subtotalFontSize: isLargePaper ? "13px" : "12px",
    totalFontSize: isLargePaper ? "16px" : "14px",
    footerFontSize: isLargePaper ? "11px" : "10px",
    businessLogo: options.businessLogo,
    businessName: options.businessName,
    businessAddress: options.businessAddress,
    orderId: options.order.id,
    printedAt:
      options.printedAt ?? new Date(options.order.createdAt).toLocaleString(),
    paymentMethodName: options.paymentMethodName,
    salespersonSection: options.order.fulfilledByName
      ? `<div style="font-size: ${smallInfoFontSize}; color: #333;">Served by: ${options.order.fulfilledByName}</div>`
      : "",
    marketerSection: buildMarketerSection(options.order, smallInfoFontSize),
    customerSection: buildCustomerSection(options.order, smallInfoFontSize),
    itemsHtml: buildItemsHtml(options.order, options.formatCurrency),
    subtotal: options.order.subtotal,
    tax: options.order.tax,
    totalAmount: options.order.totalAmount,
    discountRow,
    cashPaymentRows,
    bankTransferSection: buildBankTransferSection(
      options.order,
      options.bankDetails,
    ),
    receiptFooter: options.receiptFooter,
    formatCurrency: options.formatCurrency,
  });
}

function getReceiptPopupWidth(receiptPaperSize?: string): number {
  return receiptPaperSize === "A4" || receiptPaperSize === "Letter" ? 800 : 420;
}

export function printReceipt(options: ReceiptRenderOptions): void {
  const receiptHtml = renderReceiptHtml(options);
  const popup = globalThis.open(
    "",
    "_blank",
    `width=${getReceiptPopupWidth(options.receiptPaperSize)},height=700`,
  );

  if (!popup) {
    return;
  }

  popup.document.write(receiptHtml);
  popup.document.close();
  popup.focus();
  popup.print();
  popup.close();
}

export function downloadReceipt(options: ReceiptRenderOptions): void {
  const receiptHtml = renderReceiptHtml(options);
  const blob = new Blob([receiptHtml], { type: "text/html;charset=utf-8" });
  const blobUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = blobUrl;
  anchor.download = `receipt-${generateReceiptNumber(options.order.id)}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(blobUrl);
}
