import { ChangeDetectionStrategy, Component, computed, signal, effect, inject, WritableSignal, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { EmpresaService } from './empresa.service';
import { CartService } from './cart.service';
import { Empresa, Producto, Presentacion } from './interfaces';
import { FilterStateService } from './filter-state.service';
import { RouteStateService } from './route-state.service';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <main class="container mx-auto p-6 flex-grow">
        @switch (currentRoute()) {
          @case('home') {
            @if (empresa()) {
              <div class="flex flex-wrap justify-center gap-6">
                @for (producto of filteredProducts(); track producto.sku) {
                  <div class="bg-gray-100 shadow-md overflow-hidden flex flex-col" style="width: 12rem; height: 18rem;"> <!-- Ratio 4:6 -->
                    <button (click)="navigateTo(empresa()?.code ?? '', 'product-detail', producto.sku)" class="aspect-square w-full block">
                      <img [src]="producto.fotos && producto.fotos.length > 0 ? producto.fotos[0] : 'images/not_image.png'" [alt]="producto.nombreCorto" class="w-full h-full object-cover">
                    </button>
                    <div class="p-2 flex flex-col flex-grow justify-between">
                      <h3 class="font-semibold text-xs text-gray-700">{{ producto.nombreCorto }}</h3>
                      <div class="flex justify-between items-center">
                        <p class="text-sm font-bold text-gray-800">{{ getPrecioMostrado(producto) }}</p>
                        <button (click)="agregarAlCarrito(producto)"
                                [disabled]="isInCart(producto.sku)"
                                class="p-1 rounded-full transition-colors duration-200"
                                [class.bg-green-500]="isInCart(producto.sku)"
                                [class.text-white]="isInCart(producto.sku)"
                                [class.bg-gray-300]="!isInCart(producto.sku)"
                                [class.text-gray-800]="!isInCart(producto.sku)"
                                [class.hover:bg-gray-400]="!isInCart(producto.sku)">
                          <span class="material-icons" style="font-size: 1rem;">
                             {{ isInCart(producto.sku) ? 'check' : 'add_shopping_cart' }}
                          </span>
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
              <div class="bg-white shadow-lg p-8 flex flex-col md:flex-row gap-8">
                <div class="w-full md:w-1/2">
                  <div class="relative">
                    <img [src]="(productoSeleccionado()!.fotos && productoSeleccionado()!.fotos.length > 0 ? productoSeleccionado()!.fotos[imagenSeleccionadaIndex()] : 'images/not_image.png')" [alt]="productoSeleccionado()!.nombreLargo || productoSeleccionado()!.nombreCorto" class="w-full object-cover shadow-md">
                    @if (productoSeleccionado()!.fotos && productoSeleccionado()!.fotos.length > 1) {
                      <button (click)="imagenAnterior()" class="absolute top-1/2 left-2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2">
                        &#10094;
                      </button>
                      <button (click)="siguienteImagen()" class="absolute top-1/2 right-2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2">
                        &#10095;
                      </button>
                    }
                  </div>
                  @if (productoSeleccionado()!.fotos && productoSeleccionado()!.fotos.length > 1) {
                    <div class="flex gap-2 mt-4 overflow-x-auto">
                      @for (foto of productoSeleccionado()!.fotos; track $index) {
                        <button (click)="seleccionarImagen($index)" class="w-20 h-20 flex-shrink-0">
                          <img [src]="foto" [alt]="'Miniatura ' + ($index + 1)" class="w-full h-full object-cover" [class.border-2]="imagenSeleccionadaIndex() === $index" [class.border-blue-500]="imagenSeleccionadaIndex() === $index">
                        </button>
                      }
                    </div>
                  }
                </div>
                <div class="md:w-1/2">
                  <h1 class="text-xl font-bold text-black">{{ productoSeleccionado()!.nombreCorto || productoSeleccionado()!.nombreCorto }}</h1>
                  <h1 class="text-gray-900">{{ productoSeleccionado()!.nombreLargo || productoSeleccionado()!.nombreCorto }}</h1>
                                    
                  <!-- Lógica de Precios y Presentaciones Actualizada -->
                  @if (productoSeleccionado()!.presentacion && getPresentacionesArray(productoSeleccionado()!).length > 0) {
                    <div class="mt-6">
                      <h3 class="text-xl font-semibold">Presentaciones:</h3>
                      <div class="border-t border-gray-200 mt-2 pt-2">
                        @for (pres of getPresentacionesArray(productoSeleccionado()!); track $index) {
                          <div class="flex justify-between items-center py-2">
                            <span class="text-gray-700">{{ pres.nombre }}</span>
                            <div class="flex items-center gap-4">
                                <span class="font-semibold text-gray-900">$ {{ pres.valor.precioventa.toFixed(2) }}</span>
                                <button (click)="agregarPresentacionAlCarrito(productoSeleccionado()!, pres)"
                                        [disabled]="isPresentationInCart(productoSeleccionado()!.sku, pres.nombre)"
                                        class="p-1 rounded-full transition-colors duration-200"
                                        [class.bg-green-500]="isPresentationInCart(productoSeleccionado()!.sku, pres.nombre)"
                                        [class.text-white]="isPresentationInCart(productoSeleccionado()!.sku, pres.nombre)"
                                        [class.bg-gray-300]="!isPresentationInCart(productoSeleccionado()!.sku, pres.nombre)"
                                        [class.text-gray-800]="!isPresentationInCart(productoSeleccionado()!.sku, pres.nombre)"
                                        [class.hover:bg-gray-400]="!isPresentationInCart(productoSeleccionado()!.sku, pres.nombre)">
                                  <span class="material-icons" style="font-size: 1rem;">
                                     {{ isPresentationInCart(productoSeleccionado()!.sku, pres.nombre) ? 'check' : 'add_shopping_cart' }}
                                  </span>
                                </button>
                            </div>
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
                    @if (!productoSeleccionado()!.presentacion || getPresentacionesArray(productoSeleccionado()!).length === 0) {
                      <button (click)="agregarAlCarrito(productoSeleccionado()!)"
                              [disabled]="isInCart(productoSeleccionado()!.sku)"
                              class="font-bold py-3 px-6 rounded-lg shadow-lg transition-colors duration-200 flex-grow flex items-center justify-center"
                              [class.bg-green-500]="isInCart(productoSeleccionado()!.sku)"
                              [class.text-white]="isInCart(productoSeleccionado()!.sku)"
                              [class.bg-blue-500]="!isInCart(productoSeleccionado()!.sku)"
                              [class.hover:bg-blue-700]="!isInCart(productoSeleccionado()!.sku)">
                        <span class="material-icons">
                          {{ isInCart(productoSeleccionado()!.sku) ? 'check' : 'add_shopping_cart' }}
                        </span>
                      </button>
                    }
                    <button (click)="agregarAListaDeseos(productoSeleccionado()!)"
                            [disabled]="isInWishlist(productoSeleccionado()!.sku)"
                            class="font-bold py-3 px-6 rounded-lg shadow-lg transition-colors duration-200 flex-grow flex items-center justify-center"
                            [class.bg-pink-500]="isInWishlist(productoSeleccionado()!.sku)"
                            [class.text-white]="isInWishlist(productoSeleccionado()!.sku)"
                            [class.bg-gray-200]="!isInWishlist(productoSeleccionado()!.sku)"
                            [class.text-gray-800]="!isInWishlist(productoSeleccionado()!.sku)"
                            [class.hover:bg-gray-300]="!isInWishlist(productoSeleccionado()!.sku)">
                      <span class="material-icons">
                        {{ isInWishlist(productoSeleccionado()!.sku) ? 'favorite' : 'favorite_border' }}
                      </span>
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
                  <div class="flex items-center bg-white p-4 shadow-md">
                    <img [src]="item.fotos && item.fotos.length > 0 ? item.fotos[0] : 'images/not_image.png'" [alt]="item.nombreLargo || item.nombreCorto" class="w-20 h-20 object-cover mr-4">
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
                  <div class="flex items-center bg-white p-4 shadow-md">
                    <img [src]="item.fotos && item.fotos.length > 0 ? item.fotos[0] : 'images/not_image.png'" [alt]="item.nombreLargo || item.nombreCorto" class="w-20 h-20 object-cover mr-4">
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
  private cartService = inject(CartService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private filterStateService = inject(FilterStateService);
  private routeStateService = inject(RouteStateService);

  public empresa: WritableSignal<Empresa | null> = signal(null);

  public readonly currentRoute = signal('home');
  public readonly skuProducto = signal<string | null>(null);
  public imagenSeleccionadaIndex = signal(0);

  public itemsEnCarrito: Signal<Producto[]>;
  public itemsEnListaDeseos: Signal<Producto[]>;

  public readonly filteredProducts = computed(() => {
    const category = this.filterStateService.selectedCategory();
    const prods = this.empresa()?.productos ?? [];
    if (!category) {
      return prods;
    }
    return prods.filter(p => p.categoria === category);
  });

  constructor() {
    this.itemsEnCarrito = signal([]);
    this.itemsEnListaDeseos = signal([]);

    this.route.paramMap.subscribe(params => {
      const codigo = params.get('codigo');
      const page = params.get('page') || 'home';
      const sku = params.get('sku');

      this.currentRoute.set(page);
      this.skuProducto.set(sku);

      this.routeStateService.isProductDetail.set(page === 'product-detail');

      if (codigo) {
        this.cargarEmpresa(codigo);
      }
    });

    effect(() => {
      this.productoSeleccionado(); // Dependencia
      this.imagenSeleccionadaIndex.set(0); // Resetear index al cambiar de producto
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

  // --- Lógica de Estado de UI ---
  public isInCart(sku: string): boolean {
    const codigo = this.empresa()?.code;
    return this.cartService.isInCart(sku, codigo || '');
  }

  public isInWishlist(sku: string): boolean {
    const codigo = this.empresa()?.code;
    return this.cartService.isInWishlist(sku, codigo || '');
  }

  // --- Lógica de Galería ---
  seleccionarImagen(index: number): void {
    this.imagenSeleccionadaIndex.set(index);
  }

  imagenAnterior(): void {
    const totalFotos = this.productoSeleccionado()?.fotos?.length ?? 0;
    if (totalFotos > 1) {
      this.imagenSeleccionadaIndex.update(i => (i === 0 ? totalFotos - 1 : i - 1));
    }
  }

  siguienteImagen(): void {
    const totalFotos = this.productoSeleccionado()?.fotos?.length ?? 0;
    if (totalFotos > 1) {
      this.imagenSeleccionadaIndex.update(i => (i + 1) % totalFotos);
    }
  }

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

  public isPresentationInCart(productoSku: string, presentacionNombre: string): boolean {
    const compositeSku = `${productoSku}-${presentacionNombre}`;
    const codigo = this.empresa()?.code;
    return this.cartService.isInCart(compositeSku, codigo || '');
  }

  public agregarPresentacionAlCarrito(producto: Producto, presentacion: {nombre: string, valor: Presentacion}) {
    const codigo = this.empresa()?.code;
    if (codigo) {
      const productoPresentacion: Producto = {
        ...producto,
        sku: `${producto.sku}-${presentacion.nombre}`,
        nombreCorto: `${producto.nombreCorto} (${presentacion.nombre})`,
        nombreLargo: `${producto.nombreLargo} (${presentacion.nombre})`,
        precioVenta: presentacion.valor.precioventa,
        existencia: presentacion.valor.existencia,
        presentacion: undefined, // Evita presentaciones anidadas
        fotos: producto.fotos,
      };
      this.cartService.agregarAlCarrito(productoPresentacion, codigo);
    }
  }

  public agregarAlCarrito(producto: Producto) {
    const codigo = this.empresa()?.code;
    if (codigo) {
      this.cartService.agregarAlCarrito(producto, codigo);
    }
  }

  public eliminarDelCarrito(producto: Producto) {
    const codigo = this.empresa()?.code;
    if (codigo) {
      this.cartService.eliminarDelCarrito(producto.sku, codigo);
    }
  }

  public agregarAListaDeseos(producto: Producto) {
    const codigo = this.empresa()?.code;
    if (codigo) {
      this.cartService.agregarAListaDeseos(producto, codigo);
    }
  }

  public eliminarDeListaDeseos(producto: Producto) {
    const codigo = this.empresa()?.code;
    if (codigo) {
      this.cartService.eliminarDeListaDeseos(producto, codigo);
    }
  }
}

