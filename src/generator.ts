import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { loadConfig, getNextInvoiceNumber } from './config.js';
import { generateHTML } from './template.js';
import type { InvoiceData, InvoiceItemInput } from './types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = resolve(__dirname, '..', 'invoices');

interface GenerateOptions {
  client?: string;
  items: InvoiceItemInput[];
  date?: string;
  period?: string;
  outputPath?: string;
}

export function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr + 'T00:00:00');
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getServicePeriod(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-NZ', { month: 'long', year: 'numeric' });
}

export async function generateInvoice(options: GenerateOptions): Promise<string> {
  const config = loadConfig();
  const invoiceNumber = getNextInvoiceNumber(config);
  const invoiceDate = options.date || todayISO();
  const dueDate = addDays(invoiceDate, config.dueDateDays);
  const clientName = options.client || config.defaultClient;

  const items = options.items.map((input) => {
    const amount = input.hours * input.unitPrice;
    const gst = amount * config.gstRate;
    const subtotal = amount + gst;
    return {
      project: input.project,
      description: input.description,
      hours: input.hours,
      unitPrice: input.unitPrice,
      gst,
      subtotal,
    };
  });

  const totalGst = items.reduce((sum, item) => sum + item.gst, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);

  const servicePeriod = options.period || getServicePeriod(invoiceDate);

  const invoiceData: InvoiceData = {
    invoiceNumber,
    clientName,
    invoiceDate,
    dueDate,
    servicePeriod,
    items,
    totalGst,
    totalAmount,
  };

  const html = generateHTML(invoiceData, config.sender);

  mkdirSync(OUTPUT_DIR, { recursive: true });
  const outputPath = options.outputPath || resolve(OUTPUT_DIR, `${invoiceNumber}.pdf`);

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    await page.pdf({
      path: outputPath,
      format: 'A4',
      printBackground: true,
      margin: {
        top: '15mm',
        bottom: '15mm',
        left: '10mm',
        right: '10mm',
      },
    });
  } finally {
    await browser.close();
  }

  console.log(`Invoice generated: ${outputPath}`);
  console.log(`Invoice number: ${invoiceNumber}`);
  console.log(`Client: ${clientName}`);
  console.log(`Total: $${totalAmount.toFixed(2)}`);

  return outputPath;
}
