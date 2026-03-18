import { Component, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TillPaymentOptions } from '../../models/transaction.model';

interface PaymentOptionDisplay {
  value: TillPaymentOptions;
  label: string;
  icon: string;
  description: string;
}

@Component({
  selector: 'app-payment-option-selector',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payment-option-selector.component.html',
  styleUrl: './payment-option-selector.component.scss'
})
export class PaymentOptionSelectorComponent {
  @Input() selectedOption: TillPaymentOptions = TillPaymentOptions.CARD;
  @Output() optionSelected = new EventEmitter<TillPaymentOptions>();
  @Output() proceed = new EventEmitter<TillPaymentOptions>();
  @Output() cancel = new EventEmitter<void>();

  paymentOptions: PaymentOptionDisplay[] = [
    {
      value: TillPaymentOptions.CARD,
      label: 'Card',
      icon: 'card',
      description: 'Pay with debit or credit card'
    },
    {
      value: TillPaymentOptions.TRANSFER,
      label: 'Transfer',
      icon: 'transfer',
      description: 'Bank transfer payment'
    },
    {
      value: TillPaymentOptions.QR,
      label: 'QR Code',
      icon: 'qr',
      description: 'Scan QR code to pay'
    },
    {
      value: TillPaymentOptions.USSD,
      label: 'USSD',
      icon: 'ussd',
      description: 'Pay via USSD code'
    },
    {
      value: TillPaymentOptions.CASH,
      label: 'Cash',
      icon: 'cash',
      description: 'Pay with cash'
    },
    {
      value: TillPaymentOptions.PAYCODE,
      label: 'Paycode',
      icon: 'paycode',
      description: 'Use paycode for payment'
    }
  ];

  selectOption(option: TillPaymentOptions): void {
    this.selectedOption = option;
    this.optionSelected.emit(option);
  }

  onProceed(): void {
    this.proceed.emit(this.selectedOption);
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
