import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Cart, CartItem } from '../../models/product.model';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})
export class CartComponent implements OnInit, OnDestroy {
  @Output() checkout = new EventEmitter<void>();

  cart: Cart = { items: [], total: 0, itemCount: 0 };

  private destroy$ = new Subject<void>();

  constructor(private cartService: CartService) {}

  ngOnInit(): void {
    this.cartService.getCart()
      .pipe(takeUntil(this.destroy$))
      .subscribe(cart => {
        this.cart = cart;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  incrementQuantity(item: CartItem): void {
    this.cartService.incrementQuantity(item.product.id);
  }

  decrementQuantity(item: CartItem): void {
    this.cartService.decrementQuantity(item.product.id);
  }

  removeItem(item: CartItem): void {
    this.cartService.removeFromCart(item.product.id);
  }

  clearCart(): void {
    this.cartService.clearCart();
  }

  onCheckout(): void {
    if (this.cart.items.length > 0) {
      this.checkout.emit();
    }
  }

  trackByItemId(index: number, item: CartItem): string {
    return item.product.id;
  }
}
