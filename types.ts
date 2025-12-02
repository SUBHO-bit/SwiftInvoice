export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface BusinessDetails {
  name: string;
  address: string;
  phone: string;
  email: string;
  logoUrl?: string;
}

export interface ClientDetails {
  name: string;
  address: string;
  email: string;
}

export interface Invoice {
  id: string;
  number: string;
  date: string;
  dueDate: string;
  status: 'Draft' | 'Completed';
  business: BusinessDetails;
  client: ClientDetails;
  items: InvoiceItem[];
  taxRate: number;
  currency: string;
  subtotal: number;
  taxAmount: number;
  total: number;
  createdAt: number;
  updatedAt: number;
}

export type InvoiceFormData = Omit<Invoice, 'id' | 'createdAt' | 'updatedAt' | 'subtotal' | 'taxAmount' | 'total'>;

export enum InvoiceStatus {
  Draft = 'Draft',
  Completed = 'Completed'
}