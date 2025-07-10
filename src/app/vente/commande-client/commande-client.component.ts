import { D } from '@angular/cdk/bidi-module.d-D-fEBKdS';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { CommandeClient } from '../models';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { CommonModule } from '@angular/common';
import { VentesService } from '../ventes.service';
import { CreateCommandeClientComponent } from '../create-commande-client/create-commande-client.component';

@Component({
  selector: 'app-commande-client',
  standalone:true,
  imports: [SharedModule,CommonModule,CreateCommandeClientComponent],
  templateUrl: './commande-client.component.html',
  styleUrl: './commande-client.component.scss'
})
export class CommandeClientComponent {
    isLoading = true;
    errorMessage = '';
    showFiltres = false;
    showAddCommandeModal = false;
    commandeBeingEdited: CommandeClient | null = null;
    filters = {
      search: '',
      statut: '',
      fournisseur: ''
    };


    commandes:CommandeClient[]=[]
    filteredCommandes:CommandeClient[]=[]

    constructor(private service:VentesService , private router:Router){}
   


  ngOnInit(): void {
    this.loadCommandes();
  }
  
  loadCommandes(): void {
    this.service.getCommande().subscribe({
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
  
    onEditCommande(commande: CommandeClient): void {
      this.commandeBeingEdited = { ...commande };
      this.showAddCommandeModal = true;
    }
  
    onDeleteCommande(commande: CommandeClient): void {
      Swal.fire({
        title: 'Voulez-vous vraiment supprimer ?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Oui',
        cancelButtonText: 'Annuler'
      }).then(result => {
        if (result.isConfirmed) {
          this.service.deleteCommande(commande.id).subscribe({
            next: () => {
              this.loadCommandes();
              Swal.fire('Supprimé !', 'La commande a été supprimé.', 'success');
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
   
  
}



