import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { ProductStockCard } from '../../models';
import { StockService } from '../../stock.service';

@Component({
  selector: 'app-card-stock',
  standalone:true,
  imports: [SharedModule,CommonModule],
  templateUrl: './card-stock.component.html',
  styleUrl: './card-stock.component.scss'
})
export class CardStockComponent implements OnInit{
   stockCard: ProductStockCard | null = null;

  constructor(private route: ActivatedRoute, private productService: StockService) {}

  ngOnInit(): void {
    const productId = Number(this.route.snapshot.paramMap.get('id'));
    this.productService.getProductStockCard(productId).subscribe({
      next: (data) => this.stockCard = data,
      error: (err) => console.error('Erreur chargement fiche de stock', err)
    });
  }

}
