import type { InvoiceData, SenderInfo } from './types.js';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-NZ', {
    style: 'currency',
    currency: 'NZD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-NZ', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderDescription(description: string): string {
  const lines = description.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length === 1) {
    return `<span class="bullet-item">&bull; ${escapeHtml(lines[0])}</span>`;
  }
  const items = lines.map(l => `<div class="bullet-item">&bull; ${escapeHtml(l)}</div>`).join('');
  return items;
}

export function generateHTML(data: InvoiceData, sender: SenderInfo): string {
  const itemRows = data.items
    .map(
      (item) => `
      <tr>
        <td class="project-cell">${escapeHtml(item.project)}</td>
        <td class="desc-cell">${renderDescription(item.description)}</td>
        <td class="num-cell">${item.hours}</td>
        <td class="num-cell">${formatCurrency(item.unitPrice)}</td>
        <td class="num-cell">${formatCurrency(item.gst)}</td>
        <td class="num-cell">${formatCurrency(item.subtotal)}</td>
      </tr>`
    )
    .join('');

  const subtotalBeforeGst = data.totalAmount - data.totalGst;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html {
    color-scheme: light;
  }

  body {
    font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
    color: #1a1a1a;
    line-height: 1.5;
    padding: 0;
    font-size: 14px;
  }

  .invoice-container {
    max-width: 800px;
    margin: 0 auto;
    padding: 40px 50px;
  }

  /* ===== Header ===== */
  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 28px;
  }

  .header-left h1 {
    font-size: 30px;
    font-weight: 700;
    color: #2c3e50;
    font-style: italic;
    line-height: 1.2;
  }

  .header-left h1 .invoice-number {
    font-size: 24px;
    color: #7f8c8d;
    font-style: normal;
    font-weight: 500;
  }

  .header-right {
    text-align: right;
    padding-top: 6px;
  }

  .header-right table {
    border-collapse: collapse;
  }

  .header-right .date-label {
    font-weight: 700;
    font-size: 13px;
    color: #444;
    padding-right: 20px;
    text-align: left;
  }

  .header-right .date-value {
    font-weight: 700;
    font-size: 14px;
    color: #1a1a1a;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  /* ===== Bill To / Service Period card ===== */
  .info-card {
    background-color: #f4f6f8;
    border: 1px solid #e0e4e8;
    border-radius: 4px;
    padding: 18px 24px;
    margin-bottom: 24px;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  .info-card .section-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #6b7b8d;
    font-style: italic;
    margin-bottom: 4px;
  }

  .info-card .client-name {
    font-size: 20px;
    font-weight: 700;
    color: #1a1a1a;
  }

  .info-card .period-value {
    font-size: 16px;
    color: #333;
  }

  /* ===== Items Table ===== */
  .items-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 8px;
    font-size: 13px;
  }

  .items-table thead th {
    background-color: #34567a;
    color: #ffffff;
    font-weight: 600;
    font-size: 12px;
    letter-spacing: 0.3px;
    padding: 10px 14px;
    text-align: left;
    border: 1px solid rgba(0, 0, 0, 0.1);
  }

  .items-table thead th.num-header {
    text-align: center;
  }

  .items-table tbody td {
    padding: 14px 14px;
    border: 1px solid #dde1e5;
    vertical-align: top;
    background-color: #ffffff;
  }

  .items-table .project-cell {
    font-weight: 600;
    width: 100px;
    vertical-align: middle;
  }

  .items-table .desc-cell {
    min-width: 220px;
  }

  .items-table .desc-cell .bullet-item {
    margin-bottom: 2px;
    padding-left: 4px;
  }

  .items-table .num-cell {
    text-align: center;
    white-space: nowrap;
    width: 90px;
    vertical-align: middle;
    font-variant-numeric: tabular-nums;
  }

  /* ===== Totals ===== */
  .totals-wrapper {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 40px;
  }

  .totals-table {
    border-collapse: collapse;
    min-width: 260px;
  }

  .totals-table td {
    padding: 6px 16px;
    font-size: 14px;
  }

  .totals-table .totals-label {
    text-align: right;
    font-weight: 700;
    color: #333;
  }

  .totals-table .totals-value {
    text-align: right;
    font-weight: 600;
    min-width: 100px;
    font-variant-numeric: tabular-nums;
  }

  .totals-table .total-divider td {
    border-top: 2px solid #34567a;
    padding-top: 10px;
  }

  .totals-table .grand-total .totals-label {
    font-size: 15px;
    font-weight: 700;
  }

  .totals-table .grand-total .totals-value {
    font-size: 22px;
    font-weight: 800;
    color: #34567a;
  }

  /* ===== Footer ===== */
  .footer-card {
    border: 1px solid #dde1e5;
    border-radius: 4px;
    padding: 20px 24px;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-top: 20px;
  }

  .footer-card .section-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #6b7b8d;
    font-style: italic;
    margin-bottom: 6px;
  }

  .footer-card .sender-name {
    font-size: 20px;
    font-weight: 700;
    color: #1a1a1a;
    margin-bottom: 4px;
  }

  .footer-card .sender-detail {
    font-size: 12px;
    color: #555;
    margin-bottom: 2px;
  }

  .footer-card .bank-account {
    font-size: 20px;
    font-weight: 700;
    color: #1a1a1a;
    margin-bottom: 4px;
  }

  .footer-card .payment-note {
    font-size: 12px;
    color: #777;
  }
