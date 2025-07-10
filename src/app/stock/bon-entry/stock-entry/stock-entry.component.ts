import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { BonEntree } from '../../models';
import { StockService } from '../../stock.service';
import Swal from 'sweetalert2';
import { CreateStockEntryComponent } from '../create-stock-entry/create-stock-entry.component';
import { Router } from '@angular/router';
import { DashboardBonEntreeComponent } from '../dashboard-bon-entree/dashboard-bon-entree.component';

@Component({
  selector: 'app-stock-entry',
  standalone: true,
  imports: [SharedModule, CommonModule, CreateStockEntryComponent, DashboardBonEntreeComponent],
  templateUrl: './stock-entry.component.html',
  styleUrls: ['./stock-entry.component.scss'] // ✅ correction de styleUrl -> styleUrls
})
export class StockEntryComponent implements OnInit {
  isLoading = true;
  errorMessage = '';
  showFiltres = false;
  showAddBonModal = false;
  bonBeingEdited: BonEntree | null = null;
  filterDateDebut = '';
  filterProduit = '';
  filterFournisseur = '';
  bons: BonEntree[] = [];
  filteredBons: BonEntree[] = [];

  filters = {
    search: '',
    date: '',
  };

  constructor(private stockService: StockService, private router: Router) {}

  ngOnInit(): void {
    this.loadBons();
  }

  loadBons(): void {
    this.stockService.getBons().subscribe({
      next: (data) => {
        this.bons = data;
        this.filteredBons = [...data]; // Initialiser la liste filtrée
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de chargement :', err);
        this.errorMessage = 'Erreur de chargement.';
        this.isLoading = false;
      }
    });
  }

  resetFilters(): void {
    this.filters = { search: '', date: '' };
    this.filterFournisseur = '';
    this.filterProduit = '';
    this.filterDateDebut = '';
    this.filteredBons = [...this.bons];
  }

  openAddBonModal(): void {
    this.bonBeingEdited = null;
    this.showAddBonModal = true;
  }

  closeAddBonEntreeModal(): void {
    this.showAddBonModal = false;
    this.bonBeingEdited = null;
  }

  onBonSaved(): void {
    this.closeAddBonEntreeModal();
    this.loadBons();
  }

  onEditBonEntry(bon: BonEntree): void {
    this.bonBeingEdited = { ...bon };
    this.showAddBonModal = true;
  }

  onDeleteBon(bon: BonEntree): void {
    Swal.fire({
      title: 'Voulez-vous vraiment supprimer ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui',
      cancelButtonText: 'Annuler'
    }).then(result => {
      if (result.isConfirmed) {
        this.stockService.deleteBons(bon.id).subscribe({
          next: () => {
            this.loadBons();
            Swal.fire('Supprimé !', 'Le bon a été supprimé.', 'success');
          },
          error: () => {
            Swal.fire('Erreur', 'Échec de la suppression.', 'error');
          }
        });
      }
    });
  }

  viewBonDetail(id: number): void {
    this.router.navigate(['stock/bon-entree', id]);
  }

  toggleFiltres(): void {
    this.showFiltres = !this.showFiltres;
  }

applyFilters(value: string, field: string): void {
  const key = field as keyof typeof this.filters;
  this.filters[key] = value.toLowerCase().trim();

  // ✅ Réinitialiser si la recherche est vide
  if (!this.filters.search && !this.filters.date) {
    this.resetFilters();
    return;
  }

  const normalize = (text: string) =>
    text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const searchTerm = normalize(this.filters.search);

  this.filteredBons = this.bons.filter(b => {
    const matchDate = !this.filters.date ||
      (b.date && new Date(b.date).toDateString() === new Date(this.filters.date).toDateString());

    const matchSearch = !searchTerm ||
      (b.numero && normalize(b.numero).includes(searchTerm)) ||
      (b.fournisseur_nom && normalize(b.fournisseur_nom).includes(searchTerm)) ||
      (b.lignes && b.lignes.some(l => l.produit_nom && normalize(l.produit_nom).includes(searchTerm)));

    return matchDate && matchSearch;
  });
}


}
