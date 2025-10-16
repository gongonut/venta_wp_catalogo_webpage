import { Injectable, signal, computed } from '@angular/core';
import { Producto, CartItem } from './interfaces';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly cartStorageKey = 'app_cart_data';
  private readonly wishlistStorageKey = 'app_wishlist_data';

  private readonly _carritoPorEmpresa = signal<Map<string, CartItem[]>>(new Map());
  private readonly _listaDeseosPorEmpresa = signal<Map<string, Producto[]>>(new Map());

  constructor() {
    this.loadStateFromLocalStorage();
  }

  // --- Métodos de Persistencia ---

  private saveStateToLocalStorage() {
    try {
      const cartData = JSON.stringify(Array.from(this._carritoPorEmpresa().entries()));
      const wishlistData = JSON.stringify(Array.from(this._listaDeseosPorEmpresa().entries()));
      localStorage.setItem(this.cartStorageKey, cartData);
      localStorage.setItem(this.wishlistStorageKey, wishlistData);
    } catch (e) {
      console.error('Error saving state to localStorage', e);
    }
  }

  private loadStateFromLocalStorage() {
    try {
      const cartData = localStorage.getItem(this.cartStorageKey);
      const wishlistData = localStorage.getItem(this.wishlistStorageKey);

      if (cartData) {
        this._carritoPorEmpresa.set(new Map(JSON.parse(cartData)));
      }
      if (wishlistData) {
        this._listaDeseosPorEmpresa.set(new Map(JSON.parse(wishlistData)));
      }
    } catch (e) {
      console.error('Error loading state from localStorage', e);
    }
  }


  // --- Lógica de Carrito ---

  public agregarAlCarrito(producto: Producto, codigoEmpresa: string) {
    if (!codigoEmpresa) return;
    this._carritoPorEmpresa.update(currentMap => {
      const newMap = new Map(currentMap);
      const carrito = newMap.get(codigoEmpresa) || [];
      const itemIndex = carrito.findIndex(item => item.producto.sku === producto.sku);

      if (itemIndex > -1) {
        // El producto ya está en el carrito, incrementa la cantidad
        const updatedItem = { ...carrito[itemIndex], cantidad: carrito[itemIndex].cantidad + 1 };
        const nuevoCarrito = [...carrito];
        nuevoCarrito[itemIndex] = updatedItem;
        newMap.set(codigoEmpresa, nuevoCarrito);
      } else {
        // El producto no está en el carrito, agrégalo con cantidad 1
        newMap.set(codigoEmpresa, [...carrito, { producto: producto, cantidad: 1 }]);
      }
      return newMap;
    });
    this.saveStateToLocalStorage();
  }

  public actualizarCantidad(sku: string, cantidad: number, codigoEmpresa: string) {
    if (!codigoEmpresa) return;
    this._carritoPorEmpresa.update(currentMap => {
      const newMap = new Map(currentMap);
      const carrito = newMap.get(codigoEmpresa) || [];
      const itemIndex = carrito.findIndex(item => item.producto.sku === sku);

      if (itemIndex > -1) {
        if (cantidad > 0) {
          const updatedItem = { ...carrito[itemIndex], cantidad: cantidad };
          const nuevoCarrito = [...carrito];
          nuevoCarrito[itemIndex] = updatedItem;
          newMap.set(codigoEmpresa, nuevoCarrito);
        } else {
          // Si la cantidad es 0 o menos, elimina el item
          const nuevoCarrito = carrito.filter(item => item.producto.sku !== sku);
          newMap.set(codigoEmpresa, nuevoCarrito);
        }
      }
      return newMap;
    });
    this.saveStateToLocalStorage();
  }

  public eliminarDelCarrito(sku: string, codigoEmpresa: string) {
    if (!codigoEmpresa) return;
    this._carritoPorEmpresa.update(currentMap => {
      const newMap = new Map(currentMap);
      const carrito = newMap.get(codigoEmpresa) || [];
      const nuevoCarrito = carrito.filter(p => p.producto.sku !== sku);
      newMap.set(codigoEmpresa, nuevoCarrito);
      return newMap;
    });
    this.saveStateToLocalStorage();
  }

  public limpiarCarrito(codigoEmpresa: string) {
    if (!codigoEmpresa) return;
    this._carritoPorEmpresa.update(currentMap => {
      const newMap = new Map(currentMap);
      newMap.set(codigoEmpresa, []);
      return newMap;
    });
    this.saveStateToLocalStorage();
  }

  public getCarritoParaEmpresa(codigoEmpresa: string) {
    return computed(() => this._carritoPorEmpresa().get(codigoEmpresa) || []);
  }

  public isInCart(sku: string, codigoEmpresa: string): boolean {
    if (!codigoEmpresa) return false;
    const carrito = this._carritoPorEmpresa().get(codigoEmpresa) || [];
    return carrito.some(p => p.producto.sku === sku);
  }

  // --- Lógica de Lista de Deseos (sin cambios) ---

  public agregarAListaDeseos(producto: Producto, codigoEmpresa: string) {
    if (!codigoEmpresa) return;
    this._listaDeseosPorEmpresa.update(currentMap => {
      const newMap = new Map(currentMap);
      const lista = newMap.get(codigoEmpresa) || [];
      if (!lista.some(p => p.sku === producto.sku)) {
        newMap.set(codigoEmpresa, [...lista, producto]);
      }
      return newMap;
    });
    this.saveStateToLocalStorage();
  }

  public eliminarDeListaDeseos(producto: Producto, codigoEmpresa: string) {
    if (!codigoEmpresa) return;
    this._listaDeseosPorEmpresa.update(currentMap => {
      const newMap = new Map(currentMap);
      const lista = newMap.get(codigoEmpresa) || [];
      const nuevaLista = lista.filter(p => p.sku !== producto.sku);
      newMap.set(codigoEmpresa, nuevaLista);
      return newMap;
    });
    this.saveStateToLocalStorage();
  }

  public getListaDeseosParaEmpresa(codigoEmpresa: string) {
    return computed(() => this._listaDeseosPorEmpresa().get(codigoEmpresa) || []);
  }

  public isInWishlist(sku: string, codigoEmpresa: string): boolean {
    if (!codigoEmpresa) return false;
    const lista = this._listaDeseosPorEmpresa().get(codigoEmpresa) || [];
    return lista.some(p => p.sku === sku);
  }

  // --- Computed Totals for Navbar ---
  public getComputedTotalForEmpresa(codigoEmpresa: string) {
    return computed(() => {
      const carrito = this._carritoPorEmpresa().get(codigoEmpresa) || [];
      const lista = this._listaDeseosPorEmpresa().get(codigoEmpresa) || [];
      return {
        totalCarrito: carrito.reduce((sum, item) => sum + item.cantidad, 0),
        totalDeseos: lista.length
      };
    });
  }
}