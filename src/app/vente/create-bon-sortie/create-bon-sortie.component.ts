import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { BonSortie, BonSortieLine, CommandeClient } from '../models';
import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { VentesService } from '../ventes.service';
@Component({
  selector: 'app-create-bon-sortie',
  standalone: true,
  imports: [SharedModule, CommonModule],
  templateUrl: './create-bon-sortie.component.html',
  styleUrls: ['./create-bon-sortie.component.scss']
})
export class CreateBonSortieComponent {
  @Input() bonToEdit: BonSortie | null = null;
  @Output() bonSaved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  bonForm: FormGroup;
  isLoading = false;
  commandesClient: CommandeClient[] = [];
  bonLignes: BonSortieLine[] = [];
  currentBonId: number | null = null;

  constructor(private fb: FormBuilder, private ventesService: VentesService) {
    this.bonForm = this.fb.group({
      numero: ['', Validators.required],
      commande: [null, Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadCommandesConfirmées();

    this.bonForm.get('commande')?.valueChanges.subscribe(selectedCmd => {
      if (selectedCmd?.id) {
        this.loadCommandeLines(selectedCmd.id);
      } else {
        this.bonLignes = [];
      }
    });

    if (this.bonToEdit) {
      this.populateForm(this.bonToEdit);
    }
  }

  loadCommandesConfirmées(): void {
    this.ventesService.getCommande().subscribe({
      next: (data: CommandeClient[]) => {
        this.commandesClient = data.filter(c => c.status === 'confirmed');
      },
      error: () => {
        Swal.fire('Erreur', 'Impossible de charger les commandes.', 'error');
      }
    });
  }

  loadCommandeLines(commandeId: number): void {
    this.isLoading = true;
    this.ventesService.getCommandeLines(commandeId).subscribe({
      next: (lines: BonSortieLine[]) => {
        this.isLoading = false;
        this.bonLignes = lines.map(ligne => ({
          ...ligne,
          subtotal: ligne.quantity * ligne.price,
          commentaire: '',
        }));
      },
      error: () => {
        this.isLoading = false;
        Swal.fire('Erreur', 'Impossible de charger les lignes de la commande.', 'error');
      }
    });
  }

  populateForm(bon: BonSortie): void {
    const commandeObj = this.commandesClient.find(c => c.id === (bon.commande?.id ?? bon.commande_id)) || null;
    this.bonForm.patchValue({
      numero: bon.numero,
      commande: commandeObj,
    });
  }

  private getBonFormData(): any {
    return {
      numero: this.bonForm.value.numero,
      commande_id: this.bonForm.value.commande?.id,
      lines: this.bonLignes.map(l => ({
        product_id: l.product_id || l.product?.id,
        quantity: l.quantity,
        price: l.price,
        tva: l.tva
      }))
    };
  }

  onSubmit(): void {
    if (this.isFormInvalid()) return;

    this.isLoading = true;
    const formData = this.getBonFormData();

    const saveObservable = this.bonToEdit
      ? this.ventesService.updateBons(this.bonToEdit.id, formData)
      : this.ventesService.createBon(formData);

    saveObservable.subscribe({
      next: (bon: BonSortie) => {
        this.afterBonSaved(bon, 'Bon sauvegardé ✅');
      },
      error: (err: HttpErrorResponse) => {
        this.handleError(err, 'Erreur lors de la sauvegarde');
      }
    });
  }

  onValidate(): void {
    if (this.isFormInvalid()) return;

    this.isLoading = true;
    const formData = this.getBonFormData();

    this.ventesService.createBon(formData).subscribe({
      next: (bon: BonSortie) => {
        this.afterBonSaved(bon, 'Bon de sortie validé ✅');
      },
      error: (err: HttpErrorResponse) => {
        this.handleError(err, 'Erreur lors de la validation');
      }
    });
  }

  private isFormInvalid(): boolean {
    if (this.bonForm.invalid) {
      this.bonForm.markAllAsTouched();
      return true;
    }

    if (this.bonLignes.length === 0) {
      Swal.fire('Erreur', 'Veuillez sélectionner une commande avec des lignes.', 'error');
      return true;
    }

    return false;
  }

  private afterBonSaved(bon: BonSortie, message: string): void {
    this.isLoading = false;
    this.bonSaved.emit();
    this.bonForm.reset();
    this.bonLignes = [];
    this.currentBonId = bon.id;

    Swal.fire({
      icon: 'success',
      title: message,
      timer: 2000,
      showConfirmButton: false
    });
  }

  private handleError(err: HttpErrorResponse, title: string): void {
    this.isLoading = false;
    Swal.fire({
      icon: 'error',
      title: title,
      text: err.error?.message || err.error?.detail || 'Erreur inconnue',
      footer: `Code ${err.status}`
    });
  }

  onCancel(): void {
    this.cancel.emit();
    this.bonForm.reset();
    this.bonLignes = [];
    this.currentBonId = null;
  }

  compareById = (a: any, b: any) => a && b && a.id === b.id;
}
