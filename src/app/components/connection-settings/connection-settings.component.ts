import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WebSocketService, ConnectionStatus } from '../../services/websocket.service';

export type ConnectionType = 'websocket' | 'serial';

@Component({
  selector: 'app-connection-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './connection-settings.component.html',
  styleUrl: './connection-settings.component.scss'
})
export class ConnectionSettingsComponent implements OnInit {
  @Output() close = new EventEmitter<void>();

  connectionType: ConnectionType = 'websocket';
  wsUrl: string = '';
  defaultWsUrl: string = '';
  connectionStatus: ConnectionStatus = 'disconnected';
  isSaving = false;

  constructor(private webSocketService: WebSocketService) {}

  ngOnInit(): void {
    this.defaultWsUrl = this.webSocketService.getDefaultWsUrl();
    this.wsUrl = this.webSocketService.getCurrentWsUrl();

    this.webSocketService.connectionStatus$.subscribe(status => {
      this.connectionStatus = status;
      this.isSaving = false;
    });
  }

  onConnectionTypeChange(type: ConnectionType): void {
    this.connectionType = type;
  }

  onSave(): void {
    if (this.connectionType === 'websocket' && this.wsUrl) {
      this.isSaving = true;
      this.webSocketService.updateWsUrl(this.wsUrl);
    }
  }

  onReset(): void {
    this.wsUrl = this.defaultWsUrl;
  }

  onClose(): void {
    this.close.emit();
  }

  onTestConnection(): void {
    this.isSaving = true;
    this.webSocketService.reconnect();
  }

  getStatusClass(): string {
    switch (this.connectionStatus) {
      case 'connected': return 'status--connected';
      case 'connecting': return 'status--connecting';
      case 'error': return 'status--error';
      default: return 'status--disconnected';
    }
  }

  getStatusText(): string {
    switch (this.connectionStatus) {
      case 'connected': return 'Connected';
      case 'connecting': return 'Connecting...';
      case 'error': return 'Connection Error';
      default: return 'Disconnected';
    }
  }
}
