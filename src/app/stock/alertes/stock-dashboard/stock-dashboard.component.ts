import { Component, OnInit } from '@angular/core';
import { StockAlertService } from '../stock-alert.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stock-dashboard',
  standalone:true,
  imports: [CommonModule],
  templateUrl: './stock-dashboard.component.html',
  styleUrl: './stock-dashboard.component.scss'
})
export class StockDashboardComponent implements OnInit {
  alerts: any[] = [];
  showToast = false;
  lastAlert: any = null;

  constructor(private stockAlertService: StockAlertService) {}

  ngOnInit(): void {
  this.stockAlertService.connect();

  this.stockAlertService.getAlerts().subscribe((alert) => {
    this.lastAlert = alert;
    this.alerts.unshift(alert);  // pour la liste si affichée dans le même composant
    this.showToast = true;

    // ✅ Toast affiché pendant 8 secondes, ajustable
    setTimeout(() => (this.showToast = false), 30000);
  });
}


}
