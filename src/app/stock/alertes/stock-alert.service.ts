import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StockAlertService {

  private socket: WebSocket | null = null;
  private alertSubject = new Subject<any>();
  private allAlerts: any[] = [];

  constructor() { }

  connect(): void {
    if (this.socket) return;

    const token = sessionStorage.getItem('access_token');  // ou localStorage selon ton choix

    if (!token || token === "null" || token === "undefined" || token.trim() === "") {
      console.error('❌ Aucun token JWT valide trouvé pour le WebSocket, annulation de la connexion.');
      return;  // 🔥 Évite d’ouvrir une connexion inutile
    }

    this.socket = new WebSocket(`ws://127.0.0.1:8000/ws/stock/?token=${token}`);

    this.socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.alertSubject.next(data);  // 🔔 diffuse immédiatement
      this.allAlerts.unshift(data);  // 📥 stocke pour historique
    };

    this.socket.onopen = () => console.log('✅ WebSocket connecté');

    this.socket.onerror = (err) => console.error('❌ Erreur WebSocket', err);

    this.socket.onclose = () => {
      console.warn('⚠️ WebSocket fermé, tentative de reconnexion...');
      this.socket = null;
      setTimeout(() => this.connect(), 30000);  // 🔁 Reconnexion après 30 sec
    };
  }

  getAlerts(): Observable<any> {
    return this.alertSubject.asObservable();
  }

  clearAll(): void {
    this.allAlerts = [];
  }
}
