import { Component, OnInit } from '@angular/core';
import { StockMovement } from '../../models';
import { StockService } from '../../stock.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-mouvement-stock',
  standalone: true,
  imports: [SharedModule, CommonModule],
  templateUrl: './mouvement-stock.component.html',
  styleUrl: './mouvement-stock.component.scss'
})
export class MouvementStockComponent implements OnInit {
  currentPage = 1;
  itemsPerPage = 10;
  searchTimeout: any;
  isLoading = true;
  errorMessage = '';

  mouvements: StockMovement[] = [];
  filteredMouvements: StockMovement[] = []; // liste filtrée localement
  categories: any[] = [];

  filters = {
    startDate: '',
    endDate: '',
    category: '',
    type: '',
    search: ''
  };

  indicators = {
    totalIn: 0,
    totalOut: 0,
    variation: 0,
    uniqueProducts: 0
  };

  constructor(private stockMovementService: StockService, private router: Router) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadMouvements();
  }

  loadCategories(): void {
    this.stockMovementService.getArbreCategories().subscribe({
      next: res => this.categories = res,
      error: (err: unknown) => {
        console.error('Erreur lors du chargement des catégories :', err);
        this.categories = [];
      }
    });
  }

  loadMouvements(): void {
    this.stockMovementService.getMovements().subscribe({
      next: (data: StockMovement[]) => {
        this.mouvements = data;
        this.filteredMouvements = [...data]; // Initialiser la liste filtrée
        this.isLoading = false;
        this.updateIndicators();
      },
      error: (err: unknown) => {
        console.error('Erreur de chargement :', err);
        this.errorMessage = 'Erreur de chargement.';
        this.isLoading = false;
      }
    });
  }

  applyFilters(value: string, field: string): void {
    const key = field as keyof typeof this.filters;
    this.filters[key] = value.toLowerCase().trim();

   this.filteredMouvements = this.mouvements.filter(m => {
  const matchSearch =
    !this.filters.search ||
    m.reference?.toLowerCase().includes(this.filters.search) ||
    m.product?.sku?.toLowerCase().includes(this.filters.search);

  const matchCategory =
    !this.filters.category ||
    m.product?.category_detail?.nom?.toLowerCase() === this.filters.category;

  const matchType =
    !this.filters.type ||
    m.movement_type?.toLowerCase() === this.filters.type;

  const matchDateRange = (() => {
  if (!this.filters.startDate && !this.filters.endDate) return true;

  const mouvementDate = new Date(m.created_at);

  if (this.filters.startDate && this.filters.endDate) {
    const start = new Date(this.filters.startDate);
    const end = new Date(this.filters.endDate);
    // Ajuster la fin à 23:59:59 pour inclure toute la journée
    end.setHours(23, 59, 59, 999);

    return mouvementDate >= start && mouvementDate <= end;
  } else if (this.filters.startDate) {
    const start = new Date(this.filters.startDate);
    return mouvementDate >= start;
  } else if (this.filters.endDate) {
    const end = new Date(this.filters.endDate);
    end.setHours(23, 59, 59, 999);
    return mouvementDate <= end;
  }
  return true;
})();


  return matchSearch && matchCategory && matchType && matchDateRange;
});

    this.currentPage = 1; // reset page à chaque filtre
  }

  updateIndicators(): void {
    this.stockMovementService.getIndicators(this.filters).subscribe({
      next: (data: any) => {
        this.indicators = {
          totalIn: data.total_in ?? 0,
          totalOut: data.total_out ?? 0,
          variation: data.variation ?? 0,
          uniqueProducts: data.unique_products ?? 0
        };
      },
      error: (err: unknown) => console.error('Erreur lors du chargement des indicateurs :', err)
    });
  }

  paginatedMouvements(): StockMovement[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredMouvements.slice(start, start + this.itemsPerPage);
  }

  get totalPages(): number[] {
    const totalItems = this.filteredMouvements.length;
    return Array(Math.max(1, Math.ceil(totalItems / this.itemsPerPage))).fill(0).map((_, i) => i + 1);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages.length) {
      this.currentPage = page;
    }
  }

  badgeClass(type: string): string {
    switch (type) {
      case 'IN': return 'bg-success text-white';
      case 'OUT': return 'bg-danger text-white';
      case 'ADJ': return 'bg-warning text-dark';
      default: return 'bg-secondary text-white';
    }
  }

  goToStockCard(productId: number): void {
    this.router.navigate(['/products', productId, 'stock-card']);
  }
}
