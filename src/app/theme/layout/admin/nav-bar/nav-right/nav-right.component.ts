// angular import
import { Component, OnInit } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';

// bootstrap import
import { NgbDropdownConfig } from '@ng-bootstrap/ng-bootstrap';

// project import
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { ChatUserListComponent } from './chat-user-list/chat-user-list.component';
import { ChatMsgComponent } from './chat-msg/chat-msg.component';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { StockAlertService } from 'src/app/stock/alertes/stock-alert.service';

@Component({
  selector: 'app-nav-right',
  imports: [SharedModule, ChatUserListComponent, ChatMsgComponent],
  templateUrl: './nav-right.component.html',
  styleUrls: ['./nav-right.component.scss'],
  providers: [NgbDropdownConfig],
  animations: [
    trigger('slideInOutLeft', [
      transition(':enter', [style({ transform: 'translateX(100%)' }), animate('300ms ease-in', style({ transform: 'translateX(0%)' }))]),
      transition(':leave', [animate('300ms ease-in', style({ transform: 'translateX(100%)' }))])
    ]),
    trigger('slideInOutRight', [
      transition(':enter', [style({ transform: 'translateX(-100%)' }), animate('300ms ease-in', style({ transform: 'translateX(0%)' }))]),
      transition(':leave', [animate('300ms ease-in', style({ transform: 'translateX(-100%)' }))])
    ])
  ]
})
export class NavRightComponent implements OnInit {
  // public props
  visibleUserList: boolean;
  chatMessage: boolean;
  friendId!: number;

   alerts: any[] = [];

  // constructor
  constructor(private authService: AuthService,private router: Router,private stockAlertService: StockAlertService) {
    this.visibleUserList = false;
    this.chatMessage = false;
    
  }
  ngOnInit(): void {
    this.stockAlertService.connect();

    this.stockAlertService.getAlerts().subscribe((alert) => {
      this.alerts.unshift(alert); // Ajoute la nouvelle alerte en haut
    });
  }

  markAllAsRead() {
    this.alerts = []; // Ou marquer comme lues selon ton backend plus tard
  }
   clearAll() {
    this.stockAlertService.clearAll();
    this.alerts = [];
  }

  // public method
  // eslint-disable-next-line
  onChatToggle(friendID: any) {
    this.friendId = friendID;
    this.chatMessage = !this.chatMessage;
  }
  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/auth/signin']);
      },
      error: () => {
        Swal.fire('Erreur', 'Erreur lors de la déconnexion', 'error');
      }
    });
  }
}
