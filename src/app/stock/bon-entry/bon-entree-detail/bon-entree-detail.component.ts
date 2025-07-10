import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import Swal from 'sweetalert2';
import { BonEntree } from '../../models';
import { ActivatedRoute, Router } from '@angular/router';
import { StockService } from '../../stock.service';

@Component({
  selector: 'app-bon-entree-detail',
  standalone:true,
  imports: [SharedModule,CommonModule],
  templateUrl: './bon-entree-detail.component.html',
  styleUrl: './bon-entree-detail.component.scss'
})
export class BonEntreeDetailComponent {
  bon!: BonEntree;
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
      this.loadBonEntree(+id);
    } else {
      this.errorMessage = 'ID du bon manquant.';
    }
  }

  loadBonEntree(id: number): void {
    this.isLoading = true;
    this.stockService.getBonEntreeById(id).subscribe({
      next: (data) => {
        this.bon = data;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Erreur lors du chargement du bon d’entrée.';
        this.isLoading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['stock/bon-entry']);
  }

  exportPDF(): void {
    // Tu peux ici appeler un service backend pour générer un PDF ou imprimer la page
    Swal.fire({
      icon: 'info',
      title: 'Fonction à venir',
      text: 'Téléchargement PDF en cours de développement.'
    });
  }

}
