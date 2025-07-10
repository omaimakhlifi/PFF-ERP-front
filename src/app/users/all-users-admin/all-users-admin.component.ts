import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import Swal from 'sweetalert2';
import { UserCreateComponent } from '../user-create/user-create.component';
import { Entreprise } from 'src/app/stock/models';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { StockService } from 'src/app/stock/stock.service';

interface User {
  id: number;
  email: string;
  username: string;
  phone_number: string;
  birth_date: Date;
  role: string;
  status: string;
}

@Component({
  selector: 'app-all-users-admin',
  standalone: true,
  imports: [SharedModule, UserCreateComponent],
  templateUrl: './all-users-admin.component.html',
  styleUrls: ['./all-users-admin.component.scss']
})
export class AllUsersAdminComponent implements OnInit {

  @ViewChild(UserCreateComponent) userCreateComponent!: UserCreateComponent;

  users: User[] = [];
  isSuperAdmin: boolean = false;
  selectedEntreprise: number | '' = '';
  entreprises: Entreprise[] = [];
  isLoading = true;
  errorMessage = '';
  showAddUserModal = false;
  roles: string[] = ['SUPER_ADMIN', 'ADMIN', 'Stock_MANAGER'];
  selectedRole: string = '';
  selectedStatus: string = '';
  searchTerm: string = '';

  constructor(private authService: AuthService, private router: Router, private stock :StockService) {}

  ngOnInit(): void {
    this.checkIfSuperAdmin(); // détermine le rôle courant
  }

  /**
   * Vérifie si l'utilisateur courant est super admin et charge les entreprises si oui
   */
  checkIfSuperAdmin() {
    this.authService.getCurrentUser().subscribe({
      next: (currentUser) => {
        this.isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';
        if (this.isSuperAdmin) {
          this.loadEntreprises();
        }
        // Charger les users après avoir déterminé le rôle
        this.loadUsersWithFilters();
      },
      error: (error) => {
        console.error('Erreur récupération utilisateur courant:', error);
        this.isSuperAdmin = false;
        this.loadUsersWithFilters();
      }
    });
  }

  /**
   * Charge la liste des entreprises côté super admin
   */
  loadEntreprises() {
    this.stock.getAllEntreprises().subscribe({
      next: (data) => {
        this.entreprises = data;
      },
      error: (err) => {
        console.error('Erreur chargement entreprises:', err);
      }
    });
  }

  /**
   * Charge la liste des utilisateurs avec les filtres sélectionnés
   */
  loadUsersWithFilters(): void {
    this.isLoading = true;
    this.authService.getUsersFiltered(this.selectedEntreprise, this.selectedRole, this.selectedStatus, this.searchTerm).subscribe({
      next: (data) => {
        this.users = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement avec filtres:', err);
        this.errorMessage = 'Erreur de chargement avec filtres.';
        this.isLoading = false;
      }
    });
  }

  onAddUser(): void {
    this.router.navigate(['/admin/users/add']);
  }

  toggleUserStatus(user: User): void {
    this.authService.toggleStatus(user).subscribe({
      next: (updatedUser) => {
        user.status = updatedUser.status;
      },
      error: (err) => {
        console.error("Erreur lors du changement de statut :", err);
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: "Impossible de changer le statut de l'utilisateur.",
        });
      }
    });
  }

  openAddUserModal() {
    this.showAddUserModal = true;
  }

  closeAddUserModal() {
    this.showAddUserModal = false;
  }

  onUserAdded(newUser: User): void {
    this.users = [...this.users, newUser]; // Mise à jour immuable
    this.closeAddUserModal();
    Swal.fire({
      icon: 'success',
      title: 'Succès',
      text: 'Utilisateur créé avec succès!',
      timer: 2000,
      showConfirmButton: false
    });
    if (this.userCreateComponent) {
      this.userCreateComponent.onCancel();
    }
  }
}
