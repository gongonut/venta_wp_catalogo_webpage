import { Component, computed, inject, Signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { interval, Subject } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';
import { QRCodeComponent } from 'angularx-qrcode';

import { CartService } from './cart.service';
import { ModalService } from './modal.service';
import { EmpresaService } from './empresa.service';
import { ClientDataService } from './client-data.service';
import { Producto, CartItem } from './interfaces';

@Component({
  selector: 'app-shopping-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, QRCodeComponent],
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

      <button (click)="iniciarProcesoDePago()" class="w-full bg-blue-600 text-white font-bold py-3 px-6 rounded-lg mt-6 hover:bg-blue-700 transition-colors">
        Hacer Pedido
      </button>
    }

    <!-- Modal para datos del cliente -->
    @if (showClientForm) {
      <div class="modal-overlay">
        <div class="modal-content">
          <h3 class="text-xl font-bold mb-4">Completa tus datos</h3>
          <input type="text" [(ngModel)]="clientDataService.name" placeholder="Nombre completo" class="w-full p-2 border rounded mb-3">
          <input type="text" [(ngModel)]="clientDataService.phone" placeholder="Número de WhatsApp" class="w-full p-2 border rounded mb-4">
          <div class="flex justify-end gap-3">
            <button (click)="showClientForm = false" class="bg-gray-300 text-black py-2 px-4 rounded-lg hover:bg-gray-400">Cancelar</button>
            <button (click)="solicitarQr()" class="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700">Generar QR</button>
          </div>
        </div>
      </div>
    }

    <!-- Modal para mostrar QR -->
    @if (showQrCode) {
      <div class="modal-overlay">
        <div class="modal-content text-center">
          <h3 class="text-xl font-bold mb-2">Escanea para Pagar</h3>
          <p class="text-lg mb-4">Total: <strong>{{ totalPrice() | number:'1.2-2' }}</strong></p>
          
          <qrcode *ngIf="qrCodeContent" [qrdata]="qrCodeContent" [width]="256" [errorCorrectionLevel]="'M'"></qrcode>

          @if (!paymentConfirmed) {
            <div class="mt-4">
              <p class="text-gray-600">Esperando confirmación del pago...</p>
              <div class="spinner mx-auto mt-3"></div>
              <button (click)="resetState()" class="w-full bg-gray-300 text-black font-bold py-2 px-4 rounded-lg mt-4 hover:bg-gray-400">Cancelar</button>
            </div>
          } @else {
            <div class="mt-4 text-green-600">
              <p class="font-bold text-lg">¡Pago confirmado!</p>
              <p>Tu pedido ha sido realizado con éxito.</p>
              <button (click)="closeModalAndClearCart()" class="w-full bg-blue-600 text-white font-bold py-3 px-6 rounded-lg mt-6 hover:bg-blue-700">Aceptar</button>
            </div>
          }
          
          @if (bancolombiaUrl) {
            <a [href]="bancolombiaUrl" target="_blank" class="inline-block bg-yellow-400 text-black font-bold py-3 px-6 rounded-lg mt-4 hover:bg-yellow-500">
              Pagar con App Bancolombia
            </a>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1050;
    }
    .modal-content {
      background-color: white;
      padding: 20px;
      border-radius: 8px;
      width: 90%;
      max-width: 400px;
    }
    .spinner {
      border: 4px solid #f3f3f3;
      border-top: 4px solid #3498db;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `]
})
export class ShoppingCartComponent implements OnDestroy {
  public cartService = inject(CartService);
  public modalService = inject(ModalService);
  public clientDataService = inject(ClientDataService);
  private empresaService = inject(EmpresaService);
  private http = inject(HttpClient);

  public itemsEnCarrito: Signal<CartItem[]>;
  public totalItems: Signal<number>;
  public totalPrice: Signal<number>;
  private codigoEmpresa: string;
  private empresaId: string;

  showClientForm = false;
  showQrCode = false;
  qrCodeContent: string | null = null;
  paymentId: string | null = null;
  paymentConfirmed = false;
  bancolombiaUrl: string | null = null;

  private stopPolling = new Subject<void>();
  private apiUrl = 'http://localhost:3000';

  constructor() {
    const empresa = this.empresaService.currentEmpresa();
    this.codigoEmpresa = empresa?.code || '';
    this.empresaId = empresa?._id || ''; // Assuming _id is available
    this.itemsEnCarrito = this.cartService.getCarritoParaEmpresa(this.codigoEmpresa);
    
    this.totalItems = computed(() => this.itemsEnCarrito().reduce((acc, item) => acc + item.cantidad, 0));
    this.totalPrice = computed(() => this.itemsEnCarrito().reduce((acc, item) => acc + ((item.producto.precioVenta || 0) * item.cantidad), 0));
  }

  actualizarCantidad(sku: string, event: Event) {
    const input = event.target as HTMLInputElement;
    const cantidad = parseInt(input.value, 10);
    if (!isNaN(cantidad) && cantidad > 0) {
      this.cartService.actualizarCantidad(sku, cantidad, this.codigoEmpresa);
    } else {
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
      return min === max ? `$${min.toFixed(2)}` : `$${min.toFixed(2)} - $${max.toFixed(2)}`;
    }
    return producto.precioVenta ? `$${producto.precioVenta.toFixed(2)}` : 'No disponible';
  }

  iniciarProcesoDePago() {
    if (this.itemsEnCarrito().length > 0) {
      this.showClientForm = true;
    } else {
      alert('Tu carrito está vacío.');
    }
  }

  solicitarQr() {
    if (!this.clientDataService.name || !this.clientDataService.phone) {
      alert('Por favor, ingresa tu nombre y teléfono.');
      return;
    }

    const pedido = {
      cliente: { nombre: this.clientDataService.name, telefono: this.clientDataService.phone },
      items: this.itemsEnCarrito().map(item => ({
        id: item.producto.sku, // Ensure we send the SKU
        cantidad: item.cantidad,
      })),
    };

    this.http.post<any>(`${this.apiUrl}/payments/${this.empresaId}/qr`, pedido).subscribe({
      next: response => {
        this.qrCodeContent = response.qrString;
        this.paymentId = response.paymentId;
        this.bancolombiaUrl = response.qrString; // The URL for the button is the QR content itself
        this.showClientForm = false;
        this.showQrCode = true;
        this.paymentConfirmed = false;
        this.iniciarVerificacionPago();
      },
      error: err => {
        console.error('Error al generar el QR:', err);
        alert('Hubo un error al generar el código QR. Por favor, intenta de nuevo.');
      }
    });
  }

  iniciarVerificacionPago() {
    if (!this.paymentId) return;

    interval(5000).pipe(
      takeUntil(this.stopPolling),
      switchMap(() => this.http.get<any>(`${this.apiUrl}/payments/estado/${this.paymentId}`))
    ).subscribe(response => {
      if (response.estado === 'confirmado') { // Check response.estado
        this.stopPolling.next();
        this.paymentConfirmed = true;
      }
    });
  }

  closeModalAndClearCart() {
    this.showQrCode = false;
    this.cartService.limpiarCarrito(this.codigoEmpresa);
    this.resetState();
    this.modalService.close();
  }

  resetState() {
    this.showClientForm = false;
    this.showQrCode = false;
    this.qrCodeContent = null;
    this.paymentId = null;
    this.paymentConfirmed = false;
    this.bancolombiaUrl = null;
    this.stopPolling.next();
  }

  ngOnDestroy() {
    this.stopPolling.next();
    this.stopPolling.complete();
  }
}
