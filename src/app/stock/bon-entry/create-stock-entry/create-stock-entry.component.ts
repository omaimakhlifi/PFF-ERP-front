import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges
} from '@angular/core';
import {
  BonEntree,
  CommandeFournisseur,
  Fournisseur,
  Products
} from '../../models';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';
import { forkJoin } from 'rxjs';
import { StockService } from '../../stock.service';
import { HttpErrorResponse } from '@angular/common/http';
import Swal from 'sweetalert2';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-create-stock-entry',
  standalone: true,
  imports: [SharedModule, CommonModule],
  templateUrl: './create-stock-entry.component.html',
  styleUrls: ['./create-stock-entry.component.scss']
})
export class CreateStockEntryComponent implements OnInit, OnChanges {

  @Input() bonToEdit: BonEntree | null = null;
  @Output() bonSaved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  bonForm: FormGroup;
  isLoading = false;
  produitsList: Products[] = [];
  fournisseursList: Fournisseur[] = [];
  commandesFournisseur: CommandeFournisseur[] = [];


  constructor(private fb: FormBuilder, private stockService: StockService) {
    this.bonForm = this.fb.group({
      numero: ['', Validators.required],
      fournisseur: [null, Validators.required], // Contiendra un objet complet
      facture: ['', Validators.required],
      commande: [null],                         // nouvelle ligne pour la commande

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

 if (this.bonToEdit) {
  const fournisseurId = this.bonToEdit.fournisseur_id;
  const commandeId = this.bonToEdit.commande_id;

  if (fournisseurId) {
    this.loadCommandesFournisseur(fournisseurId, () => {
      if (commandeId) {
        this.loadCommandeById(commandeId, () => {
          this.populateForm(this.bonToEdit!);
        });
      } else {
        this.populateForm(this.bonToEdit!);
      }
    });
  } else if (commandeId) {
    this.loadCommandeById(commandeId, () => {
      this.populateForm(this.bonToEdit!);
    });
  } else {
    this.populateForm(this.bonToEdit!);
  }
}


  });

  this.bonForm.get('fournisseur')?.valueChanges.subscribe((selectedFournisseur: Fournisseur) => {
    if (selectedFournisseur) {
      this.loadCommandesFournisseur(selectedFournisseur.id);
    } else {
      this.commandesFournisseur = [];
    }
  });
}


loadCommandesFournisseur(fournisseurId: number, callback?: () => void): void {
  this.stockService.getCommandesByFournisseur(fournisseurId).subscribe({
    next: (data) => {
      // Charger la liste des commandes du fournisseur
      this.commandesFournisseur = data;

      // S'assurer que la commande du bon est présente même si pas dans la liste
      const currentCommandeId = this.bonToEdit?.commande_id;
      if (currentCommandeId) {
        const alreadyInList = this.commandesFournisseur.some(c => c.id === currentCommandeId);
        if (!alreadyInList) {
          this.loadCommandeById(currentCommandeId, () => {
            if (callback) callback();
          });
          return; // le callback sera appelé après loadCommandeById
        }
      }
      if (callback) callback();
    },
    error: () => {
      console.error('Erreur lors du chargement des commandes.');
      if (callback) callback();
    }
  });
}

loadCommandeById(commandeId: number, callback?: () => void): void {
  this.stockService.getCommandeById(commandeId).subscribe({
    next: (commande) => {
      // Remplace dans la liste si elle existe déjà
      const index = this.commandesFournisseur.findIndex(c => c.id === commande.id);
      if (index !== -1) {
        this.commandesFournisseur[index] = commande; // mise à jour
      } else {
        this.commandesFournisseur = [...this.commandesFournisseur, commande];
      }
      if (callback) callback();
    },
    error: () => {
      console.error('Erreur lors du chargement de la commande.');
      if (callback) callback();
    }
  });
}






  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['bonToEdit'] &&
      this.bonToEdit &&
      this.produitsList.length > 0 &&
      this.fournisseursList.length > 0
    ) {
      this.populateForm(this.bonToEdit);
    }
  }

  get lignes(): FormArray {
    return this.bonForm.get('lignes') as FormArray;
  }

  addLigne(): void {
    this.lignes.push(this.fb.group({
      produit_id: [null, Validators.required],
      quantite: [1, [Validators.required, Validators.min(1)]],
      vat_rate: [0, Validators.required],
      unit_price: [0, Validators.required],
      remarque: ['']
    }));
  }

  removeLigne(index: number): void {
    this.lignes.removeAt(index);
  }
 populateForm(bon: BonEntree): void {
  const fournisseurObj = this.fournisseursList.find(f => f.id === (bon.fournisseur?.id ?? bon.fournisseur_id)) || null;
  const commandeObj = this.commandesFournisseur.find(c => c.id === bon.commande_id) || null;


  this.bonForm.patchValue({
    numero: bon.numero,
    fournisseur: fournisseurObj,
    commande: commandeObj,
    facture: bon.facture
  });

  this.lignes.clear();

  (bon.lignes || []).forEach(ligne => {
    const produitObj = this.produitsList.find(
      p => p.id === (ligne.produit?.id ?? ligne.produit_id)
    ) || null;

    this.lignes.push(this.fb.group({
      produit_id: [produitObj, Validators.required],
      quantite: [ligne.quantite, [Validators.required, Validators.min(1)]],
      vat_rate: [ligne.vat_rate, Validators.required],
      unit_price: [ligne.unit_price, Validators.required],
      remarque: [ligne.remarque || '']
    }));
  });
}




  onSubmit(): void {
  if (this.bonForm.invalid) {
    this.bonForm.markAllAsTouched();
    return;
  }

  this.isLoading = true;

  // Préparer le payload : extraire les ID des objets
  const formData = {
    numero: this.bonForm.value.numero,
    facture: this.bonForm.value.facture,
    fournisseur_id: this.bonForm.value.fournisseur?.id,
    commande_id: this.bonForm.value.commande?.id,
    lignes: this.bonForm.value.lignes.map((ligne: any) => ({
      produit_id: ligne.produit_id?.id,
      quantite: ligne.quantite,
      vat_rate: ligne.vat_rate,
      unit_price: ligne.unit_price,
      remarque: ligne.remarque
    }))
  };

  const saveObservable = this.bonToEdit
    ? this.stockService.updateBons(this.bonToEdit.id, formData)
    : this.stockService.createBons(formData);

  saveObservable.subscribe({
    next: (response: any) => {
      this.isLoading = false;
      this.bonSaved.emit();
      this.bonForm.reset();
      this.lignes.clear();
      this.addLigne();

      const statut = response.statut;
      const ecarts = response.ecarts || [];

      if (statut === 'validé') {
        Swal.fire({
          icon: 'success',
          title: 'Bon validé ✅',
          text: 'Le bon a été validé et le stock mis à jour.',
          timer: 2000,
          showConfirmButton: false
        });
      } else if (statut === 'brouillon') {
        Swal.fire({
          icon: 'warning',
          title: 'Bon enregistré en brouillon ⚠️',
          html: ecarts.length
            ? `<p>Des écarts ont été détectés :</p><ul style="text-align: left;">${ecarts.map((e: string) => `<li>${e}</li>`).join('')}</ul>`
            : 'Des écarts ont été détectés. Veuillez vérifier le bon.',
          confirmButtonText: 'OK'
        });
      } else {
        Swal.fire({
          icon: 'info',
          title: 'Bon enregistré',
          text: `Statut du bon : ${statut || 'inconnu'}`,
        });
      }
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
    this.bonForm.reset();
    this.lignes.clear();
    this.addLigne();
  }

  // Comparateur utilisé pour afficher correctement les valeurs dans les <select>
  compareById = (a: any, b: any) => a && b && a.id === b.id;
}
