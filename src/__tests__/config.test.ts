import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig, saveConfig, getNextInvoiceNumber } from '../config.js';
import type { InvoiceConfig } from '../types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = resolve(__dirname, '..', '..', 'invoice-config.json');

describe('Config', () => {
  let originalConfig: string;

  beforeEach(() => {
    if (existsSync(CONFIG_PATH)) {
      originalConfig = readFileSync(CONFIG_PATH, 'utf-8');
    }
  });

  afterEach(() => {
    if (originalConfig) {
      writeFileSync(CONFIG_PATH, originalConfig, 'utf-8');
    }
  });

  describe('loadConfig', () => {
    it('should load config from file with required fields', () => {
      const config = loadConfig();
      expect(config).toBeDefined();
      expect(typeof config.defaultClient).toBe('string');
      expect(config.defaultClient.length).toBeGreaterThan(0);
      expect(typeof config.sender.name).toBe('string');
      expect(typeof config.sender.irdNumber).toBe('string');
      expect(typeof config.sender.phone).toBe('string');
      expect(typeof config.sender.bankAccount).toBe('string');
    });

    it('should have correct default values', () => {
      const config = loadConfig();
      expect(config.dueDateDays).toBe(1);
      expect(config.gstRate).toBe(0);
    });

    it('should have a numeric lastInvoiceNumber', () => {
      const config = loadConfig();
      expect(typeof config.lastInvoiceNumber).toBe('number');
      expect(config.lastInvoiceNumber).toBeGreaterThanOrEqual(0);
    });
  });

  describe('saveConfig', () => {
    it('should persist config to file', () => {
      const config = loadConfig();
      const originalNumber = config.lastInvoiceNumber;
      config.lastInvoiceNumber = 999;
      saveConfig(config);

      const reloaded = loadConfig();
      expect(reloaded.lastInvoiceNumber).toBe(999);

      // Restore
      config.lastInvoiceNumber = originalNumber;
      saveConfig(config);
    });
  });

  describe('getNextInvoiceNumber', () => {
    it('should increment and return formatted invoice number', () => {
      const config = loadConfig();
      const before = config.lastInvoiceNumber;
      const invoiceNumber = getNextInvoiceNumber(config);

      expect(config.lastInvoiceNumber).toBe(before + 1);
      expect(invoiceNumber).toBe(`SZC-${String(before + 1).padStart(5, '0')}`);
    });

    it('should zero-pad invoice numbers to 5 digits', () => {
      const config = loadConfig();
      config.lastInvoiceNumber = 0;
      const invoiceNumber = getNextInvoiceNumber(config);
      expect(invoiceNumber).toBe('SZC-00001');
    });

    it('should handle numbers beyond 5 digits', () => {
      const config = loadConfig();
      config.lastInvoiceNumber = 99999;
      const invoiceNumber = getNextInvoiceNumber(config);
      expect(invoiceNumber).toBe('SZC-100000');
    });
  });
});
