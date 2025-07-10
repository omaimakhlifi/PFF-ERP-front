import { HttpErrorResponse } from '@angular/common/module.d-CnjH8Dlt';
import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Fournisseur } from 'src/app/stock/models';
import { StockService } from 'src/app/stock/stock.service';
import Swal from 'sweetalert2';
import { Client } from '../models';
import { VentesService } from '../ventes.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-create-client',
  standalone:true,
  imports: [SharedModule,CommonModule],
  templateUrl: './create-client.component.html',
  styleUrl: './create-client.component.scss'
})
export class CreateClientComponent {
  @Input() clientToEdit: Client | null = null;
  @Output() clientSaved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  clientForm: FormGroup;
  isLoading = false;

  constructor(private fb: FormBuilder, private venteService: VentesService) {
    this.clientForm = this.fb.group({
      name: ['', Validators.required],
      address: ['', Validators.required],
      phone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
    });
  }

  ngOnInit(): void {
    if (this.clientToEdit) {
      this.populateForm(this.clientToEdit);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['clientToEdit'] && this.clientToEdit) {
      this.populateForm(this.clientToEdit);
    }
  }

  private populateForm(client: Client): void {
    this.clientForm.patchValue({
      name: client.name,
      address: client.address,
      phone: client.phone,
      email: client.email,
    });
  }

  onSubmit(): void {
    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const formData = this.clientForm.value;

    const saveObservable = this.clientToEdit
      ? this.venteService.updateClient(this.clientToEdit.id, formData)
      : this.venteService.createClient(formData);

    saveObservable.subscribe({
      next: () => {
        this.isLoading = false;
        this.clientSaved.emit();
        this.clientForm.reset();
        Swal.fire({
          icon: 'success',
          title: this.clientToEdit ? 'Client modifié' : 'Client ajouté',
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
    this.clientForm.reset();
  }

}
