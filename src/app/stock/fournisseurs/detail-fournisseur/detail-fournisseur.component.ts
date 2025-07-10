import { Component } from '@angular/core';
import { Fournisseur } from '../../models';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { StockService } from '../../stock.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-detail-fournisseur',
  imports: [SharedModule,CommonModule],
  templateUrl: './detail-fournisseur.component.html',
  styleUrl: './detail-fournisseur.component.scss'
})
export class DetailFournisseurComponent {
  fournisseur: any;
  commandes: any[] = [];
  stats: any;
  isLoading = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private stockService: StockService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadFicheFournisseur(+id);
    } else {
      this.errorMessage = 'ID du fournisseur manquant.';
    }
  }

  loadFicheFournisseur(id: number): void {
    this.isLoading = true;
    this.stockService.getFicheFournisseur(id).subscribe({
      next: (data) => {
        this.fournisseur = data.fournisseur;
        this.commandes = data.commandes;
        this.stats = data.stats;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Erreur lors du chargement du fournisseur.';
        this.isLoading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['stock/fournisseurs']);
  }

  exportPDF(): void {
    Swal.fire({
      icon: 'info',
      title: 'Fonction à venir',
      text: 'Téléchargement PDF en cours de développement.'
    });
  }
}