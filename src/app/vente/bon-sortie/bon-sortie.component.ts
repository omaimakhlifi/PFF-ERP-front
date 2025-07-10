import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { CreateBonSortieComponent } from '../create-bon-sortie/create-bon-sortie.component';
import { BonSortie } from '../models';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { VentesService } from '../ventes.service';

@Component({
  selector: 'app-bon-sortie',
  standalone:true,
  imports: [SharedModule,CommonModule,CreateBonSortieComponent],
  templateUrl: './bon-sortie.component.html',
  styleUrl: './bon-sortie.component.scss'
})
export class BonSortieComponent {
   isLoading = true;
  errorMessage = '';
  showFiltres = false;
  showAddBonModal = false;
  bonBeingEdited: BonSortie | null = null;

  bons: BonSortie[] = [];
  filteredBons: BonSortie[] = [];


  filters = {
  search: '',
  client: '',
  ref: ''
};




  constructor(private venteService: VentesService, private router: Router) {}

  ngOnInit(): void {
    this.loadBons();
  }

  loadBons(): void {
    this.venteService.getBons().subscribe({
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

applyFilters(): void {
  const search = this.filters.search.toLowerCase().trim();
  const client = this.filters.client.toLowerCase().trim();
  const ref = this.filters.ref.toLowerCase().trim();

  this.filteredBons = this.bons.filter(b => {
    const matchSearch =
      !search ||
      (b.client?.name?.toLowerCase().includes(search) ||
       b.numero?.toLowerCase().includes(search));

    const matchClient =
      !client ||
      b.client?.name?.toLowerCase().includes(client);

    const matchRef =
      !ref ||
      b.numero?.toLowerCase() === ref;

    return matchSearch && matchClient && matchRef;
  });
}

resetFilters(): void {
  this.filters = {
    search: '',
    client: '',
    ref: ''
  };
  this.filteredBons = [...this.bons];
}
  openAddBonModal(): void {
    this.bonBeingEdited = null;
    this.showAddBonModal = true;
  }

  closeAddBonSortieModal(): void {
    this.showAddBonModal = false;
    this.bonBeingEdited = null;
  }

  onBonSaved(): void {
    this.closeAddBonSortieModal();
    this.loadBons();
  }

  onEditBonEntry(bon: BonSortie): void {
    this.bonBeingEdited = { ...bon };
    this.showAddBonModal = true;
  }

  onDeleteBon(bon: BonSortie): void {
    Swal.fire({
      title: 'Voulez-vous vraiment supprimer ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui',
      cancelButtonText: 'Annuler'
    }).then(result => {
      if (result.isConfirmed) {
        this.venteService.deleteBon(bon.id).subscribe({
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

}
