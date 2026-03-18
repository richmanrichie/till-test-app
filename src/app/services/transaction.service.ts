import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject, firstValueFrom } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';
import { CartItem } from '../models/product.model';
import {
  Transaction,
  TransactionItem,
  PaymentStatus,
  PaymentResponse,
  TillPaymentOptions
} from '../models/transaction.model';
import { WebSocketService } from './websocket.service';
import { CartService } from './cart.service';

const STORAGE_KEY = 'tillapp_last_transaction';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  private currentTransaction = new BehaviorSubject<Transaction | null>(null);
  private paymentStatus = new BehaviorSubject<PaymentStatus>('idle');
  private transactionComplete = new Subject<Transaction>();

  currentTransaction$ = this.currentTransaction.asObservable();
  paymentStatus$ = this.paymentStatus.asObservable();
  transactionComplete$ = this.transactionComplete.asObservable();

  constructor(
    private webSocketService: WebSocketService,
    private cartService: CartService
  ) {
    this.loadLastTransaction();
    this.setupPaymentResponseListener();
  }

  private setupPaymentResponseListener(): void {
    this.webSocketService.paymentResponse$.subscribe(response => {
      this.handlePaymentResponse(response);
    });
  }

  private handlePaymentResponse(response: PaymentResponse): void {
    const current = this.currentTransaction.getValue();
    // Only check if there's an active pending transaction
    if (!current || current.status !== 'pending') {
      console.log('[Transaction] No pending transaction to update');
      return;
    }

    console.log('[Transaction] Handling payment response:', response);

    const updatedTransaction: Transaction = {
      ...current,
      status: response.status === 'approved' ? 'success' : 'failed',
      paymentResponse: response,
      completedAt: new Date().toISOString()
    };

    this.currentTransaction.next(updatedTransaction);
    this.paymentStatus.next(updatedTransaction.status);

    if (response.status === 'approved') {
      this.saveTransaction(updatedTransaction);
      this.transactionComplete.next(updatedTransaction);
    }
  }

  async processCheckout(paymentOption: TillPaymentOptions = TillPaymentOptions.CARD): Promise<void> {
    const cartItems = this.cartService.getCurrentItems();
    if (cartItems.length === 0) {
      return;
    }

    const transactionId = uuidv4();
    const totalAmount = this.cartService.getTotal();

    const items: TransactionItem[] = cartItems.map(item => ({
      productId: item.product.id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      subtotal: item.product.price * item.quantity
    }));

    const transaction: Transaction = {
      id: transactionId,
      items,
      totalAmount,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    this.currentTransaction.next(transaction);
    this.paymentStatus.next('pending');

    // Send payment request via WebSocket with tillRef set to transactionId
    this.webSocketService.sendPaymentRequest(transactionId, totalAmount, 'staff_001', paymentOption, 'TILL_001');
  }

  completeTransaction(): void {
    const current = this.currentTransaction.getValue();
    if (current?.status === 'success') {
      this.cartService.clearCart();
    }
    this.resetTransaction();
  }

  resetTransaction(): void {
    this.currentTransaction.next(null);
    this.paymentStatus.next('idle');
  }

  retryPayment(paymentOption: TillPaymentOptions = TillPaymentOptions.CARD): void {
    this.processCheckout(paymentOption);
  }

  private saveTransaction(transaction: Transaction): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transaction));
    } catch (error) {
      console.error('Failed to save transaction:', error);
    }
  }

  private loadLastTransaction(): void {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const transaction = JSON.parse(saved) as Transaction;
        // Only load if it was successful
        if (transaction.status === 'success') {
          this.currentTransaction.next(transaction);
        }
      }
    } catch (error) {
      console.error('Failed to load last transaction:', error);
    }
  }

  getLastTransaction(): Transaction | null {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }

  getCurrentPaymentStatus(): PaymentStatus {
    return this.paymentStatus.getValue();
  }
}
