#!/usr/bin/env node

import { Command } from 'commander';
import { generateInvoice } from './generator.js';
import type { InvoiceItemInput } from './types.js';

const program = new Command();

program
  .name('invoice-generator')
  .description('Generate professional PDF tax invoices')
  .option('--client <name>', 'Client name (uses default from config if omitted)')
  .option('--date <YYYY-MM-DD>', 'Invoice date (defaults to today)')
  .option('--period <text>', 'Service period (e.g. "March 2026", defaults to invoice month)')
  .option('--output <path>', 'Output PDF file path')
  .option(
    '--item <data>',
    'Invoice item: "Project|Description|Hours|UnitPrice" (repeatable)',
    (value: string, previous: string[]) => {
      previous.push(value);
      return previous;
    },
    [] as string[]
  );

program.parse();

const opts = program.opts<{
  client?: string;
  date?: string;
  period?: string;
  output?: string;
  item: string[];
}>();

if (opts.item.length === 0) {
  console.error('Error: At least one --item is required.');
  console.error('Usage: --item "Project|Description|Hours|UnitPrice"');
  console.error('Example: --item "NAS|System & Packages update\\nUser management|2|120"');
  process.exit(1);
}

const items: InvoiceItemInput[] = opts.item.map((raw, index) => {
  const parts = raw.split('|');
  if (parts.length !== 4) {
    console.error(`Error: Item ${index + 1} must have exactly 4 parts separated by |`);
    console.error(`  Got: "${raw}"`);
    console.error('  Expected: "Project|Description|Hours|UnitPrice"');
    process.exit(1);
  }

  const [project, description, hoursStr, priceStr] = parts;
  const hours = parseFloat(hoursStr.trim());
  const unitPrice = parseFloat(priceStr.trim());

  if (isNaN(hours) || isNaN(unitPrice)) {
    console.error(`Error: Item ${index + 1} has invalid numbers for hours or unit price`);
    process.exit(1);
  }

  return {
    project: project.trim(),
    description: description.trim().replace(/\\n/g, '\n'),
    hours,
    unitPrice,
  };
});

generateInvoice({
  client: opts.client,
  items,
  date: opts.date,
  period: opts.period,
  outputPath: opts.output,
}).catch((err) => {
  console.error('Failed to generate invoice:', err);
  process.exit(1);
});
