import { Component, inject, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from './cart.service';
import { ModalService } from './modal.service';
import { EmpresaService } from './empresa.service';
import { Producto } from './interfaces';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-2xl font-bold">Lista de Deseos</h2>
      <button (click)="modalService.close()" class="text-gray-500 hover:text-gray-800">
        <span class="material-icons">close</span>
      </button>
    </div>

    @if (itemsEnListaDeseos().length === 0) {
      <p class="text-center text-gray-500">Tu lista de deseos está vacía.</p>
    } @else {
      <div class="divide-y divide-gray-200">
        @for (item of itemsEnListaDeseos(); track item.sku) {
          <div class="flex items-center py-4">
            <img [src]="item.fotos && item.fotos.length > 0 ? item.fotos[0] : 'images/not_image.png'" 
                 [alt]="item.nombreCorto" class="w-16 h-16 object-cover rounded-md mr-4">
            <div class="flex-grow">
              <h3 class="font-semibold text-gray-800">{{ item.nombreCorto }}</h3>
              <p class="text-sm text-gray-600">{{ getPrecioMostrado(item) }}</p>
            </div>
            <div class="flex items-center">
              <button (click)="moverAlCarrito(item)" class="text-blue-500 hover:text-blue-700 mr-2">
                <span class="material-icons">add_shopping_cart</span>
              </button>
              <button (click)="eliminarDeListaDeseos(item)" class="text-red-500 hover:text-red-700">
                <span class="material-icons">delete</span>
              </button>
            </div>
          </div>
        }
      </div>
    }
  `
})
export class WishlistComponent {
  public cartService = inject(CartService);
  public modalService = inject(ModalService);
  private empresaService = inject(EmpresaService);

  public itemsEnListaDeseos: Signal<Producto[]>;

  constructor() {
    const codigoEmpresa = this.empresaService.currentEmpresa()?.code || '';
    this.itemsEnListaDeseos = this.cartService.getListaDeseosParaEmpresa(codigoEmpresa);
  }

  eliminarDeListaDeseos(producto: Producto) {
    const codigoEmpresa = this.empresaService.currentEmpresa()?.code || '';
    this.cartService.eliminarDeListaDeseos(producto, codigoEmpresa);
  }

  moverAlCarrito(producto: Producto) {
    const codigoEmpresa = this.empresaService.currentEmpresa()?.code || '';
    this.cartService.agregarAlCarrito(producto, codigoEmpresa);
    this.cartService.eliminarDeListaDeseos(producto, codigoEmpresa);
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
