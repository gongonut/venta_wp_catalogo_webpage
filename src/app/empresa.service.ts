import { Injectable, inject, signal, WritableSignal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Empresa } from './interfaces'; // Importar desde el archivo central

@Injectable({
  providedIn: 'root'
})
export class EmpresaService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/empresas';

  // Señal para almacenar el estado de la empresa actual
  public currentEmpresa: WritableSignal<Empresa | null> = signal(null);

  getEmpresaPorCodigo(codigo: string): Observable<Empresa> {
    return this.http.get<Empresa>(`${this.apiUrl}/public/${codigo}`).pipe(
      tap(empresa => this.currentEmpresa.set(empresa)) // Actualiza la señal cuando se carga la empresa
    );
  }
}