</style>
</head>
<body>
  <div class="invoice-container">

    <!-- Header -->
    <div class="header">
      <div class="header-left">
        <h1>Tax Invoice <span class="invoice-number">#${escapeHtml(data.invoiceNumber)}</span></h1>
      </div>
      <div class="header-right">
        <table>
          <tr>
            <td class="date-label">Invoice Date</td>
            <td class="date-value">${formatDate(data.invoiceDate)}</td>
          </tr>
          <tr>
            <td class="date-label">Due Date</td>
            <td class="date-value">${formatDate(data.dueDate)}</td>
          </tr>
        </table>
      </div>
    </div>

    <!-- Bill To / Service Period -->
    <div class="info-card">
      <div>
        <div class="section-label">Bill To</div>
        <div class="client-name">${escapeHtml(data.clientName)}</div>
      </div>
      <div>
        <div class="section-label">Service Period</div>
        <div class="period-value">${escapeHtml(data.servicePeriod)}</div>
      </div>
    </div>

    <!-- Items Table -->
    <table class="items-table">
      <thead>
        <tr>
          <th>Item</th>
          <th>Description</th>
          <th class="num-header">Hours</th>
          <th class="num-header">Rate</th>
          <th class="num-header">GST</th>
          <th class="num-header">Subtotal</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
      </tbody>
    </table>

    <!-- Totals -->
    <div class="totals-wrapper">
      <table class="totals-table">
        <tr>
          <td class="totals-label">Subtotal</td>
          <td class="totals-value">${formatCurrency(subtotalBeforeGst)}</td>
        </tr>
        <tr>
          <td class="totals-label">GST</td>
          <td class="totals-value">${formatCurrency(data.totalGst)}</td>
        </tr>
        <tr class="total-divider grand-total">
          <td class="totals-label">Total</td>
          <td class="totals-value">${formatCurrency(data.totalAmount)}</td>
        </tr>
      </table>
    </div>

    <!-- Footer -->
    <div class="footer-card">
      <div>
        <div class="section-label">From</div>
        <div class="sender-name">${escapeHtml(sender.name)}</div>
        <div class="sender-detail">IRD Number: ${escapeHtml(sender.irdNumber)}</div>
        <div class="sender-detail">Phone: ${escapeHtml(sender.phone)}</div>
      </div>
      <div>
        <div class="section-label">Payment Details</div>
        <div class="bank-account">${escapeHtml(sender.bankAccount)}</div>
        <div class="payment-note">Please use the invoice number as payment reference.</div>
      </div>
    </div>

  </div>
</body>
</html>`;
}
