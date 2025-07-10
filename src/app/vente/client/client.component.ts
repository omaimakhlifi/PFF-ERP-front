import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Client } from 'src/app/vente/models';
import Swal from 'sweetalert2';
import { VentesService } from '../ventes.service';
import { share, shareReplay } from 'rxjs';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { CommonModule } from '@angular/common';
import { CreateClientComponent } from '../create-client/create-client.component';

@Component({
  selector: 'app-client',
  standalone:true,
  imports: [SharedModule,CommonModule,CreateClientComponent],
  templateUrl: './client.component.html',
  styleUrl: './client.component.scss'
})
export class ClientComponent {
  isLoading = true;
  errorMessage = '';
  showFiltres = false;
  showAddClientModal = false;
  clientBeingEdited: Client | null = null;
  searchTerm: string = '';
  clients: Client[] = [];
  filteredClient: Client[] = [];
  lastSearchTerm: string = '';
   searchTimeout: any;


  // 🔍 Filtres
  filterClient = '';
  filterProduit = '';
  filterDateDebut = '';

  constructor(private venteService: VentesService, private router: Router) {}

  ngOnInit(): void {
    this.loadClient();
  }
   searchClients(): void {
    const params = this.searchTerm ? { search: this.searchTerm } : {};
    this.venteService.getClientsFiltred(params).subscribe(data => {
      this.clients = data;
    });
  }
  onSearchChange(): void {
    // Si le terme n'a pas changé, ne rien faire
    if (this.searchTerm === this.lastSearchTerm) return;

    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      const params = this.searchTerm ? { search: this.searchTerm } : {};
      this.venteService.getClientsFiltred(params).subscribe(data => {
        this.clients = data;
        this.lastSearchTerm = this.searchTerm; // mettre à jour le dernier terme recherché
      });
    }, 300); // 300ms de délai pour un ressenti instantané sans spammer le backend
  }

  loadClient(): void {
    this.venteService.getClients().subscribe({
      next: (data) => {
        this.clients = data;
        this.filteredClient = [...data]; // Initialiser la liste filtrée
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
    this.filteredClient = this.clients.filter(client => {
      const matchClient = !this.filterClient || client.name?.toLowerCase().includes(this.filterClient.toLowerCase());
      return matchClient;
    });
  }

  resetFilters(): void {
    this.filterClient = '';
    
    this.filteredClient = [...this.clients];
  }

  openAddClientModal(): void {
    this.clientBeingEdited = null;
    this.showAddClientModal = true;
  }

  closeAddClientModal(): void {
    this.showAddClientModal = false;
    this.clientBeingEdited = null;
  }

  onClientSaved(): void {
    this.closeAddClientModal();
    this.loadClient();
  }

  onEditClient(Client: Client): void {
    this.clientBeingEdited = { ...Client };
    this.showAddClientModal = true;
  }

  onDeleteClient(Client: Client): void {
    Swal.fire({
      title: 'Voulez-vous vraiment supprimer ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui',
      cancelButtonText: 'Annuler'
    }).then(result => {
      if (result.isConfirmed) {
        this.venteService.deleteClient(Client.id).subscribe({
          next: () => {
            this.loadClient();
            Swal.fire('Supprimé !', 'Le Client a été supprimé.', 'success');
          },
          error: () => {
            Swal.fire('Erreur', 'Échec de la suppression.', 'error');
          }
        });
      }
    });
  }

}
