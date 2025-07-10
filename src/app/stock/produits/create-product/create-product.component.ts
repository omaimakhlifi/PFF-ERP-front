// create-product.component.ts
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { Categorie, Products } from '../../models';
import { StockService } from '../../stock.service';
import Swal from 'sweetalert2';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-create-product',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './create-product.component.html',
  styleUrl: './create-product.component.scss'
})
export class CreateProductComponent implements OnChanges {
  @Input() productToEdit: Products | null = null;
  @Output() productSaved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  productForm: FormGroup;
  categories$!: Observable<Categorie[]>;
  isLoading = false;

  constructor(private fb: FormBuilder, private stockService: StockService) {
    this.productForm = this.fb.group({
      sku: ['', Validators.required],
      name: ['', Validators.required],
      category: [null, Validators.required],
      unit_price: [0, [Validators.required, Validators.min(0)]],
      description: [''],
      vat_rate: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
      stock_quantity: [0, Validators.required],
      initial_stock: [0, Validators.required],
      critical_threshold: [5, Validators.required],
      reorder_threshold: [10, Validators.required]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['productToEdit'] && this.productToEdit) {
      this.productForm.patchValue(this.productToEdit);
    }
  }

  ngOnInit(): void {
    this.categories$ = this.stockService.getArbreCategories();
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const formData = this.productForm.value;

    const saveObservable = this.productToEdit
      ? this.stockService.updateProduct(this.productToEdit.id, formData)
      : this.stockService.createProduct(formData);

    saveObservable.subscribe({
      next: () => {
        this.isLoading = false;
        this.productSaved.emit();
        this.productForm.reset();
        Swal.fire({
          icon: 'success',
          title: this.productToEdit ? 'Produit modifié' : 'Produit ajouté',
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
    this.productForm.reset();
  }
}
