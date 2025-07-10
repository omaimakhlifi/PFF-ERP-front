import { BonSortie } from "../vente/models";

export interface Categorie {
  
  id: number;
  nom: string;
  description?: string;
  parent: number | null; // ✅ parent = ID ou null
  sous_categories: Categorie[];
}

export interface Products {
  id: number;
  sku: string ;
  name: string ;
  category_detail: {  // Sans le 's'
    id: number;
    nom: string;
    description: string;
    parent: number | null;
  };
  category: number | null ;
  category_nom: string;
  unit_price: number ;
  description: string ;
  purchase_price: number | null ;
  vat_rate: number ;
  initial_stock: number ;
  critical_threshold: number ;
  reorder_threshold: number ;
  max_stock: number | null ;
  stock_quantity:number | null
  barcode: string ;
  is_active: boolean ;
  reorder_point: number | null;
  stock_status: 'in_stock' | 'reorder_level' | 'critical_stock';


}
export  interface User {
  id: number;
  email: string;
  username: string;
  phone_number: string;
  birth_date:Date
  role: string;
  status:string;
  entreprise: number;  // ID de l’entreprise associée

}
export  interface Fournisseur {
  id: number;
  nom: string;
  telephone: string;
  matricule_fiscale: string;
  adresse:string;
  email: string;
 
} 

export interface BonEntree {
  id: number;
  numero: string;
  date: Date;
  fournisseur_id: number;          // utilisé lors du POST
  fournisseur_nom?: string;        // affichage GET
  fournisseur?: Fournisseur;       // ✅ objet complet pour patchValue
  facture: string;
  commande_numero?: string;        // affichage GET
  commande_id: number;             // utilisé lors du POST
  commande?: CommandeFournisseur;  // ✅ objet complet pour patchValue
  user?: {
    id: number;
    username: string;
  };
  lignes: LigneBonEntree[];
  displayName?: string;            // optionnel pour affichage
}

export interface LigneBonEntree {
  id: number;
  produit_id: number; // utilisé lors du POST
  produit_nom?: string; // utilisé lors du GET pour affichage
  quantite: number;
  produit?:Products;
  
  vat_rate :number;
  unit_price:number;
  total_ttc:number;
  total_ht:number;
  remarque?: string;
}
export interface Fournisseur {
  id :number ;
  nom:string; 
  matricule_fiscale:string;
  adresse:string;
  email :string;
  telephone:string;
}

export interface CommandeFournisseur{
  id:number;
  numero:string;
  date_commande:Date;
  date_livraison:Date;
  statut:string;
  fournisseur_id: number; 
  fournisseur_nom?: string; 
  fournisseur_matricule_fiscale?:string;
  fournisseur_adresse?:string;
  fournisseur_email?:string;
  fournisseur_telephone?:string;
  total_commande :number;
  lignes: LigneCommandeFournisseur[];

}
export interface LigneCommandeFournisseur{
  id:number;
  prix_achat:number;
  quantite:number;
  produit_id: number; 
  produit_nom?: string; 
  montant_total:number;
}
export interface Entreprise{
  id:number     
  nom: string,
  adresse: string,
  telephone: string,
  email: string,
  site_web: string,
  matricule_fiscale: string,
  logo: string,
  description: string,
  
}
export interface StockCardMovement {
  date: string;                        // Date du mouvement
  label: string;                       // Libellé (type affiché)
  entry_quantity: number;              // Quantité entrée
  entry_unit_price: string | null;     // Prix unitaire entrée
  entry_value: string | null;          // Valeur entrée
  exit_quantity: number;               // Quantité sortie
  exit_unit_price: string | null;      // Prix unitaire sortie
  exit_value: string | null;           // Valeur sortie
  stock_final: number;                 // Stock final après mouvement
}


export interface StockMovement {
  id: number;
  product: Products;          // objet complet du produit
  movement_type: string;     // code mouvement (IN/OUT...)
  movement_type_display: string; // affichage lisible ("Entrée de stock")
  quantity: number;
  unit_price: string;
  reference: string;
  notes: string;
  product_category:string;
  document?: string;
  bon_entree: BonEntree; 
  bon_numero:string;  
  bon_sortie:BonSortie;
  bon_date_sortie:string;
  bon_sortie_ref:string;
  bon_date:string
  created_at: string;    
  stock_before:number;
  stock_after:number;
}
export interface ProductStockCard {
  product: Products;               // Tu réutilises déjà ton interface Products ✅
  movements: StockCardMovement[];      // Et ton interface existante StockMovement ✅
  stock_summary: StockSummary;          // Ajoute un résumé final pour la fiche
}

export interface StockSummary {
  stock_end: number;                    // Stock en fin de période
  stock_final_value: string;            // Valeur du stock final
}

export interface KpiResponse {
  nb_bons_period?: number;
  total_period?: number;
  avg_bon_value?: number;
  total_all?: number;
  top_clients?: any[];
  top_products?: any[];
  slow_products?: any[];
  evolution_sorties: EvolutionSortiePoint[]; 
  evolution_sorties_bons: EvolutionSortieBonPoint[]; 
}

export interface EvolutionSortiePoint {
  mois: string;
  total_valeur_sortie: number;
}
export interface DashboardData {
  total_bons_global?: number;
  total_valeur_global?: number;
  evolution?: EvolutionData[];
}

export interface EvolutionData {
  mois: string;
  nb_bons: number;
  total_valeur: number;
}

export interface ChartDataPoint {
  name?: string;
  data: number[];
}
export interface KpiCard {
  background: string;
  title: string;
  icon: string;
  number: string | number;
  text?: string;
}
export interface EvolutionSortieBonPoint {
  mois: string;
  nb_bons: number;
}