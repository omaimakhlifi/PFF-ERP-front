import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { CommandeFournisseur } from '../../models';
import { ActivatedRoute, Router } from '@angular/router';
import { StockService } from '../../stock.service';
import { HttpClient } from '@angular/common/http';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-commande-detail',
  imports: [SharedModule,CommonModule],
  templateUrl: './commande-detail.component.html',
  styleUrl: './commande-detail.component.scss'
})
export class CommandeDetailComponent {
  commande!: CommandeFournisseur;
  isLoading = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private stockService: StockService,
    private http:HttpClient
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadCommande(+id);
    } else {
      this.errorMessage = 'ID du bon manquant.';
    }
  }
  downloadPDF() {
  const commandeId = this.commande.id;
  const pdfUrl = `http://localhost:8000/api/commande-fournisseur/${commandeId}/bon-commande/`; 

  window.open(pdfUrl, '_blank');
}
sendPDFByEmail(): void {
  this.http.post<any>(`http://localhost:8000/api/commande-fournisseur/${this.commande.id}/envoyer-pdf/`, {})
    .subscribe({
      next: (response) => {
        if (response.success) {
          Swal.fire({
            icon: 'success',
            title: 'Email envoyé',
            html: `
              <b>Commande :</b> ${response.commande}<br>
              <b>Fournisseur :</b> ${response.fournisseur}<br><br>
              ${response.message}
            `
          });
        } else {
          Swal.fire('Erreur', response.message || 'Erreur inconnue.', 'error');
        }
      },
      error: (error) => {
        const message = error?.error?.message || 'Échec de l’envoi de l’email.';
        Swal.fire('Erreur', message, 'error');
      }
    });
}

  loadCommande(id: number): void {
    this.isLoading = true;
    this.stockService.getCommandeById(id).subscribe({
      next: (data) => {
        this.commande = data;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Erreur lors du chargement du bon d’entrée.';
        this.isLoading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['stock/commandes']);
  }

}
