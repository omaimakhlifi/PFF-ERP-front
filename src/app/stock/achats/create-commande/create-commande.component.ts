import { Component, EventEmitter, Input, Output, SimpleChanges, OnInit, OnChanges } from '@angular/core';
import { BonEntree, CommandeFournisseur, Fournisseur, Products } from '../../models';
import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup, FormBuilder, Validators, FormArray } from '@angular/forms';
import { forkJoin } from 'rxjs';
import Swal from 'sweetalert2';
import { StockService } from '../../stock.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-create-commande',
  imports: [SharedModule, CommonModule],
  templateUrl: './create-commande.component.html',
  styleUrls: ['./create-commande.component.scss']
})
export class CreateCommandeComponent implements OnInit, OnChanges {

  @Input() commandeToEdit: CommandeFournisseur | null = null;
  @Output() commandeSaved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  commandeForm: FormGroup;
  isLoading = false;
  produitsList: Products[] = [];
  fournisseursList: Fournisseur[] = [];

  constructor(private fb: FormBuilder, private stockService: StockService) {
    this.commandeForm = this.fb.group({
      numero: ['', Validators.required],
      fournisseur: [null, Validators.required],
      date_commande: [''],
      date_livraison: ['', Validators.required],
      statut: [''],
      lignes: this.fb.array([])
    });
  }

  ngOnInit(): void {
    forkJoin({
      produits: this.stockService.getProducts(),
      fournisseurs: this.stockService.getFournisseurs()
    }).subscribe(({ produits, fournisseurs }) => {
      this.produitsList = produits;
      this.fournisseursList = fournisseurs;

      if (this.commandeToEdit) {
        this.populateForm(this.commandeToEdit);
      } else {
        this.addLigne();
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['commandeToEdit'] &&
      this.commandeToEdit &&
      this.produitsList.length > 0 &&
      this.fournisseursList.length > 0
    ) {
      this.populateForm(this.commandeToEdit);
    }
  }

  get lignes(): FormArray {
    return this.commandeForm.get('lignes') as FormArray;
  }

  addLigne(): void {
    this.lignes.push(this.fb.group({
      produit_id: [null, Validators.required],
      quantite: [1, [Validators.required, Validators.min(1)]],
      prix_achat: [0, Validators.required],
    }));
  }

  removeLigne(index: number): void {
    this.lignes.removeAt(index);
  }

  private populateForm(commande: CommandeFournisseur): void {
    const fournisseurObj = this.fournisseursList.find(f => f.id === commande.fournisseur_id) || null;

    this.commandeForm.patchValue({
      numero: commande.numero,
      date_commande: commande.date_commande,
      date_livraison: commande.date_livraison,
      statut: commande.statut,
      fournisseur: fournisseurObj
    });

    this.lignes.clear();

    (commande.lignes || []).forEach(ligne => {
      const produitObj = this.produitsList.find(p => p.id === ligne.produit_id) || null;

      this.lignes.push(this.fb.group({
        produit_id: [produitObj, Validators.required],
        quantite: [ligne.quantite, [Validators.required, Validators.min(1)]],
        prix_achat: [ligne.prix_achat, Validators.required]
      }));
    });
  }

  onSubmit(): void {
    if (this.commandeForm.invalid) {
      this.commandeForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const formData = {
      numero: this.commandeForm.value.numero,
      fournisseur_id: this.commandeForm.value.fournisseur?.id,
      date_commande: this.commandeForm.value.date_commande,
      date_livraison: this.commandeForm.value.date_livraison,
      statut: this.commandeForm.value.statut,
      lignes: this.commandeForm.value.lignes.map((ligne: any) => ({
        produit_id: ligne.produit_id.id,
        quantite: ligne.quantite,
        prix_achat: ligne.prix_achat
      }))
    };

    const saveObservable = this.commandeToEdit
      ? this.stockService.updateCommande(this.commandeToEdit.id, formData)
      : this.stockService.createCommande(formData);

    saveObservable.subscribe({
      next: () => {
        this.isLoading = false;
        this.commandeSaved.emit();
        this.commandeForm.reset();
        this.lignes.clear();
        this.addLigne();
        Swal.fire({
          icon: 'success',
          title: this.commandeToEdit ? 'Commande modifiée' : 'Commande ajoutée',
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
    this.commandeForm.reset();
    this.lignes.clear();
    this.addLigne();
  }

  compareById = (a: any, b: any) => a && b && a.id === b.id;
}
