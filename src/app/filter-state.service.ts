import { Injectable, signal, WritableSignal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FilterStateService {
  public selectedCategory: WritableSignal<string | null> = signal(null);
}
