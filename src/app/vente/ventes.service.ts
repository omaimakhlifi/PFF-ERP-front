import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BonSortie, BonSortieLine, Client, CommandeClient } from './models';
import { Products } from '../stock/models';

@Injectable({
  providedIn: 'root'
})
export class VentesService {

    private clientUrl='http://localhost:8000/api/clients/';
    private commandeUrl='http://localhost:8000/api/commandes-clients/';
    private productUrl='http://localhost:8000/api/products/';
    private bonUrl='http://localhost:8000/api/delivery-notes/';




  constructor(private http: HttpClient) { }
  getClients(): Observable<Client[]> {
    return this.http.get<Client[]>(this.clientUrl);
  }
  createClient(productData: any):Observable<Client> {
    return this.http.post<Client>(this.clientUrl, productData);
  }

 deleteClient(id: number) {
    return this.http.delete(`${this.clientUrl}${id}/`);
  }
  updateClient(id: number, data: any):Observable<Client>  {
    return this.http.put<Client>(`${this.clientUrl}${id}/`, data);
  }
  getClientsFiltred(params: any = {}) {
    return this.http.get<Client[]>(this.clientUrl, { params });
  }
  getCommande(): Observable<CommandeClient[]> {
    return this.http.get<CommandeClient[]>(this.commandeUrl);
  }
  createCommande(productData: any):Observable<CommandeClient> {
    return this.http.post<CommandeClient>(this.commandeUrl, productData);
  }

 deleteCommande(id: number) {
    return this.http.delete(`${this.commandeUrl}${id}/`);
  }
  updateCommande(id: number, data: any):Observable<CommandeClient>  {
    return this.http.put<CommandeClient>(`${this.commandeUrl}${id}/`, data);
  }
  getCommandeFiltred(params: any = {}) {
    return this.http.get<CommandeClient[]>(this.commandeUrl, { params });
  }
  getProducts(): Observable<Products[]> {
    return this.http.get<Products[]>(this.productUrl);
  }
  getBons(): Observable<BonSortie[]> {
    return this.http.get<BonSortie[]>(this.bonUrl);
  }
  createBon(productData: any):Observable<BonSortie> {
    return this.http.post<BonSortie>(this.bonUrl, productData);
  }

 deleteBon(id: number) {
    return this.http.delete(`${this.bonUrl}${id}/`);
  }
  updateBons(id: number, data: any):Observable<BonSortie>  {
    return this.http.put<BonSortie>(`${this.bonUrl}${id}/`, data);
  }
  getBonsFiltred(params: any = {}) {
    return this.http.get<BonSortie[]>(this.bonUrl, { params });
  }
  generateLinesBon(bonId: number) {
  return this.http.post<BonSortie>(`${this.bonUrl}${bonId}/generate-lines/`, {});
}

getCommandeLines(commandeId: number): Observable<BonSortieLine[]> {
  return this.http.get<BonSortieLine[]>(`${this.commandeUrl}${commandeId}/lignes/`);
}


}
