import { CartItem } from './product.model';

export enum TillPaymentOptions {
  QR = 'qr',
  USSD = 'ussd',
  CARD = 'card',
  CASH = 'cash',
  TRANSFER = 'transfer',
  PAYCODE = 'paycode'
}

export function getPaymentOption(paymentOption: string): TillPaymentOptions {
  const normalized = paymentOption?.toLowerCase()?.trim();
  switch (normalized) {
    case 'qr':
      return TillPaymentOptions.QR;
    case 'ussd':
      return TillPaymentOptions.USSD;
    case 'card':
      return TillPaymentOptions.CARD;
    case 'cash':
      return TillPaymentOptions.CASH;
    case 'transfer':
      return TillPaymentOptions.TRANSFER;
    case 'paycode':
      return TillPaymentOptions.PAYCODE;
    default:
      return TillPaymentOptions.CARD;
  }
}

export type PaymentStatus = 'idle' | 'pending' | 'success' | 'failed';

export interface TransactionItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface PaymentRequest {
  transactionId: string;
  totalAmount: number;
  items: TransactionItem[];
  timestamp: string;
}

export interface PaymentResponse {
  transactionId: string;
  status: 'approved' | 'declined';
  message?: string;
  approvalCode?: string;
  timestamp: string;
  maskedPan?: string;
  amount?: string;
  terminalId?: string;
}

export interface Transaction {
  id: string;
  items: TransactionItem[];
  totalAmount: number;
  status: PaymentStatus;
  paymentResponse?: PaymentResponse;
  createdAt: string;
  completedAt?: string;
}
