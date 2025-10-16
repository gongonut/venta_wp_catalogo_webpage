import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ClientDataService {
  public name: string = '';
  public phone: string = '';
}
