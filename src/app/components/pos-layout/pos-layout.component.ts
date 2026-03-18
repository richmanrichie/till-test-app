import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ProductListComponent } from '../product-list/product-list.component';
import { CartComponent } from '../cart/cart.component';
import { CheckoutComponent } from '../checkout/checkout.component';
import { ReceiptComponent } from '../receipt/receipt.component';
import { PaymentOptionSelectorComponent } from '../payment-option-selector/payment-option-selector.component';
import { ConnectionSettingsComponent } from '../connection-settings/connection-settings.component';
import { Transaction, TillPaymentOptions } from '../../models/transaction.model';
import { TransactionService } from '../../services/transaction.service';
import { WebSocketService, ConnectionStatus, SerialPort } from '../../services/websocket.service';

@Component({
  selector: 'app-pos-layout',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    ProductListComponent,
    CartComponent,
    CheckoutComponent,
    ReceiptComponent,
    PaymentOptionSelectorComponent,
    ConnectionSettingsComponent
  ],
  templateUrl: './pos-layout.component.html',
  styleUrl: './pos-layout.component.scss'
})
export class PosLayoutComponent implements OnInit, OnDestroy {
  showCheckout = false;
  showReceipt = false;
  showPaymentSelector = false;
  selectedPaymentOption: TillPaymentOptions = TillPaymentOptions.CARD;
  currentReceipt: Transaction | null = null;
  connectionStatus: ConnectionStatus = 'disconnected';
  currentTime = new Date();
  serialPorts: SerialPort[] = [];
  selectedPort: string | null = null;
  showPortSelector = false;
  showConnectionSettings = false;

  private destroy$ = new Subject<void>();
  private timeInterval: ReturnType<typeof setInterval> | null = null;

  constructor(
    private transactionService: TransactionService,
    private webSocketService: WebSocketService
  ) {}

  ngOnInit(): void {
    this.webSocketService.connectionStatus$
      .pipe(takeUntil(this.destroy$))
      .subscribe(status => {
        this.connectionStatus = status;
        if (status === 'connected') {
          this.refreshPorts();
        }
      });

    this.webSocketService.serialPorts$
      .pipe(takeUntil(this.destroy$))
      .subscribe(ports => {
        this.serialPorts = ports;
      });

    this.webSocketService.selectedPort$
      .pipe(takeUntil(this.destroy$))
      .subscribe(port => {
        this.selectedPort = port;
      });

    // Update time every minute
    this.timeInterval = setInterval(() => {
      this.currentTime = new Date();
    }, 60000);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.timeInterval) {
      clearInterval(this.timeInterval);
    }
  }

  onCheckout(): void {
    this.showPaymentSelector = true;
  }

  onPaymentOptionSelected(option: TillPaymentOptions): void {
    this.selectedPaymentOption = option;
  }

  onProceedWithPayment(option: TillPaymentOptions): void {
    this.showPaymentSelector = false;
    this.showCheckout = true;
    this.transactionService.processCheckout(option);
  }

  onCancelPaymentSelection(): void {
    this.showPaymentSelector = false;
  }

  onCloseCheckout(): void {
    this.showCheckout = false;
  }

  onShowReceipt(transaction: Transaction): void {
    this.currentReceipt = transaction;
    this.showReceipt = true;
  }

  onCloseReceipt(): void {
    this.showReceipt = false;
    this.currentReceipt = null;
  }

  onPrintReceipt(): void {
    // Print handled in receipt component
  }

  getConnectionStatusClass(): string {
    switch (this.connectionStatus) {
      case 'connected':
        return 'connected';
      case 'connecting':
        return 'connecting';
      case 'error':
        return 'error';
      default:
        return 'disconnected';
    }
  }

  getConnectionStatusText(): string {
    switch (this.connectionStatus) {
      case 'connected':
        return 'Online';
      case 'connecting':
        return 'Connecting...';
      case 'error':
        return 'Connection Error';
      default:
        return 'Offline';
    }
  }

  togglePortSelector(): void {
    this.showPortSelector = !this.showPortSelector;
    if (this.showPortSelector) {
      this.refreshPorts();
    }
  }

  refreshPorts(): void {
    this.webSocketService.getSerialPortList();
  }

  onSelectPort(portPath: string): void {
    this.webSocketService.selectPort(portPath);
    this.showPortSelector = false;
  }

  getSelectedPortDisplay(): string {
    if (!this.selectedPort) {
      return 'No port selected';
    }
    const port = this.serialPorts.find(p => p.path === this.selectedPort);
    if (port) {
      return this.getPortDisplayName(port);
    }
    return this.selectedPort;
  }

  getPortDisplayName(port: SerialPort): string {
    const parts: string[] = [];
    if (port.manufacturer) {
      parts.push(port.manufacturer);
    }
    if (port.serialNumber) {
      parts.push(port.serialNumber);
    }
    return parts.length > 0 ? parts.join(' - ') : port.path;
  }

  getFilteredPorts(): SerialPort[] {
    return this.serialPorts.filter(port => port.serialNumber);
  }

  openConnectionSettings(): void {
    this.showConnectionSettings = true;
  }

  closeConnectionSettings(): void {
    this.showConnectionSettings = false;
  }
}
