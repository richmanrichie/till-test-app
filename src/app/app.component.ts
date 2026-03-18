import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PosLayoutComponent } from './components/pos-layout/pos-layout.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, PosLayoutComponent],
  template: `<app-pos-layout></app-pos-layout>`,
  styles: [`
    :host {
      display: block;
      height: 100vh;
    }
  `]
})
export class AppComponent {
  title = 'Interswitch POS';
}
