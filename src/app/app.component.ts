// Angular Import
import { Component, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';

// project import
import { SpinnerComponent } from './theme/shared/components/spinner/spinner.component';
import { AuthService } from './services/auth.service';
import { StockDashboardComponent } from './stock/alertes/stock-dashboard/stock-dashboard.component';

@Component({
  selector: 'app-root',
  imports: [RouterModule, SpinnerComponent,StockDashboardComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  private router = inject(Router);
  private authService=inject(AuthService)

  // life cycle event
  ngOnInit() {
    this.router.events.subscribe((evt) => {
      if (!(evt instanceof NavigationEnd)) {
        return;
      }
      window.scrollTo(0, 0);
    });
    this.authService.initializeAuth(); 
  }
}
