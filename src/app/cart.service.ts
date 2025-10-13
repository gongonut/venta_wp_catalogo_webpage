import { Injectable, signal, computed } from '@angular/core';
import { Producto } from './interfaces';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly _carritoPorEmpresa = signal<Map<string, Producto[]>>(new Map());
  private readonly _listaDeseosPorEmpresa = signal<Map<string, Producto[]>>(new Map());

  // --- Lógica de Carrito ---

  public agregarAlCarrito(producto: Producto, codigoEmpresa: string) {
    if (!codigoEmpresa) return;
    this._carritoPorEmpresa.update(currentMap => {
      const newMap = new Map(currentMap);
      const carrito = newMap.get(codigoEmpresa) || [];
      if (!carrito.some(p => p.sku === producto.sku)) {
        newMap.set(codigoEmpresa, [...carrito, producto]);
      }
      return newMap;
    });
  }

  public eliminarDelCarrito(producto: Producto, codigoEmpresa: string) {
    if (!codigoEmpresa) return;
    this._carritoPorEmpresa.update(currentMap => {
      const newMap = new Map(currentMap);
      const carrito = newMap.get(codigoEmpresa) || [];
      const nuevoCarrito = carrito.filter(p => p.sku !== producto.sku);
      newMap.set(codigoEmpresa, nuevoCarrito);
      return newMap;
    });
  }

  public getCarritoParaEmpresa(codigoEmpresa: string) {
    return computed(() => this._carritoPorEmpresa().get(codigoEmpresa) || []);
  }

  public isInCart(sku: string, codigoEmpresa: string): boolean {
    if (!codigoEmpresa) return false;
    const carrito = this._carritoPorEmpresa().get(codigoEmpresa) || [];
    return carrito.some(p => p.sku === sku);
  }

  // --- Lógica de Lista de Deseos ---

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
        totalCarrito: carrito.length,
        totalDeseos: lista.length
      };
    });
  }
}
