import { Component, ViewChild } from '@angular/core';
import { CreateEntrepriseComponent } from '../create-entreprise/create-entreprise.component';
import { Entreprise } from 'src/app/stock/models';
import { StockService } from 'src/app/stock/stock.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-all-entreprises',
  standalone:true,
  imports: [SharedModule,CommonModule,CreateEntrepriseComponent],
  templateUrl: './all-entreprises.component.html',
  styleUrl: './all-entreprises.component.scss'
})
export class AllEntreprisesComponent {
  baseMediaUrl = 'http://localhost:8000/media/';

  entreprises: Entreprise[] = [];
  isLoading = true;
  errorMessage = '';
  showAddEntrepriseModal = false;
  entrepriseBeingEdited: Entreprise | null = null;
  
  roles: string[] = ['SUPER_ADMIN', 'ADMIN', 'Stock_MANAGER'];
  selectedRole: string = '';
  selectedStatus: string = '';
  searchTerm: string = '';

 
  constructor(private stockService: StockService, private router: Router) {}
 
  ngOnInit(): void {
    this.loadEntreprises();
    
  }
 /* loadUsersWithFilters(): void {
    this.isLoading = true;
    this.authService.getUsersFiltered(this.selectedRole, this.selectedStatus, this.searchTerm).subscribe({
      next: (data) => {
        this.users = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du filtrage :', err);
        this.errorMessage = 'Erreur de chargement avec filtres.';
        this.isLoading = false;
      }
    });
}*/

 
loadEntreprises(): void {
    this.stockService.getAllEntreprises().subscribe({
      next: (data) => {
        this.entreprises = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de chargement :', err);
        this.errorMessage = 'Erreur de chargement.';
        this.isLoading = false;
      }
    });
  }

 onDeleteEntreprise(entreprise: Entreprise): void {
    Swal.fire({
      title: 'Voulez-vous vraiment supprimer ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui',
      cancelButtonText: 'Annuler'
    }).then(result => {
      if (result.isConfirmed) {
        this.stockService.deleteEntreprise(entreprise.id).subscribe({
          next: () => {
            this.loadEntreprises();
            Swal.fire('Supprimé !', 'L entreprise a été supprimé.', 'success');
          },
          error: (err) => {
            console.error(err);
            Swal.fire('Erreur', 'Échec de la suppression.', 'error');
          }
        });
      }
    });
  }

  openAddEntrepriseModal(): void {
    this.entrepriseBeingEdited = null;
    this.showAddEntrepriseModal = true;
  }

  onEditEntreprise(entreprise: Entreprise): void {
    this.entrepriseBeingEdited = { ...entreprise }; // Clonage défensif
    this.showAddEntrepriseModal = true;
  }

  closeAddEntrepriseModal(): void {
    this.showAddEntrepriseModal = false;
    this.entrepriseBeingEdited = null;
  }

  onEntrepriseSaved(): void {
    this.closeAddEntrepriseModal();
    this.loadEntreprises();
  }



  getLogoUrl(logoPath: string): string {
    if (!logoPath) {
      return 'https://via.placeholder.com/50?text=Logo';
    }
    // Déjà une URL absolue => retourne-la telle quelle
    if (logoPath.startsWith('http')) {
      return logoPath;
    }
    // Sinon, construire l’URL complète
    return `${this.baseMediaUrl}${logoPath}`;
  }

}
