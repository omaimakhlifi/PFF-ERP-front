// all-products.component.ts
import { Component, OnInit } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { StockService } from '../../stock.service';
import { Products } from '../../models';
import Swal from 'sweetalert2';
import { CreateProductComponent } from '../create-product/create-product.component';

@Component({
  selector: 'app-all-products',
  standalone: true,
  imports: [SharedModule, CreateProductComponent],
  templateUrl: './all-products.component.html',
  styleUrl: './all-products.component.scss'
})
export class AllProductsComponent implements OnInit {
  produits: Products[] = [];
  isLoading = true;
  errorMessage = '';
  showAddProductModal = false;
  productBeingEdited: Products | null = null;
  currentPage = 1;
  searchTerm: string = '';

  itemsPerPage = 10;
  lastSearchTerm: string = '';
  searchTimeout: any;

  constructor(private stockService: StockService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

 getEtatStockDetails(stock: number | null, seuil: number | null): { label: string, cssClass: string } {
  const qte = stock ?? 0;
  const seuilCritique = seuil ?? 0;

  if (qte === 0) {
    return { label: 'Rupture', cssClass: 'bg-danger' };
  } else if (qte <= seuilCritique) {
    return { label: 'Stock faible', cssClass: 'bg-warning text-dark' };
  } else {
    return { label: 'En stock', cssClass: 'bg-success' };
  }
}




  get paginatedProduits() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.produits.slice(start, start + this.itemsPerPage);
  }

  get totalPages(): number[] {
    return Array(Math.ceil(this.produits.length / this.itemsPerPage))
      .fill(0)
      .map((_, i) => i + 1);
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages.length) {
      this.currentPage = page;
    }
  }
  onSearchChange(): void {
    // Si le terme n'a pas changé, ne rien faire
    if (this.searchTerm === this.lastSearchTerm) return;

    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      const params = this.searchTerm ? { search: this.searchTerm } : {};
      this.stockService.getProduitFiltred(params).subscribe(data => {
        this.produits = data;
        this.lastSearchTerm = this.searchTerm; // mettre à jour le dernier terme recherché
      });
    }, 300); // 300ms de délai pour un ressenti instantané sans spammer le backend
  }


  loadProducts(): void {
    this.stockService.getProducts().subscribe({
      next: (data) => {
        this.produits = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de chargement :', err);
        this.errorMessage = 'Erreur de chargement.';
        this.isLoading = false;
      }
    });
  }
 

  onDeleteProduct(product: Products): void {
    Swal.fire({
      title: 'Voulez-vous vraiment supprimer ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui',
      cancelButtonText: 'Annuler'
    }).then(result => {
      if (result.isConfirmed) {
        this.stockService.deleteProducts(product.id).subscribe({
          next: () => {
            this.loadProducts();
            Swal.fire('Supprimé !', 'Le produit a été supprimé.', 'success');
          },
          error: (err) => {
            console.error(err);
            Swal.fire('Erreur', 'Échec de la suppression.', 'error');
          }
        });
      }
    });
  }

  openAddProductModal(): void {
    this.productBeingEdited = null;
    this.showAddProductModal = true;
  }

  onEditProduct(product: Products): void {
    this.productBeingEdited = { ...product }; // Clonage défensif
    this.showAddProductModal = true;
  }

  closeAddProductModal(): void {
    this.showAddProductModal = false;
    this.productBeingEdited = null;
  }

  onProductSaved(): void {
    this.closeAddProductModal();
    this.loadProducts();
  }
}
