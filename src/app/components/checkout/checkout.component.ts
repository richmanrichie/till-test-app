import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Transaction, PaymentStatus } from '../../models/transaction.model';
import { TransactionService } from '../../services/transaction.service';
import { WebSocketService, ConnectionStatus } from '../../services/websocket.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.scss'
})
export class CheckoutComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter<void>();
  @Output() showReceipt = new EventEmitter<Transaction>();

  transaction: Transaction | null = null;
  paymentStatus: PaymentStatus = 'idle';
  connectionStatus: ConnectionStatus = 'disconnected';
  paymentStatusMessage: string = '';

  private destroy$ = new Subject<void>();

  constructor(
    private transactionService: TransactionService,
    private webSocketService: WebSocketService
  ) {}

  ngOnInit(): void {
    this.transactionService.currentTransaction$
      .pipe(takeUntil(this.destroy$))
      .subscribe(transaction => {
        this.transaction = transaction;
      });

    this.transactionService.paymentStatus$
      .pipe(takeUntil(this.destroy$))
      .subscribe(status => {
        this.paymentStatus = status;
      });

    this.webSocketService.connectionStatus$
      .pipe(takeUntil(this.destroy$))
      .subscribe(status => {
        this.connectionStatus = status;
      });

    this.webSocketService.paymentStatusMessage$
      .pipe(takeUntil(this.destroy$))
      .subscribe(message => {
        this.paymentStatusMessage = message;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onRetry(): void {
    this.transactionService.retryPayment();
  }

  onCancel(): void {
    this.transactionService.resetTransaction();
    this.close.emit();
  }

  onViewReceipt(): void {
    if (this.transaction) {
      this.showReceipt.emit(this.transaction);
    }
  }

  onNewTransaction(): void {
    this.transactionService.completeTransaction();
    this.close.emit();
  }

  getStatusMessage(): string {
    switch (this.paymentStatus) {
      case 'pending':
        return 'Processing payment...';
      case 'success':
        return 'Payment წარმატებული!';
      case 'failed':
        return 'Payment Failed';
      default:
        return '';
    }
  }

  getStatusIcon(): string {
    switch (this.paymentStatus) {
      case 'pending':
        return 'loading';
      case 'success':
        return 'success';
      case 'failed':
        return 'error';
      default:
        return '';
    }
  }

  isCanceled(): boolean {
    const message = this.transaction?.paymentResponse?.message?.toLowerCase() || '';
    return message.includes('canceled') || message.includes('cancelled');
  }
}
