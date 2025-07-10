import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { Categorie } from '../../models';
import { StockService } from '../../stock.service';

@Component({
  selector: 'app-add-categorie',
  standalone:true,
  imports: [CommonModule, DragDropModule],
  templateUrl: './add-categorie.component.html',
  styleUrl: './add-categorie.component.scss'
})
export class AddCategorieComponent {
   @Input() categorieToEdit: Categorie | null = null;
  @Input() allCategories: { id: number, libelle: string }[] = [];
  @Output() categorieSaved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  categorieForm: FormGroup;
  isLoading = false;

  constructor(private fb: FormBuilder, private stockService: StockService) {
    this.categorieForm = this.fb.group({
      nom: ['', Validators.required],
      description: [''],
      parent: [null]
    });
  }

  ngOnInit(): void {
    if (this.categorieToEdit) {
      this.populateForm(this.categorieToEdit);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['categorieToEdit'] && this.categorieToEdit) {
      this.populateForm(this.categorieToEdit);
    }
  }

  private populateForm(categorie: Categorie): void {
    this.categorieForm.patchValue({
      nom: categorie.nom,
      description: categorie.description || '',
      parent: categorie.parent ?? null
    });
  }

  onSubmit(): void {
    if (this.categorieForm.invalid) {
      this.categorieForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const formData = this.categorieForm.value;

    const saveObs = this.categorieToEdit
      ? this.stockService.updateCategorie(this.categorieToEdit.id, formData)
      : this.stockService.createCategorie(formData);

    saveObs.subscribe({
      next: () => {
        this.isLoading = false;
        this.categorieSaved.emit();
        this.categorieForm.reset();
        Swal.fire({
          icon: 'success',
          title: this.categorieToEdit ? 'Catégorie modifiée' : 'Catégorie ajoutée',
          timer: 1500,
          showConfirmButton: false
        });
      },
      error: (err) => {
        this.isLoading = false;
        console.error(err);
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: err.error?.message || 'Erreur inconnue'
        });
      }
    });
  }

  onCancel(): void {
    this.cancel.emit();
    this.categorieForm.reset();
  }

}
