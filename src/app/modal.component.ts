import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalService } from './modal.service';
import { ShoppingCartComponent } from './shopping-cart.component';
import { WishlistComponent } from './wishlist.component';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule, ShoppingCartComponent, WishlistComponent],
  template: `
    @if (modalService.isOpen()) {
      <div class="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" (click)="modalService.close()">
        <div class="bg-white rounded-lg shadow-2xl p-6 w-full max-w-md" (click)="$event.stopPropagation()">
          <ng-container *ngComponentOutlet="modalService.component()!"></ng-container>
        </div>
      </div>
    }
  `
})
export class ModalComponent {
  public modalService = inject(ModalService);
}
