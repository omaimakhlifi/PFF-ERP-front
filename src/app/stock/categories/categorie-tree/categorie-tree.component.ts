import { Component, inject, OnInit } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { Categorie } from '../../models';
import { StockService } from '../../stock.service';
import { CategorieCardComponent } from '../categorie-card/categorie-card.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-categorie-tree',
  standalone: true,
  imports: [SharedModule, CategorieCardComponent],
  templateUrl: './categorie-tree.component.html',
  styleUrl: './categorie-tree.component.scss'
})
export class CategorieTreeComponent implements OnInit {
  private stockService = inject(StockService);

  categories: Categorie[] = [];
  allCategories: { id: number, libelle: string }[] = []; // liste aplatie avec libellé hiérarchique

  newCat = {
    nom: '',
    description: '',
    parent: null as number | null
  };

  showForm = false; // 🟢 Ajouté : contrôle l'affichage du formulaire modal

  ngOnInit(): void {
    this.reloadCategories();
  }

  reloadCategories(): void {
    this.stockService.getArbreCategories().subscribe(data => {
      this.categories = data.filter(cat => cat.parent === null);
      this.allCategories = this.flattenCategories(data);
    });
  }

  /**
   * Transforme l'arbre en une liste plate avec libellé hiérarchique
   */
  private flattenCategories(categories: Categorie[], parentPath = ''): { id: number, libelle: string }[] {
    let result: { id: number, libelle: string }[] = [];
    for (const cat of categories) {
      const label = parentPath ? `${parentPath} > ${cat.nom}` : cat.nom;
      result.push({ id: cat.id, libelle: label });
      if (cat.sous_categories?.length) {
        result = result.concat(this.flattenCategories(cat.sous_categories, label));
      }
    }
    return result;
  }

  openForm(): void {
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.resetForm();
  }

  onSubmitNewCat(): void {
    if (!this.newCat.nom.trim()) {
      Swal.fire('Nom requis', 'Veuillez saisir un nom.', 'warning');
      return;
    }

    const payload = {
      nom: this.newCat.nom,
      description: this.newCat.description,
      parent: this.newCat.parent
    };

    this.stockService.createCategorie(payload).subscribe({
      next: () => {
        this.closeForm(); // 🟢 Ferme le formulaire après succès
        this.reloadCategories();
        Swal.fire('✅ Catégorie créée', 'La nouvelle catégorie a été ajoutée.', 'success');
      },
      error: err => {
        console.error("Erreur :", err);
        Swal.fire('Erreur', err.error?.nom?.[0] || 'Une erreur est survenue.', 'error');
      }
    });
  }

  onDeleteCategorie(categorie: Categorie): void {
    Swal.fire({
      title: 'Supprimer la catégorie ?',
      text: `Voulez-vous vraiment supprimer "${categorie.nom}" ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler'
    }).then(result => {
      if (result.isConfirmed) {
        this.stockService.deleteCategorie(categorie.id).subscribe({
          next: () => {
            this.reloadCategories();
            Swal.fire('Supprimé !', 'La catégorie a été supprimée.', 'success');
          },
          error: (err) => {
            console.error(err);
            Swal.fire('Erreur', 'Échec de la suppression.', 'error');
          }
        });
      }
    });
  }

  onEditCategorie(cat: Categorie): void {
    this.newCat = {
      nom: cat.nom,
      description: cat.description || '',
      parent: cat.parent ?? null
    };
    this.showForm = true; // 🟢 Affiche le formulaire pour l'édition
    Swal.fire('Édition', 'Les champs ont été remplis avec la catégorie sélectionnée.', 'info');
  }

  resetForm(): void {
    this.newCat = { nom: '', description: '', parent: null };
  }
}
