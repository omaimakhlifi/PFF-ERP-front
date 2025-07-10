import { Component } from '@angular/core';
import { BonEntree, Fournisseur } from '../../models';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { StockService } from '../../stock.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { CreateFournisseurComponent } from '../create-fournisseur/create-fournisseur.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-all-fournisseurs',
  imports: [SharedModule,CreateFournisseurComponent,CommonModule],
  standalone:true,
  templateUrl: './all-fournisseurs.component.html',
  styleUrl: './all-fournisseurs.component.scss'
})
export class AllFournisseursComponent {

  isLoading = true;
  errorMessage = '';
  showFiltres = false;
  showAddFournisseurModal = false;
  fournisseurBeingEdited: Fournisseur | null = null;
  searchTerm: string = '';
  fournisseurs: Fournisseur[] = [];
  filteredFournisseur: Fournisseur[] = [];
  lastSearchTerm: string = '';
   searchTimeout: any;


  // 🔍 Filtres
  filterFournisseur = '';
  filterProduit = '';
  filterDateDebut = '';

  constructor(private stockService: StockService, private router: Router) {}

  ngOnInit(): void {
    this.loadFournisseur();
  }
   searchFournisseurs(): void {
    const params = this.searchTerm ? { search: this.searchTerm } : {};
    this.stockService.getFournisseursFiltred(params).subscribe(data => {
      this.fournisseurs = data;
    });
  }
  onSearchChange(): void {
    // Si le terme n'a pas changé, ne rien faire
    if (this.searchTerm === this.lastSearchTerm) return;

    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      const params = this.searchTerm ? { search: this.searchTerm } : {};
      this.stockService.getFournisseursFiltred(params).subscribe(data => {
        this.fournisseurs = data;
        this.lastSearchTerm = this.searchTerm; // mettre à jour le dernier terme recherché
      });
    }, 300); // 300ms de délai pour un ressenti instantané sans spammer le backend
  }

  loadFournisseur(): void {
    this.stockService.getFournisseurs().subscribe({
      next: (data) => {
        this.fournisseurs = data;
        this.filteredFournisseur = [...data]; // Initialiser la liste filtrée
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de chargement :', err);
        this.errorMessage = 'Erreur de chargement.';
        this.isLoading = false;
      }
    });
  }

  applyFilters(): void {
    this.filteredFournisseur = this.fournisseurs.filter(fournnisseur => {
      const matchFournisseur = !this.filterFournisseur || fournnisseur.nom?.toLowerCase().includes(this.filterFournisseur.toLowerCase());
      return matchFournisseur;
    });
  }

  resetFilters(): void {
    this.filterFournisseur = '';
    
    this.filteredFournisseur = [...this.fournisseurs];
  }

  openAddFournisseurModal(): void {
    this.fournisseurBeingEdited = null;
    this.showAddFournisseurModal = true;
  }

  closeAddFournisseurModal(): void {
    this.showAddFournisseurModal = false;
    this.fournisseurBeingEdited = null;
  }

  onFournisseurSaved(): void {
    this.closeAddFournisseurModal();
    this.loadFournisseur();
  }

  onEditFournisseur(fournisseur: Fournisseur): void {
    this.fournisseurBeingEdited = { ...fournisseur };
    this.showAddFournisseurModal = true;
  }

  onDeleteFournisseur(fournisseur: Fournisseur): void {
    Swal.fire({
      title: 'Voulez-vous vraiment supprimer ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui',
      cancelButtonText: 'Annuler'
    }).then(result => {
      if (result.isConfirmed) {
        this.stockService.deleteFourniseur(fournisseur.id).subscribe({
          next: () => {
            this.loadFournisseur();
            Swal.fire('Supprimé !', 'Le fournisseur a été supprimé.', 'success');
          },
          error: () => {
            Swal.fire('Erreur', 'Échec de la suppression.', 'error');
          }
        });
      }
    });
  }

  viewFournisseurDetail(id: number): void {
    this.router.navigate(['stock/fournisseurs', id]);
  }

  toggleFiltres(): void {
    this.showFiltres = !this.showFiltres;
  }
}
