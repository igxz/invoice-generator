import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { InvoiceConfig } from './types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = resolve(__dirname, '..', 'invoice-config.json');

function getDefaultConfig(): InvoiceConfig {
  return {
    lastInvoiceNumber: 0,
    defaultClient: 'CONFIGURE IN invoice-config.json',
    sender: {
      name: 'CONFIGURE IN invoice-config.json',
      irdNumber: 'XX-XXX-XXX',
      phone: '000 000 0000',
      bankAccount: 'XX-XXXX-XXXXXXX-XX',
    },
    dueDateDays: 1,
    gstRate: 0,
  };
}

export function loadConfig(): InvoiceConfig {
  if (!existsSync(CONFIG_PATH)) {
    console.error('Error: invoice-config.json not found.');
    console.error('Copy invoice-config.example.json to invoice-config.json and fill in your details.');
    process.exit(1);
  }
  const raw = readFileSync(CONFIG_PATH, 'utf-8');
  return { ...getDefaultConfig(), ...JSON.parse(raw) };
}

export function saveConfig(config: InvoiceConfig): void {
  writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n', 'utf-8');
}

export function getNextInvoiceNumber(config: InvoiceConfig): string {
  config.lastInvoiceNumber++;
  saveConfig(config);
  return `SZC-${String(config.lastInvoiceNumber).padStart(5, '0')}`;
}

export function getConfigPath(): string {
  return CONFIG_PATH;
}
