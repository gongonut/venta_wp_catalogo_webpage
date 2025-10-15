import { Injectable, signal, Type } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private readonly _isOpen = signal(false);
  private readonly _component = signal<Type<any> | null>(null);

  public readonly isOpen = this._isOpen.asReadonly();
  public readonly component = this._component.asReadonly();

  open(component: Type<any>) {
    this._component.set(component);
    this._isOpen.set(true);
  }

  close() {
    this._isOpen.set(false);
    this._component.set(null);
  }
}
