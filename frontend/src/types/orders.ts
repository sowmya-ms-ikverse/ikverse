export type OrderStatus = 'paid' | 'pending' | 'cancelled' | 'refunded';

export interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  invoiceNumber: string;
  date: Date | string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  taxType?: 'GST' | 'CGST_SGST';
  gstRate?: number;
  cgstRate?: number;
  sgstRate?: number;
  cgstAmount?: number;
  sgstAmount?: number;
  customerName: string;
  customerEmail: string;
  paymentMethod: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  paid: 'Paid',
  pending: 'Pending',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  paid: 'bg-green-500/10 text-green-500',
  pending: 'bg-yellow-500/10 text-yellow-500',
  cancelled: 'bg-red-500/10 text-red-500',
  refunded: 'bg-blue-500/10 text-blue-500',
};

export const MOCK_ORDERS: Order[] = [
  {
    id: '1',
    invoiceNumber: 'INV-2024-001',
    date: new Date('2024-12-15'),
    status: 'paid',
    items: [
      { name: 'Design Consultation - 30 mins', quantity: 1, price: 999 },
    ],
    subtotal: 999,
    tax: 180,
    total: 1179,
    customerName: 'John Doe',
    customerEmail: 'john.doe@email.com',
    paymentMethod: 'Credit Card',
  },
  {
    id: '2',
    invoiceNumber: 'INV-2024-002',
    date: new Date('2024-12-10'),
    status: 'paid',
    items: [
      { name: 'AI Render Credits - 50 Pack', quantity: 1, price: 3499 },
    ],
    subtotal: 3499,
    tax: 630,
    total: 4129,
    customerName: 'John Doe',
    customerEmail: 'john.doe@email.com',
    paymentMethod: 'UPI',
  },
  {
    id: '3',
    invoiceNumber: 'INV-2024-003',
    date: new Date('2024-12-05'),
    status: 'refunded',
    items: [
      { name: 'Vastu Consultation - 60 mins', quantity: 1, price: 2499 },
    ],
    subtotal: 2499,
    tax: 450,
    total: 2949,
    customerName: 'John Doe',
    customerEmail: 'john.doe@email.com',
    paymentMethod: 'Debit Card',
  },
  {
    id: '4',
    invoiceNumber: 'INV-2024-004',
    date: new Date('2024-12-01'),
    status: 'paid',
    items: [
      { name: 'Detailed Vastu Report', quantity: 1, price: 299 },
    ],
    subtotal: 299,
    tax: 54,
    total: 353,
    customerName: 'John Doe',
    customerEmail: 'john.doe@email.com',
    paymentMethod: 'Credit Card',
  },
];
