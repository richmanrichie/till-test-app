import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable, Subject, timer } from 'rxjs';
import { PaymentResponse, TillPaymentOptions } from '../models/transaction.model';

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface SerialPort {
  path: string;
  manufacturer?: string;
  serialNumber?: string;
  pnpId?: string;
  locationId?: string;
  vendorId?: string;
  productId?: string;
}

const WS_URL_STORAGE_KEY = 'tillapp_ws_url';
const DEFAULT_WS_URL = 'ws://localhost:1337';

@Injectable({
  providedIn: 'root'
})
export class WebSocketService implements OnDestroy {
  private socket: WebSocket | null = null;
  private wsUrl: string = DEFAULT_WS_URL;

  private connectionStatus = new BehaviorSubject<ConnectionStatus>('disconnected');
  private paymentResponse = new Subject<PaymentResponse>();
  private paymentStatusMessage = new BehaviorSubject<string>('');
  private serialPorts = new BehaviorSubject<SerialPort[]>([]);
  private selectedPort = new BehaviorSubject<string | null>(null);
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;

  connectionStatus$ = this.connectionStatus.asObservable();
  paymentResponse$ = this.paymentResponse.asObservable();
  paymentStatusMessage$ = this.paymentStatusMessage.asObservable();
  serialPorts$ = this.serialPorts.asObservable();
  selectedPort$ = this.selectedPort.asObservable();

  constructor() {
    this.loadSavedWsUrl();
    this.connect();
  }

  private loadSavedWsUrl(): void {
    try {
      const saved = localStorage.getItem(WS_URL_STORAGE_KEY);
      if (saved) {
        this.wsUrl = saved;
      }
    } catch (error) {
      console.error('Failed to load saved WebSocket URL:', error);
    }
  }

  private saveWsUrl(url: string): void {
    try {
      localStorage.setItem(WS_URL_STORAGE_KEY, url);
    } catch (error) {
      console.error('Failed to save WebSocket URL:', error);
    }
  }

  getDefaultWsUrl(): string {
    return DEFAULT_WS_URL;
  }

  getCurrentWsUrl(): string {
    return this.wsUrl;
  }

  updateWsUrl(url: string): void {
    this.wsUrl = url;
    this.saveWsUrl(url);
    this.reconnect();
  }

  reconnect(): void {
    this.disconnect();
    this.reconnectAttempts = 0;
    this.connect();
  }

  connect(): void {
    if (this.socket?.readyState === WebSocket.OPEN) {
      return;
    }

    this.connectionStatus.next('connecting');

    try {
      this.socket = new WebSocket(this.wsUrl);

      this.socket.onopen = () => {
        console.log('WebSocket connected');
        this.connectionStatus.next('connected');
        this.reconnectAttempts = 0;
      };

      this.socket.onclose = (event) => {
        console.log('WebSocket disconnected', event);
        this.connectionStatus.next('disconnected');
        this.attemptReconnect();
      };

      this.socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.connectionStatus.next('error');
      };

      this.socket.onmessage = (event) => {
        this.handleMessage(event.data);
      };
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      this.connectionStatus.next('error');
      this.attemptReconnect();
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

    timer(this.reconnectDelay).subscribe(() => {
      this.connect();
    });
  }

