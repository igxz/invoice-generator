import { describe, it, expect } from 'vitest';
import { generateHTML } from '../template.js';
import type { InvoiceData, SenderInfo } from '../types.js';

const mockSender: SenderInfo = {
  name: 'John Doe',
  irdNumber: '12-345-678',
  phone: '021 000 0000',
  bankAccount: '01-2345-6789012-00',
};

function createMockInvoice(overrides?: Partial<InvoiceData>): InvoiceData {
  return {
    invoiceNumber: 'SZC-00100',
    clientName: 'Acme Corporation Ltd',
    invoiceDate: '2026-03-30',
    dueDate: '2026-03-31',
    servicePeriod: 'March 2026',
    items: [
      {
        project: 'NAS',
        description: 'System update\nUser management',
        hours: 2,
        unitPrice: 120,
        gst: 0,
        subtotal: 240,
      },
    ],
    totalGst: 0,
    totalAmount: 240,
    ...overrides,
  };
}

describe('Template', () => {
  describe('generateHTML', () => {
    it('should return valid HTML', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      expect(html).toContain('<!DOCTYPE html>');
      expect(html).toContain('<html lang="en">');
      expect(html).toContain('</html>');
    });

    it('should include invoice number', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      expect(html).toContain('SZC-00100');
    });

    it('should include client name', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      expect(html).toContain('Acme Corporation Ltd');
    });

    it('should include formatted dates', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      expect(html).toContain('30 March 2026');
      expect(html).toContain('31 March 2026');
    });

    it('should include service period', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      expect(html).toContain('March 2026');
    });

    it('should include item details', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      expect(html).toContain('NAS');
      expect(html).toContain('System update');
      expect(html).toContain('User management');
    });

    it('should render multi-line descriptions as bullet points', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      // Multi-line descriptions should have bullet characters
      expect(html).toContain('&bull;');
    });

    it('should include formatted currency amounts', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      expect(html).toContain('$120.00');
      expect(html).toContain('$240.00');
      expect(html).toContain('$0.00');
    });

    it('should include sender information', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      expect(html).toContain('John Doe');
      expect(html).toContain('12-345-678');
      expect(html).toContain('021 000 0000');
      expect(html).toContain('01-2345-6789012-00');
    });

    it('should include payment reference note', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      expect(html).toContain('invoice number as payment reference');
    });

    it('should include table headers', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      expect(html).toContain('Item');
      expect(html).toContain('Description');
      expect(html).toContain('Hours');
      expect(html).toContain('Rate');
      expect(html).toContain('GST');
      expect(html).toContain('Subtotal');
    });

    it('should include totals breakdown', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      // Should have Subtotal, GST, and Total in the totals section
      const totalsSection = html.substring(html.indexOf('totals-wrapper'));
      expect(totalsSection).toContain('Subtotal');
      expect(totalsSection).toContain('GST');
      expect(totalsSection).toContain('Total');
    });

    it('should handle multiple items', () => {
      const invoice = createMockInvoice({
        items: [
          { project: 'NAS', description: 'System update', hours: 2, unitPrice: 120, gst: 0, subtotal: 240 },
          { project: 'Others', description: 'PDF setup', hours: 1, unitPrice: 120, gst: 0, subtotal: 120 },
        ],
        totalAmount: 360,
      });
      const html = generateHTML(invoice, mockSender);
      expect(html).toContain('NAS');
      expect(html).toContain('Others');
      expect(html).toContain('$360.00');
    });

    it('should handle GST when rate is non-zero', () => {
      const invoice = createMockInvoice({
        items: [
          { project: 'Dev', description: 'Work', hours: 10, unitPrice: 150, gst: 225, subtotal: 1725 },
        ],
        totalGst: 225,
        totalAmount: 1725,
      });
      const html = generateHTML(invoice, mockSender);
      expect(html).toContain('$225.00');
      expect(html).toContain('$1,725.00');
    });

    it('should escape HTML in user-provided strings', () => {
      const invoice = createMockInvoice({
        clientName: 'Test <script>alert("xss")</script> Corp',
        items: [
          { project: 'A&B', description: 'Fix "quotes" & <tags>', hours: 1, unitPrice: 100, gst: 0, subtotal: 100 },
        ],
        totalAmount: 100,
      });
      const html = generateHTML(invoice, mockSender);
      expect(html).not.toContain('<script>');
      expect(html).toContain('&lt;script&gt;');
      expect(html).toContain('A&amp;B');
      expect(html).toContain('&quot;quotes&quot;');
    });

    it('should include CSS with tabular-nums for numeric alignment', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      expect(html).toContain('tabular-nums');
    });

    it('should include color-scheme declaration', () => {
      const html = generateHTML(createMockInvoice(), mockSender);
      expect(html).toContain('color-scheme: light');
    });
  });
});
