export interface InvoiceItem {
  project: string;
  description: string;
  hours: number;
  unitPrice: number;
  gst: number;
  subtotal: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  clientName: string;
  invoiceDate: string;
  dueDate: string;
  servicePeriod: string;
  items: InvoiceItem[];
  totalGst: number;
  totalAmount: number;
}

export interface SenderInfo {
  name: string;
  irdNumber: string;
  phone: string;
  bankAccount: string;
}

export interface InvoiceConfig {
  lastInvoiceNumber: number;
  defaultClient: string;
  sender: SenderInfo;
  dueDateDays: number;
  gstRate: number;
}

export interface InvoiceItemInput {
  project: string;
  description: string;
  hours: number;
  unitPrice: number;
}
