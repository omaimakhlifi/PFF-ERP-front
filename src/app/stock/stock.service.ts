import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BonEntree, Categorie, CommandeFournisseur, Entreprise, Fournisseur, KpiResponse, Products, ProductStockCard, StockMovement } from './models';
import { D } from '@angular/cdk/bidi-module.d-D-fEBKdS';

@Injectable({
  providedIn: 'root'
})
export class StockService {
    private categorieUrl = 'http://localhost:8000/api/categories/';
    private productUrl='http://localhost:8000/api/products/';
    private bonUrl='http://localhost:8000/api/bon-entry/';
    private fournisseursUrl='http://localhost:8000/api/fournisseurs/';
    private commandesUrl='http://localhost:8000/api/commandes/';
    private entrepriseUrl='http://localhost:8000/api/entreprises/';
    private stockUrl='http://localhost:8000/api/stock-movements/';

    constructor(private http: HttpClient) {}

  getArbreCategories(): Observable<Categorie[]> {
    return this.http.get<Categorie[]>(this.categorieUrl);
  }
  createCategorie(categorie: Partial<Categorie>): Observable<Categorie> {
    return this.http.post<Categorie>(this.categorieUrl , categorie);
  }
  deleteCategorie(id: number) {
    return this.http.delete(`${this.categorieUrl}${id}/`);
  }
  updateCategorie(id: number, data: any) {
    return this.http.put(`${this.categorieUrl}${id}/`, data);
  }
  getProductStockCard(productId: number): Observable<ProductStockCard> {
  return this.http.get<ProductStockCard>(`${this.productUrl}${productId}/stock_card/`);
}

  
getMovements():Observable<StockMovement[]>{
  return this.http.get<StockMovement[]>(this.stockUrl)
  }


  getProducts(): Observable<Products[]> {
    return this.http.get<Products[]>(this.productUrl);
  }
  createProduct(productData: any):Observable<Products> {
    return this.http.post<Products>(this.productUrl, productData);
  }
  getDashboardData(): Observable<any> {
    return this.http.get<any>(`${this.bonUrl}dashboard/`, { withCredentials: true });
  }
  deleteProducts(id: number) {
    return this.http.delete(`${this.productUrl}${id}/`);
  }
  updateProduct(id: number, data: any):Observable<Products>  {
    return this.http.put<Products>(`${this.productUrl}${id}/`, data);
  }
  getBons(): Observable<BonEntree[]> {
    return this.http.get<BonEntree[]>(this.bonUrl);
  }
  createBons(bonData: any):Observable<BonEntree> {
    return this.http.post<BonEntree>(this.bonUrl, bonData);
  }
  deleteBons(id: number) {
    return this.http.delete(`${this.bonUrl}${id}/`);
  }
  updateBons(id: number, data: any):Observable<BonEntree>  {
    return this.http.put<BonEntree>(`${this.bonUrl}${id}/`, data);
  }
  getBonEntreeById(id: number) {
  return this.http.get<BonEntree>(`${this.bonUrl}${id}/`);
}
  getFournisseurs(): Observable<Fournisseur[]> {
    return this.http.get<Fournisseur[]>(this.fournisseursUrl);
  
  }
  createFournisseur(data:any):Observable<Fournisseur>{
    return this.http.post<Fournisseur>(this.fournisseursUrl,data)
  }
  deleteFourniseur(id: number) {
    return this.http.delete(`${this.fournisseursUrl}${id}/`);
  }
  updateFournisseur(id: number, data: any):Observable<Fournisseur>  {
    return this.http.put<Fournisseur>(`${this.fournisseursUrl}${id}/`, data);
  }
  getFournisseursFiltred(params: any = {}) {
  return this.http.get<Fournisseur[]>(this.fournisseursUrl, { params });
}
  getProduitFiltred(params: any = {}) {
    return this.http.get<Products[]>(this.productUrl, { params });
  }

  getAllBonsEntree(params?: any): Observable<any[]> {
    let httpParams = new HttpParams();

    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key]) {
          httpParams = httpParams.set(key, params[key]);
        }
      });
    }

    return this.http.get<any[]>(this.bonUrl, { params: httpParams });
  }
  
  getAllCommandes():Observable<CommandeFournisseur[]>{
    return this.http.get<CommandeFournisseur[]>(this.commandesUrl)
  }
  createCommande(data:any):Observable<CommandeFournisseur>{
    return this.http.post<CommandeFournisseur>(this.commandesUrl,data)
  }
  deleteCommande(id: number) {
    return this.http.delete(`${this.commandesUrl}${id}/`);
  }
  updateCommande(id: number, data: any):Observable<CommandeFournisseur>  {
    return this.http.put<CommandeFournisseur>(`${this.commandesUrl}${id}/`, data);
  }
  getCommandeById(id: number) {
    return this.http.get<CommandeFournisseur>(`${this.commandesUrl}${id}/`);
  }

  getAllEntreprises():Observable<Entreprise[]>{
    return this.http.get<Entreprise[]>(this.entrepriseUrl)
  }
  createEntreprise(data:any):Observable<Entreprise>{
    return this.http.post<Entreprise>(this.entrepriseUrl,data)
  }
  deleteEntreprise(id: number) {
    return this.http.delete(`${this.entrepriseUrl}${id}/`);
  }
  updateEntreprise(id: number, data: any):Observable<Entreprise>  {
    return this.http.put<Entreprise>(`${this.entrepriseUrl}${id}/`, data);
  }
  getEntrepriseById(id: number) {
    return this.http.get<Entreprise>(`${this.entrepriseUrl}${id}/`);
  }
  getFournisseurById(id: number) {
    return this.http.get<Fournisseur>(`${this.fournisseursUrl}${id}/`);
  }
  getCommandesByFournisseur(fournisseurId: number): Observable<any[]> {
  return this.http.get<any[]>(`${this.fournisseursUrl}${fournisseurId}/commandes/`);
}



  getFicheFournisseur(id: number): Observable<any> {
  return this.http.get<any>(`${this.fournisseursUrl}${id}/fiche/`);
}

 getKpis(days: number = 30): Observable<KpiResponse> {
    return this.http.get<KpiResponse>(`http://localhost:8000/api/delivery-notes/kpis/?days=${days}`);
  }


 getFilteredMovements(filters: any): Observable<StockMovement[]> {
  let params = new HttpParams();

  if (filters.startDate) params = params.set('start_date', filters.startDate);
  if (filters.endDate) params = params.set('end_date', filters.endDate);

  // On envoie l'ID directement car le filtre catégorie contient soit '', soit un ID numérique
  if (filters.category !== '') params = params.set('category', filters.category);

  if (filters.type) params = params.set('type', filters.type);
  if (filters.searchTerm) params = params.set('search', filters.searchTerm);

  return this.http.get<StockMovement[]>(this.stockUrl, { params });
}


getIndicators(filters: any): Observable<any> {
  let params = new HttpParams();

  if (filters.startDate) params = params.set('start_date', filters.startDate);
  if (filters.endDate) params = params.set('end_date', filters.endDate);
  if (filters.category) params = params.set('category', filters.category.id || filters.category);
  if (filters.type) params = params.set('type', filters.type);
  if (filters.searchTerm) params = params.set('search', filters.searchTerm);

  return this.http.get<any>(`${this.stockUrl}indicateurs/`, { params });

}

}
