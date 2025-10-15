import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class RouteStateService {
  public isProductDetail = signal(false);
}
