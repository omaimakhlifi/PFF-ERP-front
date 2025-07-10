import { Component, OnInit } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { StockService } from '../../stock.service';
import { KpiResponse, DashboardData, ChartDataPoint, KpiCard } from '../../models';

@Component({
  selector: 'app-dashboard-bon-entree',
  standalone: true,
  imports: [SharedModule, NgApexchartsModule],
  templateUrl: './dashboard-bon-entree.component.html',
  styleUrls: ['./dashboard-bon-entree.component.scss']
})
export class DashboardBonEntreeComponent implements OnInit {
  // Graphiques bons d'entrée
  chartLabels: string[] = [];
  barChartData: ChartDataPoint[] = [{ data: [] }];
  lineChartData: ChartDataPoint[] = [{ data: [] }];

  // KPI cards
  entryCards: KpiCard[] = [];
  exitCards: KpiCard[] = [];

  // Données statistiques
  topClients: any[] = [];
  topProducts: any[] = [];
  slowProducts: any[] = [];
  entryTotal: number = 0;
  entryValue: string = '0 €';
  exitTotal: number = 0;
  exitValue: string = '0 €';

  sortieBonChartData: ChartDataPoint[] = [{ data: [] }];
sortieBonChartLabels: string[] = [];



  // Options pour ApexCharts
  plotOptionsHorizontal = { bar: { horizontal: true, borderRadius: 5 } };
  plotOptionsVertical = { bar: { borderRadius: 5, columnWidth: '30%' } };

  sortieChartLabels: string[] = [];
  sortieChartData: ChartDataPoint[] = [{ data: [] }];


  constructor(private stockService: StockService) {}

  ngOnInit(): void {
    this.loadEntryData();
    this.loadExitData();
  }
private prepareSortieBonsCharts(kpis: KpiResponse): void {
  const evolution = kpis.evolution_sorties_bons ?? [];
  const padded = evolution.length < 3
    ? this.padMissingSortieBonsMonths(evolution, 3 - evolution.length)
    : evolution;

  this.sortieBonChartLabels = padded.map(e => e.mois);
  this.sortieBonChartData[0].data = padded.map(e => e.nb_bons);

  console.log('sortieBonChartLabels:', this.sortieBonChartLabels);
  console.log('sortieBonChartData:', this.sortieBonChartData);
}

private padMissingSortieBonsMonths(data: any[], missing: number): any[] {
  const padded = [...data];
  for (let i = missing; i > 0; i--) {
    padded.unshift({ mois: `Mois-${i}`, nb_bons: 0 }); // ⬅️ padding correct pour nb bons
  }
  return padded;
}

  private loadEntryData(): void {
    this.stockService.getDashboardData().subscribe({
      next: (dashboard: DashboardData) => {
        this.initializeEntryCards(dashboard);
        this.prepareEntryCharts(dashboard);
      },
      error: (err) => console.error('Erreur lors du chargement des données des entrées :', err)
    });
  }

  private initializeEntryCards(dashboard: DashboardData): void {
  this.entryTotal = dashboard.total_bons_global ?? 0;
  this.entryValue = this.formatCurrency(dashboard.total_valeur_global);
}

private initializeExitCards(kpis: KpiResponse): void {
  this.exitTotal = kpis.nb_bons_period ?? 0;
  this.exitValue = this.formatCurrency(kpis.total_all);
}
private prepareSortieCharts(kpis: KpiResponse): void {
  const evolution = kpis.evolution_sorties ?? [];
  const evolutionPadded = evolution.length < 3
    ? this.padMissingSortieMonths(evolution, 3 - evolution.length)
    : evolution;

  this.sortieChartLabels = evolutionPadded.map(e => e.mois);
  this.sortieChartData[0].data = evolutionPadded.map(e => e.total_valeur_sortie);
}

private padMissingSortieMonths(data: any[], missing: number): any[] {
  const padded = [...data];
  for (let i = missing; i > 0; i--) {
    padded.unshift({ mois: `Mois-${i}`, total_valeur_sortie: 0 });
  }
  return padded;
}



  private prepareEntryCharts(dashboard: DashboardData): void {
    let evolution = dashboard.evolution ?? [];
    if (evolution.length < 3) {
      evolution = this.padMissingMonths(evolution, 3 - evolution.length);
    }
    this.chartLabels = evolution.map(e => e.mois);
    this.barChartData[0].data = evolution.map(e => e.nb_bons);
    this.lineChartData[0].data = evolution.map(e => e.total_valeur);
  }

  private padMissingMonths(data: any[], missingCount: number): any[] {
    const paddedData = [...data];
    for (let i = missingCount; i > 0; i--) {
      paddedData.unshift({ mois: `Mois-${i}`, nb_bons: 0, total_valeur: 0 });
    }
    return paddedData;
  }

private loadExitData(): void {
  this.stockService.getKpis(30).subscribe({
    next: (kpis: KpiResponse) => {
      this.initializeExitCards(kpis);
      this.loadStatistics(kpis);
      this.prepareSortieCharts(kpis);
      this.prepareSortieBonsCharts(kpis);    // ⬅️ NÉCESSAIRE pour nb bons sorties
 // ⬅️ Ajoute cet appel
    },
    error: (err) => console.error('Erreur lors du chargement des données des sorties :', err)
  });
}
get topProductsLabels(): string[] {
  return (this.topProducts ?? []).map(p => p.product__name ?? 'Inconnu');
}

get topProductsValues(): number[] {
  return (this.topProducts ?? []).map(p => p.total_value ?? 0);
}


  
  private loadStatistics(kpis: KpiResponse): void {
    this.topClients = kpis.top_clients ?? [];
    this.topProducts = kpis.top_products ?? [];
    this.slowProducts = kpis.slow_products ?? [];
  }

  // Getters sécurisés pour ApexCharts
  get topProductsSafeData(): (number | null)[] {
    return (this.topProducts ?? []).map(p => typeof p?.total_qty === 'number' ? p.total_qty : 0);
  }

  get topProductsSafeLabels(): string[] {
    return (this.topProducts ?? []).map(p => p?.product__name ?? 'Inconnu');
  }

  get slowProductsSafeData(): (number | null)[] {
    return (this.slowProducts ?? []).map(p => typeof p?.total_qty === 'number' ? p.total_qty : 0);
  }

  get slowProductsSafeLabels(): string[] {
    return (this.slowProducts ?? []).map(p => p?.product__name ?? 'Inconnu');
  }

  formatCurrency(value: number | undefined): string {
    return `${(value ?? 0).toFixed(2)} €`;
  }

  formatValue = (val: number): string => val.toLocaleString('fr-FR') + ' €';
}
