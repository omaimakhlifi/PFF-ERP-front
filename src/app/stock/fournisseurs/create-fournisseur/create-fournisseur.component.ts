import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { Fournisseur } from '../../models';
import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { StockService } from '../../stock.service';

@Component({
  selector: 'app-create-fournisseur',
  standalone:true,
  imports: [SharedModule],
  templateUrl: './create-fournisseur.component.html',
  styleUrl: './create-fournisseur.component.scss'
})
export class CreateFournisseurComponent {
  @Input() fournisseurToEdit: Fournisseur | null = null;
  @Output() fournisseurSaved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  fournisseurForm: FormGroup;
  isLoading = false;

  constructor(private fb: FormBuilder, private stockService: StockService) {
    this.fournisseurForm = this.fb.group({
      nom: ['', Validators.required],
      matricule_fiscale: ['', Validators.required],
      adresse: ['', Validators.required],
      telephone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
    });
  }

  ngOnInit(): void {
    if (this.fournisseurToEdit) {
      this.populateForm(this.fournisseurToEdit);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['fournisseurToEdit'] && this.fournisseurToEdit) {
      this.populateForm(this.fournisseurToEdit);
    }
  }

  private populateForm(fournisseur: Fournisseur): void {
    this.fournisseurForm.patchValue({
      nom: fournisseur.nom,
      matricule_fiscale: fournisseur.matricule_fiscale,
      adresse: fournisseur.adresse,
      telephone: fournisseur.telephone,
      email: fournisseur.email,
    });
  }

  onSubmit(): void {
    if (this.fournisseurForm.invalid) {
      this.fournisseurForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const formData = this.fournisseurForm.value;

    const saveObservable = this.fournisseurToEdit
      ? this.stockService.updateFournisseur(this.fournisseurToEdit.id, formData)
      : this.stockService.createFournisseur(formData);

    saveObservable.subscribe({
      next: () => {
        this.isLoading = false;
        this.fournisseurSaved.emit();
        this.fournisseurForm.reset();
        Swal.fire({
          icon: 'success',
          title: this.fournisseurToEdit ? 'Fournisseur modifié' : 'Fournisseur ajouté',
          timer: 1500,
          showConfirmButton: false
        });
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: err.error?.message || 'Erreur inconnue',
          footer: `Code ${err.status}`
        });
      }
    });
  }

  onCancel(): void {
    this.cancel.emit();
    this.fournisseurForm.reset();
  }
}
