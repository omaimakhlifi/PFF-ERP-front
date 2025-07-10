import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, filter, switchMap, take, tap } from 'rxjs/operators';

export interface User {
  id: number;
  email: string;
  username: string;
  phone_number: string;
  birth_date: Date;
  role: string;
  status: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiBaseUrl = 'http://localhost:8000/api/auth';
  private readonly tokenBaseUrl = 'http://localhost:8000/api/auth/token/refresh/';
  private readonly baseUrl="http://localhost:8000/api"

  private accessToken$ = new BehaviorSubject<string | null>(null);
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private tokenRefreshTimer: any = null;

  constructor(private http: HttpClient) {}

  // ================== PUBLIC OBSERVABLES ==================
  get currentUser$(): Observable<User | null> {
    return this.currentUserSubject.asObservable();
  }

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  getAccessToken(): string | null {
    return sessionStorage.getItem('access_token');
  }

  // ================== LOGIN ==================
 login(email: string, password: string): Observable<User> {
  return this.http.post<{ access: string; role: string }>(
    `${this.apiBaseUrl}/login/`,
    { email, password },
    { withCredentials: true }  // 👈 nécessaire pour envoyer/recevoir les cookies
  ).pipe(
    tap((res) => {
      this.setAccessToken(res.access);
      this.startTokenRefreshTimer(); // ⏰ si tu gères le refresh automatiquement
    }),
    switchMap(() => this.getCurrentUser()), // 👤 requête GET /me/ par exemple
    tap((user) => this.setCurrentUser(user)),
    catchError((err) => {
      // 🔐 Gestion des erreurs (par ex. compte désactivé)
      if (err.status === 403 && err.error?.detail === "Votre compte est désactivé.") {
        console.warn("Compte désactivé.");
      }
      this.clearAuthState();
      return throwError(() => err);
    })
  );
}


  logout(): Observable<void> {
    return this.http.post<void>(`${this.apiBaseUrl}/logout/`, {}, { withCredentials: true }).pipe(
      tap(() => this.clearAuthState())
    );
  }

  refreshAccessToken(): Observable<string> {
  return this.http.post<{ access: string }>(
    this.tokenBaseUrl,
    {},
    { withCredentials: true }
  ).pipe(
    tap((res) => {
      this.setAccessToken(res.access);
      this.startTokenRefreshTimer(); // <== IMPORTANT après refresh
    }),
    switchMap((res) => of(res.access)),
    catchError((err) => {
      this.clearAuthState();
      return throwError(() => err);
    })
  );
}


  
  getCurrentUser(): Observable<User> {
    return this.waitForToken().pipe(
      switchMap(() => this.http.get<User>(`${this.apiBaseUrl}/current-user/`, { withCredentials: true }))
    );
  }

  getUsers(role?: string): Observable<User[]> {
    let params = new HttpParams();
    if (role) {
      params = params.set('role', role);
    }
    return this.http.get<User[]>(`${this.baseUrl}/users/`, { params, withCredentials: true });
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiBaseUrl}/register/`, userData, { withCredentials: true });
  }

  // ================== TOKEN ET UTILISATEUR ==================
  private setAccessToken(token: string): void {
    sessionStorage.setItem('access_token', token);
    this.accessToken$.next(token);
  }

  private setCurrentUser(user: User): void {
    this.currentUserSubject.next(user);
  }

  private clearCurrentUser(): void {
    this.currentUserSubject.next(null);
  }

  private clearAuthState(): void {
    sessionStorage.removeItem('access_token');
    this.accessToken$.next(null);
    this.clearCurrentUser();
    this.stopTokenRefreshTimer();
  }

  private waitForToken(): Observable<string> {
    const token = this.getAccessToken();
    if (token) this.accessToken$.next(token);

    return this.accessToken$.pipe(
      filter((t): t is string => t !== null),
      take(1)
    );
  }

  initializeAuth(): void {
    const token = this.getAccessToken();
    if (token) {
      this.accessToken$.next(token);
      this.startTokenRefreshTimer();
      this.getCurrentUser().subscribe({
        next: (user) => this.setCurrentUser(user),
        error: () => this.clearAuthState()
      });
    }
  }

 private startTokenRefreshTimer(): void {
  this.stopTokenRefreshTimer();

  const token = this.getAccessToken();
  if (!token) return;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const exp = payload.exp * 1000; // convert to ms
    const now = Date.now();
    const refreshBefore = 60 * 1000; // refresh 1 minute before expiration
    const timeout = Math.max(0, exp - now - refreshBefore);

    this.tokenRefreshTimer = setTimeout(() => {
      this.refreshAccessToken().subscribe();
    }, timeout);
  } catch (e) {
    console.error('Impossible de lire le token JWT', e);
    this.clearAuthState();
  }
}

  private stopTokenRefreshTimer(): void {
    if (this.tokenRefreshTimer) {
      clearTimeout(this.tokenRefreshTimer);
      this.tokenRefreshTimer = null;
    }
  }
  toggleStatus(user: User): Observable<User> {
    return this.http.patch<User>(
      `${this.baseUrl}/admin/users/${user.id}/toggle-status/`,
      {}, // aucune donnée nécessaire dans le body
      { withCredentials: true }
    );
  }

  createUser(userData: any): Observable<any> {
    return this.http.post<any>(`http://localhost:8000/api/users/`, userData, { withCredentials: true });
  }
  getUsersFiltered(
  entrepriseId?: number | '', 
  role?: string, 
  status?: string, 
  search?: string
): Observable<User[]> {
  let params = new HttpParams();

  if (entrepriseId) params = params.set('entreprise_id', entrepriseId.toString());
  if (role) params = params.set('role', role);
  if (status) params = params.set('status', status);
  if (search) params = params.set('search', search);

  return this.http.get<User[]>('http://localhost:8000/api/users/', { params, withCredentials: true });
}






}
