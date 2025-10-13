import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { EmpresaService } from './empresa.service';
import { CartService } from './cart.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col font-sans">
      
      <!-- Navbar Dinámico -->
      <nav class="bg-white shadow-lg p-4 sticky top-0 z-50 rounded-b-lg">
        <div class="container mx-auto flex flex-wrap justify-between items-center">
          
          <!-- Logo y Nombre de la Empresa -->
          <div class="flex items-center space-x-4">
            @if (empresa()) {
              <img [src]="empresa()!.logo" [alt]="empresa()!.nombre" class="h-10 rounded-lg shadow-md">
              <div>
                <h1 class="text-xl font-bold text-gray-800">{{ empresa()!.nombre }}</h1>
                <p class="text-sm text-gray-600">{{ empresa()!.saludoBienvenida }}</p>
              </div>
            }
          </div>
          
          <!-- Navegación (simplificada, el componente de catálogo maneja el resto) -->
          <div class="flex-grow flex justify-center space-x-6 mt-4 md:mt-0">
              <a href="javascript:void(0);" class="text-gray-600 hover:text-blue-600 transition-colors duration-200">
                Inicio
              </a>
              <a href="javascriptvoid(0);" class="text-gray-600 hover:text-blue-600 transition-colors duration-200">
                Categorías
              </a>
              <a href="javascript:void(0);" class="relative text-gray-600 hover:text-blue-600 transition-colors duration-200">
                <span class="material-icons">shopping_cart</span>
                @if (cartAndWishlistTotals()?.totalCarrito) {
                  <span class="absolute -top-1 -right-2 bg-red-500 text-white rounded-full text-xs w-4 h-4 flex items-center justify-center">
                    {{ cartAndWishlistTotals()?.totalCarrito }}
                  </span>
                }
              </a>
              <a href="javascript:void(0);" class="relative text-gray-600 hover:text-blue-600 transition-colors duration-200">
                <span class="material-icons">favorite_border</span>
                @if (cartAndWishlistTotals()?.totalDeseos) {
                  <span class="absolute -top-1 -right-2 bg-pink-500 text-white rounded-full text-xs w-4 h-4 flex items-center justify-center">
                    {{ cartAndWishlistTotals()?.totalDeseos }}
                  </span>
                }
              </a>
          </div>
        </div>
      </nav>

      <!-- El Router de Angular renderizará el CatalogComponent aquí -->
      <router-outlet></router-outlet>

      <!-- Footer Dinámico -->
      <footer class="bg-gray-800 text-gray-300 p-6 mt-auto rounded-t-lg">
        <div class="container mx-auto text-center">
          @if (empresa()) {
            <h3 class="font-bold text-white text-xl mb-2">Contacto: {{ empresa()!.nombre }}</h3>
            <p>Teléfono: {{ empresa()!.telefono }}</p>
            <p>WhatsApp: {{ empresa()!.whatsApp }}</p>
            <p>Email: {{ empresa()!.email }}</p>
            <p>Dirección: {{ empresa()!.direccion }}</p>
          } @else {
            <p class="text-sm">Información de contacto no disponible.</p>
          }
          <div class="mt-4 text-sm text-gray-500">
            © 2024 Aplicación E-commerce Multi-tenant. Todos los derechos reservados.
          </div>
        </div>
      </footer>

    </div>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100vh;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private empresaService = inject(EmpresaService);
  private cartService = inject(CartService);

  public empresa = this.empresaService.currentEmpresa.asReadonly();
  
  public cartAndWishlistTotals: Signal<{ totalCarrito: number; totalDeseos: number; } | undefined>;

  constructor() {
    this.cartAndWishlistTotals = computed(() => {
      const code = this.empresa()?.code;
      if (code) {
        return this.cartService.getComputedTotalForEmpresa(code)();
      }
      return { totalCarrito: 0, totalDeseos: 0 };
    });
  }
}


/*
cd "c:\Users\Juan Carlos\Documents\proyectos\venta-wp-catalogo\webpage-catalog"
ng serve --port 4203
*/