import { Component, computed, inject, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from './cart.service';
import { ModalService } from './modal.service';
import { EmpresaService } from './empresa.service';
import { Producto, CartItem } from './interfaces';

@Component({
  selector: 'app-shopping-cart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-2xl font-bold">Carrito de Compras</h2>
      <button (click)="modalService.close()" class="text-gray-500 hover:text-gray-800">
        <span class="material-icons">close</span>
      </button>
    </div>

    @if (itemsEnCarrito().length === 0) {
      <p class="text-center text-gray-500">Tu carrito está vacío.</p>
    } @else {
      <div class="divide-y divide-gray-200">
        @for (item of itemsEnCarrito(); track item.producto.sku) {
          <div class="flex items-center py-4">
            <img [src]="item.producto.fotos && item.producto.fotos.length > 0 ? item.producto.fotos[0] : 'images/not_image.png'" 
                 [alt]="item.producto.nombreCorto" class="w-16 h-16 object-cover rounded-md mr-4">
            <div class="flex-grow">
              <h3 class="font-semibold text-gray-800">{{ item.producto.nombreCorto }}</h3>
              <p class="text-sm text-gray-600">{{ getPrecioMostrado(item.producto) }}</p>
            </div>
            <div class="flex items-center">
              <input 
                type="number" 
                [value]="item.cantidad" 
                (change)="actualizarCantidad(item.producto.sku, $event)"
                class="w-16 text-center border border-gray-300 rounded-md"
                min="1">
              <button (click)="eliminarDelCarrito(item.producto.sku)" class="text-red-500 hover:text-red-700 ml-4">
                <span class="material-icons">delete</span>
              </button>
            </div>
          </div>
        }
      </div>

      <div class="mt-6">
        <div class="flex justify-between font-bold text-lg">
          <span>Total Items:</span>
          <span>{{ totalItems() }}</span>
        </div>
        <div class="flex justify-between font-bold text-xl mt-2">
          <span>Total Price:</span>
          <span>{{ totalPrice() | number:'1.2-2' }}</span>
        </div>
      </div>

      <button class="w-full bg-blue-600 text-white font-bold py-3 px-6 rounded-lg mt-6 hover:bg-blue-700 transition-colors">
        Hacer Pedido
      </button>
    }
  `
})
export class ShoppingCartComponent {
  public cartService = inject(CartService);
  public modalService = inject(ModalService);
  private empresaService = inject(EmpresaService);

  public itemsEnCarrito: Signal<CartItem[]>;
  public totalItems: Signal<number>;
  public totalPrice: Signal<number>;

  private codigoEmpresa: string;

  constructor() {
    this.codigoEmpresa = this.empresaService.currentEmpresa()?.code || '';
    this.itemsEnCarrito = this.cartService.getCarritoParaEmpresa(this.codigoEmpresa);
    
    this.totalItems = computed(() => {
      return this.itemsEnCarrito().reduce((acc, item) => acc + item.cantidad, 0);
    });

    this.totalPrice = computed(() => {
      return this.itemsEnCarrito().reduce((acc, item) => {
        const precio = item.producto.precioVenta || 0;
        return acc + (precio * item.cantidad);
      }, 0);
    });
  }

  actualizarCantidad(sku: string, event: Event) {
    const input = event.target as HTMLInputElement;
    const cantidad = parseInt(input.value, 10);
    if (!isNaN(cantidad) && cantidad > 0) {
      this.cartService.actualizarCantidad(sku, cantidad, this.codigoEmpresa);
    } else {
      // Si la cantidad no es válida, restaurar el valor anterior o manejar el error
      input.value = this.itemsEnCarrito().find(item => item.producto.sku === sku)?.cantidad.toString() || '1';
    }
  }

  eliminarDelCarrito(sku: string) {
    this.cartService.eliminarDelCarrito(sku, this.codigoEmpresa);
  }

  getPrecioMostrado(producto: Producto): string {
    if (producto.presentacion && producto.presentacion.size > 0) {
      const precios = Array.from(producto.presentacion.values()).map(p => p.precioventa);
      const min = Math.min(...precios);
      const max = Math.max(...precios);
      if (min === max) return `$${min.toFixed(2)}`;
      return `$${min.toFixed(2)} - $${max.toFixed(2)}`;
    }
    if (producto.precioVenta) {
      return `$${producto.precioVenta.toFixed(2)}`;
    }
    return 'No disponible';
  }
}