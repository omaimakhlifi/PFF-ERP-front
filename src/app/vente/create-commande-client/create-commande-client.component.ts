import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormArray } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Client, CommandeClient, LigneCommandeClient } from '../models';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import Swal from 'sweetalert2';
import { VentesService } from '../ventes.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Products } from 'src/app/stock/models';

@Component({
  selector: 'app-create-commande-client',
  standalone: true,
  imports: [SharedModule, CommonModule],
  templateUrl: './create-commande-client.component.html',
  styleUrl: './create-commande-client.component.scss'
})
export class CreateCommandeClientComponent implements OnInit {
  @Input() commandeToEdit: CommandeClient | null = null;
  @Output() commandeSaved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  commandeForm: FormGroup;
  isLoading = false;
  produitsList: Products[] = [];
  clientList: Client[] = [];

  constructor(private fb: FormBuilder, private venteService: VentesService) {
    this.commandeForm = this.fb.group({
      ref: [''],
      client: [null, Validators.required], // objet client sélectionné
      status: ['', Validators.required],
      lignes: this.fb.array([])
    });
  }

  ngOnInit(): void {
    forkJoin({
      produits: this.venteService.getProducts(),
      clients: this.venteService.getClients()
    }).subscribe(({ produits, clients }) => {
      this.produitsList = produits;
      this.clientList = clients;

      if (this.commandeToEdit) {
        this.populateForm(this.commandeToEdit);
      }
    });
  }

  get lignes(): FormArray {
    return this.commandeForm.get('lignes') as FormArray;
  }

 addLigne(ligne?: LigneCommandeClient): void {
  const ligneGroup = this.fb.group({
    product_id: [ligne?.product?.id || ligne?.product_id || null, Validators.required],
    quantity: [ligne?.quantity || 1, [Validators.required, Validators.min(1)]],
    price: [{ value: ligne?.price || 0, disabled: true }],
    tva: [{ value: ligne?.tva || 0, disabled: true }],
    total_ht: [{ value: ligne?.total_ht || 0, disabled: true }],
    total_ttc: [{ value: ligne?.total_ttc || 0, disabled: true }],
    montant_total: [{ value: ligne?.montant_total || 0, disabled: true }]
  });

 ligneGroup.get('quantity')?.valueChanges.subscribe(quantity => {
  const safeQuantity = quantity ?? 0; // ✅ transforme null en 0
  this.recalculerTotaux(ligneGroup, safeQuantity);
});


  this.lignes.push(ligneGroup);
}

recalculerTotaux(ligneGroup: FormGroup, quantity: number): void {
  const price = ligneGroup.get('price')?.value || 0;
  const tva = ligneGroup.get('tva')?.value || 0;

  const totalHT = quantity * price;
  const totalTTC = totalHT * (1 + tva / 100);

  ligneGroup.patchValue({
    total_ht: totalHT,
    total_ttc: totalTTC,
    montant_total: totalTTC
  }, { emitEvent: false }); // éviter boucle infinie
}

onProductSelected(productId: number, ligneIndex: number): void {
  const selectedProduct = this.produitsList.find(p => p.id === productId);
  if (!selectedProduct) return;

const ligneGroup = this.lignes.at(ligneIndex) as FormGroup;

  // Mettre à jour price et tva avec les données du produit
  ligneGroup.patchValue({
    price: selectedProduct.unit_price ?? 0,
    tva: selectedProduct.vat_rate ?? 0,
  });

  const quantity = ligneGroup.get('quantity')?.value || 1;
  this.recalculerTotaux(ligneGroup, quantity);
}


  removeLigne(index: number): void {
    this.lignes.removeAt(index);
  }

  populateForm(commande: CommandeClient): void {
    const clientObj = this.clientList.find(c => c.id === (commande.client?.id ?? commande.client_id)) || null;

    this.commandeForm.patchValue({
      ref: commande.ref,
      client: clientObj,
      status: commande.status
    });

    this.lignes.clear();
    (commande.lignes || []).forEach(ligne => this.addLigne(ligne));
  }

  onSubmit(): void {
    if (this.commandeForm.invalid) {
      this.commandeForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const formData: Partial<CommandeClient> = {
      ref: this.commandeForm.value.ref,
      client_id: this.commandeForm.value.client?.id,
      status: this.commandeForm.value.status,
      lignes: this.commandeForm.value.lignes.map((ligne: any) => ({
        product_id: ligne?.product_id,
        quantity: ligne.quantity
      }))
    };

    const saveObservable = this.commandeToEdit
      ? this.venteService.updateCommande(this.commandeToEdit.id, formData)
      : this.venteService.createCommande(formData);

    saveObservable.subscribe({
      next: () => {
        this.isLoading = false;
        this.commandeSaved.emit();
        this.commandeForm.reset();
        this.lignes.clear();
        this.addLigne();
        Swal.fire({
          icon: 'success',
          title: this.commandeToEdit ? 'Commande mise à jour ✅' : 'Commande créée ✅',
          timer: 2000,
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

  onProductChange(event: Event, ligneIndex: number): void {
    const target = event.target as HTMLSelectElement | null;
    if (!target) return;
    const selectedProductId = Number(target.value);
    if (!isNaN(selectedProductId)) {
      this.onProductSelected(selectedProductId, ligneIndex);
    }
  }

 
  onCancel(): void {
    this.cancel.emit();
    this.commandeForm.reset();
    this.lignes.clear();
    this.addLigne();
  }

  compareById = (a: any, b: any) => a && b && a.id === b.id;
}
