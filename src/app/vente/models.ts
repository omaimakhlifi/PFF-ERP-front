import { Products } from "../stock/models";

export  interface Client {
  id: number;
  name: string;
  phone: string;
  address:string;
  email: string;
 
} 
export interface CommandeClient {
  id : number;                  // ID optionnel : pas présent lors de la création, présent en modification
  ref?: string | null;          // optionnel : généré côté backend si pas fourni
  date: Date;                   // date de la commande
  total?: number;               // total calculé côté backend, inutile de l'envoyer à la création
  status: string;               // état de la commande : draft, confirmed, etc.
  client?: Client;              // objet complet optionnel pour lecture
  client_id: number;            // ID du client obligatoire pour lier la commande
  client_name?: string;         // affichage seulement
  lignes: LigneCommandeClient[]; // lignes de la commande, obligatoires même pour création
}

export interface LigneCommandeClient {
  id: number;                 // présent uniquement lors de l’édition d’une ligne existante
  product?: Products;          // objet complet pour lecture, read-only
  product_id: number;          // obligatoire à la création/édition pour lier le produit
  product_name?: string;       // affichage direct
  quantity: number;            // quantité commandée, obligatoire
  price?: number;              // renvoyé côté backend (read-only)
  tva?: number;                // renvoyé côté backend (read-only)
  total_ht?: number;           // calculé côté backend (read-only)
  total_ttc?: number;          // calculé côté backend (read-only)
  montant_total?: number;      // si exposé via get_montant_total() (read-only)
}


export interface BonSortieLine {
  id: number;
  product: {
    id: number;
    name: string;
    // tu peux ajouter plus de champs si ton serializer les expose
  };
  product_name?: string; // si ton serializer l'inclut
  quantity: number;
  product_id?:number;
  tva:number;
  price: number;
  subtotal: number; 
}

export interface BonSortie {
  id: number;
  numero:string;
  entreprise: number; 
  client:Client;
  commande?: CommandeClient;
  commande_id:number;
  prepared_by?: {
    id: number;
    username: string;
  };
  prepared_by_name?: string; // nom complet du préparateur
  date_created: string; // date en format ISO
  date_validated?: string | null; // date de validation, ou null
  validated: boolean;
  lines: BonSortieLine[]; // lignes du bon
}
