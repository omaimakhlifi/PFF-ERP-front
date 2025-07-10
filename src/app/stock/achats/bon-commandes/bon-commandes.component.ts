import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { CommandeFournisseur } from '../../models';
import { StockAlertService } from '../../alertes/stock-alert.service';
import { StockService } from '../../stock.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { CreateCommandeComponent } from '../create-commande/create-commande.component';

@Component({
  selector: 'app-bon-commandes',
  imports: [SharedModule,CommonModule,CreateCommandeComponent],
  standalone:true,
  templateUrl: './bon-commandes.component.html',
  styleUrl: './bon-commandes.component.scss'
})
export class BonCommandesComponent implements OnInit {
   isLoading = true;
    errorMessage = '';
    showFiltres = false;
    showAddCommandeModal = false;
    commandeBeingEdited: CommandeFournisseur | null = null;
    filters = {
      search: '',
      statut: '',
      fournisseur: ''
    };


    commandes:CommandeFournisseur[]=[]
    filteredCommandes:CommandeFournisseur[]=[]

    constructor(private stockService:StockService , private router:Router){}
   


  ngOnInit(): void {
    this.loadCommandes();
  }
  
  loadCommandes(): void {
    this.stockService.getAllCommandes().subscribe({
      next: (data) => {
        this.commandes = data;
        this.filteredCommandes = [...data]; // Initialiser la liste filtrée
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de chargement :', err);
        this.errorMessage = 'Erreur de chargement.';
        this.isLoading = false;
      }
    });
  }
   openAddCommandeModal(): void {
      this.commandeBeingEdited = null;
      this.showAddCommandeModal = true;
    }
  
    closeAddCommandeModal(): void {
      this.showAddCommandeModal = false;
      this.commandeBeingEdited = null;
    }
  
    onCommandeSaved(): void {
      this.closeAddCommandeModal();
      this.loadCommandes();
    }
  
    onEditCommande(commande: CommandeFournisseur): void {
      this.commandeBeingEdited = { ...commande };
      this.showAddCommandeModal = true;
    }
  
    onDeleteCommande(commande: CommandeFournisseur): void {
      Swal.fire({
        title: 'Voulez-vous vraiment supprimer ?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Oui',
        cancelButtonText: 'Annuler'
      }).then(result => {
        if (result.isConfirmed) {
          this.stockService.deleteCommande(commande.id).subscribe({
            next: () => {
              this.loadCommandes();
              Swal.fire('Supprimé !', 'Le bon a été supprimé.', 'success');
            },
            error: () => {
              Swal.fire('Erreur', 'Échec de la suppression.', 'error');
            }
          });
        }
      });
    }
  
    viewCommandeDetail(id: number): void {
      this.router.navigate(['stock/commandes', id]);
    }

    toggleFiltres(): void {
      this.showFiltres = !this.showFiltres;
    }
   
  applyFilters(value: string, field: string): void {
  const key = field as keyof typeof this.filters;
  this.filters[key] = value.toLowerCase().trim();

  this.filteredCommandes = this.commandes.filter(c => {
    const matchSearch =
      !this.filters.search ||
      c.numero?.toLowerCase().includes(this.filters.search) ||
      c.fournisseur_nom?.toLowerCase().includes(this.filters.search) ||
      c.lignes?.some(l => l.produit_nom?.toLowerCase().includes(this.filters.search));

    

    const matchStatut =
      !this.filters.statut || c.statut?.toLowerCase() === this.filters.statut;

    return matchSearch  && matchStatut;
  });
}


}
