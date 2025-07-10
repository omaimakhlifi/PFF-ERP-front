import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { Categorie, Entreprise } from 'src/app/stock/models';
import { StockService } from 'src/app/stock/stock.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-create-entreprise',
  standalone:true,
  imports: [SharedModule,CommonModule],
  templateUrl: './create-entreprise.component.html',
  styleUrl: './create-entreprise.component.scss'
})
export class CreateEntrepriseComponent implements OnChanges {
  @Input() entrepriseToEdit: Entreprise | null = null;
  @Output() entrepriseSaved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  entrepriseForm: FormGroup;
  logoPreview: string | ArrayBuffer | null = null;

  isLoading = false;

  constructor(private fb: FormBuilder, private stockService: StockService) {
    this.entrepriseForm = this.fb.group({
      nom: ['', Validators.required],
      adresse: ['', Validators.required],
      telephone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],  
      site_web: ['', [Validators.required, Validators.pattern('https?://.+')]],
      matricule_fiscale: ['',Validators.required],
      logo: ['',Validators.required],
      description: [''],
      
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entrepriseToEdit'] && this.entrepriseToEdit) {
      this.entrepriseForm.patchValue(this.entrepriseToEdit);
    }
  }

  ngOnInit(): void {
   
  }

  onSubmit(): void {
  if (this.entrepriseForm.invalid) {
    this.entrepriseForm.markAllAsTouched();
    return;
  }

  this.isLoading = true;

  const rawValue = this.entrepriseForm.value;
  const formData = new FormData();

  // Ajoute chaque champ dans FormData
  for (const key in rawValue) {
    if (rawValue.hasOwnProperty(key)) {
      // Si le champ est logo et qu’il existe, ajoute le fichier
      if (key === 'logo' && rawValue[key]) {
        formData.append('logo', rawValue[key]);
      } else {
        formData.append(key, rawValue[key]);
      }
    }
  }

  const saveObservable = this.entrepriseToEdit
    ? this.stockService.updateEntreprise(this.entrepriseToEdit.id, formData)
    : this.stockService.createEntreprise(formData);

  saveObservable.subscribe({
    next: () => {
      this.isLoading = false;
      this.entrepriseSaved.emit();
      this.entrepriseForm.reset();
      this.logoPreview = null;
      Swal.fire({
        icon: 'success',
        title: this.entrepriseToEdit ? 'Entreprise modifiée' : 'Entreprise ajoutée',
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
    this.entrepriseForm.reset();
  }


  onLogoSelected(event: Event): void {
  const fileInput = event.target as HTMLInputElement;
  if (fileInput?.files?.length) {
    const file = fileInput.files[0];
    this.entrepriseForm.get('logo')?.setValue(file);

    // Lire le fichier et générer l'aperçu
    const reader = new FileReader();
    reader.onload = () => {
      this.logoPreview = reader.result;
    };
    reader.readAsDataURL(file);
  }
}



}