  private handleMessage(data: string): void {
    console.log('[WebSocket] Message received:', data);

    try {
      // Try XML parsing first
      if (data.trim().startsWith('<')) {
        this.handleXmlMessage(data);
        return;
      }

      // Fall back to JSON for legacy messages
      const message = JSON.parse(data);

      if (message.type === 'payment_response') {
        const response: PaymentResponse = {
          transactionId: message.transactionId,
          status: message.status,
          message: message.message,
          approvalCode: message.approvalCode,
          timestamp: message.timestamp || new Date().toISOString()
        };
        this.paymentResponse.next(response);
      }
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }

  private handleXmlMessage(data: string): void {
    const parser = new DOMParser();
    const xml = parser.parseFromString(data, 'text/xml');

    const rootElement = xml.documentElement?.tagName;
    const command = xml.querySelector('command')?.textContent;

    // Handle statusResponse (Insert Card, Enter Pin, Processing, etc.)
    if (rootElement === 'statusResponse') {
      const status = xml.querySelector('status')?.textContent || '';
      const message = xml.querySelector('message')?.textContent || '';
      console.log('[WebSocket] Status update:', status, message);

      // Status 11 = Process canceled - treat as failed transaction
      if (status === '11' || message.toLowerCase().includes('canceled') || message.toLowerCase().includes('cancelled')) {
        const response: PaymentResponse = {
          transactionId: '',
          status: 'declined',
          message: 'Transaction canceled by user',
          timestamp: new Date().toISOString()
        };
        this.paymentStatusMessage.next('');
        this.paymentResponse.next(response);
        return;
      }

      this.paymentStatusMessage.next(message);
      return;
    }

    // Handle transResponse (final transaction result)
    if (rootElement === 'transResponse') {
      this.handleTransactionResponse(xml.documentElement);
      return;
    }

    // Handle nested transResponse
    const transResponse = xml.querySelector('transResponse');
    if (transResponse) {
      this.handleTransactionResponse(transResponse);
      return;
    }

    // Handle serial port list
    if (command === 'getSerialPort') {
      const portElements = xml.querySelectorAll('ports');
      const ports: SerialPort[] = Array.from(portElements).map(portEl => {
        // Check if port element has nested properties or is just a simple string value
        const hasNestedPath = portEl.querySelector('path');

        if (hasNestedPath) {
          // Format: <ports><path>COM3</path><manufacturer>...</manufacturer></ports>
          return {
            path: portEl.querySelector('path')?.textContent || '',
            manufacturer: portEl.querySelector('manufacturer')?.textContent || undefined,
            serialNumber: portEl.querySelector('serialNumber')?.textContent || undefined,
            pnpId: portEl.querySelector('pnpId')?.textContent || undefined,
            locationId: portEl.querySelector('locationId')?.textContent || undefined,
            vendorId: portEl.querySelector('vendorId')?.textContent || undefined,
            productId: portEl.querySelector('productId')?.textContent || undefined,
          };
        } else {
          // Simple format: <ports>COM3</ports>
          const portName = portEl.textContent?.trim() || '';
          return {
            path: portName,
            manufacturer: undefined,
            serialNumber: undefined,
            pnpId: undefined,
            locationId: undefined,
            vendorId: undefined,
            productId: undefined,
          };
        }
      }).filter(port => port.path); // Filter out empty ports

      this.serialPorts.next(ports);
    } else if (command === 'portSelected') {
      const port = xml.querySelector('port')?.textContent;
      if (port) {
        this.selectedPort.next(port);
      }
    }
  }

  private handleTransactionResponse(transResponse: Element): void {
    const respCode = transResponse.querySelector('RespCode')?.textContent || '';
    const respMessage = transResponse.querySelector('RespMessage')?.textContent || '';
    const stan = transResponse.querySelector('Stan')?.textContent || '';
    const rrn = transResponse.querySelector('RRN')?.textContent || '';
    const maskedPan = transResponse.querySelector('MaskedPan')?.textContent || '';
    const amount = transResponse.querySelector('Amount')?.textContent || '';
    const terminalId = transResponse.querySelector('TerminalId')?.textContent || '';

    // RespCode "00" typically indicates success
    const isApproved = respCode === '00';

    const response: PaymentResponse = {
      transactionId: rrn || stan,
      status: isApproved ? 'approved' : 'declined',
      message: respMessage,
      approvalCode: isApproved ? stan : undefined,
      timestamp: new Date().toISOString(),
      maskedPan,
      amount,
      terminalId
    };

    this.paymentResponse.next(response);
  }

  sendPaymentRequest(
    transactionId: string,
    totalAmount: number,
    staffId: string = '12233',
    paymentOption: TillPaymentOptions = TillPaymentOptions.CARD,
    tillId: string = 'TILL_001',
    additionalData: string = ''
  ): Observable<PaymentResponse> {
    if (this.socket?.readyState === WebSocket.OPEN) {
      const xml = `<request>
<command>purchase</command>
<amount>${totalAmount.toFixed(2)}</amount>
<paymentOption>${paymentOption.toUpperCase()}</paymentOption>
<accounttype>${paymentOption}</accounttype>
<staff>${staffId}</staff>
<tillRef>${transactionId}</tillRef>
<additionalData>${additionalData}</additionalData>
<tillID>${tillId}</tillID>
</request>`;
      this.socket.send(xml);
    } else {
      // Simulate response if no WebSocket connection (for demo purposes)
      this.simulatePaymentResponse(transactionId);
    }

    return this.paymentResponse$;
  }

  private simulatePaymentResponse(transactionId: string): void {
    // Simulate network delay
    setTimeout(() => {
      // 90% success rate for demo
      const isSuccess = Math.random() > 0.1;

      const response: PaymentResponse = {
        transactionId,
        status: isSuccess ? 'approved' : 'declined',
        message: isSuccess ? 'Payment processed successfully' : 'Insufficient funds',
        approvalCode: isSuccess ? this.generateApprovalCode() : undefined,
        timestamp: new Date().toISOString()
      };

      this.paymentResponse.next(response);
    }, 1500 + Math.random() * 1000);
  }

  private generateApprovalCode(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  getSerialPortList(): void {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send('<request><command>getSerialPortList</command></request>');
    }
  }

  selectPort(portPath: string): void {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(`<request><command>initSerialPort</command><serialPort>${portPath}</serialPort></request>`);
      this.selectedPort.next(portPath);
    }
  }

  getSelectedPort(): string | null {
    return this.selectedPort.getValue();
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }

  getConnectionStatus(): ConnectionStatus {
    return this.connectionStatus.getValue();
  }

  isConnected(): boolean {
    return this.connectionStatus.getValue() === 'connected';
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
