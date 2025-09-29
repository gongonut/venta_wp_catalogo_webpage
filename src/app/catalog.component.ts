import { ChangeDetectionStrategy, Component, computed, signal, effect, inject, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { EmpresaService } from './empresa.service';

import { Empresa, Producto, Presentacion } from './interfaces'; // Importar desde el archivo central

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <main class="container mx-auto p-6 flex-grow">
        @switch (currentRoute()) {
          @case('home') {
            @if (empresa()) {
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                @for (producto of empresa()!.productos; track producto.sku) {
                  <div class="bg-white rounded-xl shadow-lg overflow-hidden transition-transform transform hover:scale-105">
                    <img [src]="producto.fotos && producto.fotos.length > 0 ? producto.fotos[0] : ''" [alt]="producto.nombreLargo || producto.nombreCorto" class="w-full h-48 object-cover rounded-t-xl">
                    <div class="p-4">
                      <h3 class="font-bold text-lg text-gray-900">{{ producto.nombreCorto }}</h3>
                      <p class="text-gray-600 mt-2">{{ producto.descripcion }}</p>
                      <!-- Lógica de Precio Actualizada -->
                      <p class="text-xl font-semibold text-blue-600 mt-4">{{ getPrecioMostrado(producto) }}</p>
                      <div class="flex justify-between items-center mt-4">
                        <button (click)="navigateTo(empresa()?.code ?? '', 'product-detail', producto.sku)"
                                class="bg-blue-500 text-white font-bold py-2 px-4 rounded-full hover:bg-blue-700 transition-colors duration-200 text-sm">
                          Ver Detalle
                        </button>
                        <button (click)="agregarAlCarrito(producto)"
                                class="bg-gray-200 text-gray-800 font-bold py-2 px-2 rounded-full hover:bg-gray-300 transition-colors duration-200 text-sm">
                          <span class="material-icons">add_shopping_cart</span>
                        </button>
                      </div>
                    </div>
                  </div>
                }
              </div>
            } @else {
              <div class="text-center text-gray-600 p-8">
                <h2 class="text-2xl font-bold">Cargando datos de la empresa...</h2>
              </div>
            }
          }
          @case('product-detail') {
            @if (productoSeleccionado()) {
              <div class="bg-white rounded-xl shadow-lg p-8 flex flex-col md:flex-row gap-8">
                <img [src]="productoSeleccionado()!.fotos && productoSeleccionado()!.fotos.length > 0 ? productoSeleccionado()!.fotos[0] : ''" [alt]="productoSeleccionado()!.nombreLargo || productoSeleccionado()!.nombreCorto" class="w-full md:w-1/2 rounded-lg shadow-md">
                <div class="md:w-1/2">
                  <h1 class="text-3xl font-bold text-gray-900">{{ productoSeleccionado()!.nombreLargo || productoSeleccionado()!.nombreCorto }}</h1>
                  <p class="text-gray-600 mt-2 text-lg">{{ productoSeleccionado()!.descripcion }}</p>
                  
                  <!-- Lógica de Precios y Presentaciones Actualizada -->
                  @if (productoSeleccionado()!.presentacion && getPresentacionesArray(productoSeleccionado()!).length > 0) {
                    <div class="mt-6">
                      <h3 class="text-xl font-semibold">Presentaciones:</h3>
                      <div class="border-t border-gray-200 mt-2 pt-2">
                        @for (pres of getPresentacionesArray(productoSeleccionado()!); track $index) {
                          <div class="flex justify-between items-center py-2">
                            <span class="text-gray-700">{{ pres.nombre }}</span>
                            <span class="font-semibold text-gray-900">$ {{ pres.valor.precioventa?.toFixed(2) ?? 'No disponible' }}</span>
                            <span class="text-sm text-gray-500">(Stock: {{ pres.valor.existencia }})</span>
                          </div>
                        }
                      </div>
                    </div>
                  } @else if (productoSeleccionado()!.precioVenta) {
                    <p class="text-3xl font-bold text-blue-600 mt-4">$ {{ productoSeleccionado()!.precioVenta!.toFixed(2) }}</p>
                    @if(productoSeleccionado()!.existencia) {
                        <p class="text-gray-600 mt-2">Stock: {{ productoSeleccionado()!.existencia }}</p>
                    }
                  }

                  
                  
                  <div class="flex flex-col sm:flex-row gap-4 mt-8">
                    <button (click)="agregarAlCarrito(productoSeleccionado()!)"
                            class="bg-blue-500 text-white font-bold py-3 px-6 rounded-full shadow-lg hover:bg-blue-700 transition-colors duration-200 flex-grow flex items-center justify-center">
                      <span class="material-icons">add_shopping_cart</span>
                    </button>
                    <button (click)="agregarAListaDeseos(productoSeleccionado()!)"
                            class="bg-gray-200 text-gray-800 font-bold py-3 px-6 rounded-full shadow-lg hover:bg-gray-300 transition-colors duration-200 flex-grow flex items-center justify-center">
                      <span class="material-icons">favorite</span>
                    </button>
                  </div>
                </div>
              </div>
            } @else {
              <div class="text-center text-red-600 p-8">
                <h2 class="text-2xl font-bold">Producto no encontrado.</h2>
              </div>
            }
          }
          @case('cart') {
            <h2 class="text-3xl font-bold text-gray-800 mb-6">Tu carrito de compras</h2>
            @if (itemsEnCarrito().length === 0) {
              <p class="text-gray-600 text-center">Tu carrito está vacío.</p>
            } @else {
              <div class="space-y-4">
                @for (item of itemsEnCarrito(); track item.sku) {
                  <div class="flex items-center bg-white p-4 rounded-xl shadow-md">
                    <img [src]="item.fotos && item.fotos.length > 0 ? item.fotos[0] : ''" [alt]="item.nombreLargo || item.nombreCorto" class="w-20 h-20 object-cover rounded-lg mr-4">
                    <div class="flex-grow">
                      <h3 class="font-bold text-lg">{{ item.nombreLargo || item.nombreCorto }}</h3>
                      <p class="text-gray-600">{{ getPrecioMostrado(item) }}</p>
                    </div>
                    <button (click)="eliminarDelCarrito(item)"
                            class="text-red-500 hover:text-red-700 transition-colors duration-200">
                      Eliminar
                    </button>
                  </div>
                }
              </div>
            }
          }
          @case('wishlist') {
             <h2 class="text-3xl font-bold text-gray-800 mb-6">Tu lista de deseos</h2>
            @if (itemsEnListaDeseos().length === 0) {
              <p class="text-gray-600 text-center">Tu lista de deseos está vacía.</p>
            } @else {
              <div class="space-y-4">
                @for (item of itemsEnListaDeseos(); track item.sku) {
                  <div class="flex items-center bg-white p-4 rounded-xl shadow-md">
                    <img [src]="item.fotos && item.fotos.length > 0 ? item.fotos[0] : ''" [alt]="item.nombreLargo || item.nombreCorto" class="w-20 h-20 object-cover rounded-lg mr-4">
                    <div class="flex-grow">
                      <h3 class="font-bold text-lg">{{ item.nombreLargo || item.nombreCorto }}</h3>
                      <p class="text-gray-600">{{ getPrecioMostrado(item) }}</p>
                    </div>
                    <button (click)="eliminarDeListaDeseos(item)"
                            class="text-red-500 hover:text-red-700 transition-colors duration-200">
                      Eliminar
                    </button>
                  </div>
                }
              </div>
            }
          }
          @default {
            <div class="text-center text-red-600 p-8">
              <h2 class="text-2xl font-bold">Página no encontrada.</h2>
            </div>
          }
        }
      </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogComponent {
  private empresaService = inject(EmpresaService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  public empresa: WritableSignal<Empresa | null> = signal(null);
  
  private readonly _carritoPorEmpresa = new Map<string, Producto[]>();
  private readonly _listaDeseosPorEmpresa = new Map<string, Producto[]>();

  public readonly currentRoute = signal('home');
  public readonly skuProducto = signal<string | null>(null);

  constructor() {
    this.route.paramMap.subscribe(params => {
      const codigo = params.get('codigo');
      const page = params.get('page') || 'home';
      const sku = params.get('sku');

      this.currentRoute.set(page);
      this.skuProducto.set(sku);

      if (codigo) {
        this.cargarEmpresa(codigo);
      }
    });
  }

  private cargarEmpresa(codigo: string) {
    this.empresaService.getEmpresaPorCodigo(codigo).subscribe({
      next: (data) => {
        // El backend devuelve el Map de presentación como un objeto, hay que convertirlo
        data.productos.forEach(p => {
            if (p.presentacion) {
                p.presentacion = new Map(Object.entries(p.presentacion));
            }
        });
        this.empresa.set(data);
      },
      error: (err) => {
        console.error('Error al cargar la empresa:', err);
        this.empresa.set(null);
      }
    });
  }

  public readonly productoSeleccionado = computed(() => {
    const empresaActual = this.empresa();
    const sku = this.skuProducto();
    if (empresaActual && sku) {
      return empresaActual.productos.find(p => p.sku === sku);
    }
    return null;
  });

  public readonly itemsEnCarrito = computed(() => {
    const codigo = this.empresa()?.code;
    return codigo ? this._carritoPorEmpresa.get(codigo) || [] : [];
  });

  public readonly itemsEnListaDeseos = computed(() => {
    const codigo = this.empresa()?.code;
    return codigo ? this._listaDeseosPorEmpresa.get(codigo) || [] : [];
  });

  // --- Lógica de Navegación y Precios ---

  public navigateTo(codigoEmpresa: string, ruta: string, sku?: string) {
    const commands = [codigoEmpresa, ruta];
    if (sku) {
      commands.push(sku);
    }
    this.router.navigate(commands);
  }

  public getPrecioMostrado(producto: Producto): string {
    if (producto.presentacion && producto.presentacion.size > 0) {
      const precios = Array.from(producto.presentacion.values()).map(p => p.precioventa);
      const min = Math.min(...precios);
      const max = Math.max(...precios);

      if (min === max) {
        return `${min.toFixed(2)}`;
      }
      return `${min.toFixed(2)} - ${max.toFixed(2)}`;
    }
    if (producto.precioVenta) {
      return `${producto.precioVenta.toFixed(2)}`;
    }
    return 'No disponible';
  }

  public getPresentacionesArray(producto: Producto): {nombre: string, valor: Presentacion}[] {
    if (!producto.presentacion) return [];
    return Array.from(producto.presentacion.entries()).map(([nombre, valor]) => ({ nombre, valor }));
  }

  // --- Lógica de Carrito y Lista de Deseos ---

  public agregarAlCarrito(producto: Producto) {
    const codigo = this.empresa()?.code;
    if (codigo) {
      let carrito = this._carritoPorEmpresa.get(codigo) || [];
      this._carritoPorEmpresa.set(codigo, [...carrito, producto]);
    }
  }

  public eliminarDelCarrito(producto: Producto) {
    const codigo = this.empresa()?.code;
    if (codigo) {
      let carrito = this._carritoPorEmpresa.get(codigo) || [];
      const index = carrito.findIndex(p => p._id === producto.id);
      if (index !== -1) {
        carrito.splice(index, 1);
        this._carritoPorEmpresa.set(codigo, [...carrito]);
      }
    }
  }

  public agregarAListaDeseos(producto: Producto) {
    const codigo = this.empresa()?.code;
    if (codigo) {
      let lista = this._listaDeseosPorEmpresa.get(codigo) || [];
      if (!lista.some(p => p._id === producto.id)) {
        this._listaDeseosPorEmpresa.set(codigo, [...lista, producto]);
      }
    }
  }

  public eliminarDeListaDeseos(producto: Producto) {
    const codigo = this.empresa()?.code;
    if (codigo) {
      let lista = this._listaDeseosPorEmpresa.get(codigo) || [];
      const index = lista.findIndex(p => p._id === producto.id);
      if (index !== -1) {
        lista.splice(index, 1);
        this._listaDeseosPorEmpresa.set(codigo, [...lista]);
      }
    }
  }
}
