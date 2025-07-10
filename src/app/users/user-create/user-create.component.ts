import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, inject, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from 'src/app/services/auth.service';
import { Entreprise } from 'src/app/stock/models';
import { StockService } from 'src/app/stock/stock.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-user-create',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './user-create.component.html',
  styleUrl: './user-create.component.scss'
})
export class UserCreateComponent {

  @Output() userAdded = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  userForm!: FormGroup;
  showPassword = false;
  errorMessage='';
  isLoading = false;
  entreprises:Entreprise[]=[]
  isSuperAdmin = false;

 constructor(private fb: FormBuilder, private auth: AuthService, private http: HttpClient,private stockService:StockService) {
  
}

  get username() { return this.userForm.get('username'); }
  get email() { return this.userForm.get('email'); }
  get password() { return this.userForm.get('password'); }
  get role() { return this.userForm.get('role'); }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
  onSubmit() {
  if (this.userForm.invalid) {
    this.userForm.markAllAsTouched();
    return;
  }

  this.isLoading = true;
  const formData = this.userForm.value;

  // Construire le payload à envoyer à l'API
  const payload: any = {
    username: formData.username,
    email: formData.email,
    password: formData.password,
    role: formData.role,
  };

  if (this.isSuperAdmin) {
    payload.entreprise_id = formData.entreprise;  // super admin choisit l'entreprise
  }

  // Utiliser ton service pour envoyer le payload
  this.auth.createUser(payload).subscribe({
    next: (response) => {
      Swal.fire('Succès', 'Utilisateur créé avec succès !', 'success');
      this.isLoading = false;
      this.userAdded.emit(response);  // émettre la réponse complète si un parent en a besoin
      this.resetForm();
    },
    error: (error) => {
      console.error('Erreur création user:', error);
      this.isLoading = false;
      Swal.fire('Erreur', 'Échec de la création de l’utilisateur.', 'error');
    }
  });
}

  ngOnInit(): void {
  this.auth.getCurrentUser().subscribe({
    next: (user) => {
      this.isSuperAdmin = user.role === 'SUPER_ADMIN';

      // Construire le formulaire après avoir déterminé le rôle
      this.userForm = this.fb.group({
        username: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [
          Validators.required,
          Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/)
        ]],
        role: [null, Validators.required],
        entreprise: [null, this.isSuperAdmin ? Validators.required : []],
      });

      if (this.isSuperAdmin) {
        this.loadEntreprises();
      }
    },
    error: () => Swal.fire('Erreur', 'Impossible de charger les infos de l’utilisateur.', 'error')
  });
}


  onCancel() {
    this.cancel.emit();
  }
  loadEntreprises(): void {
    this.stockService.getAllEntreprises().subscribe({
      next: (data) => {
        this.entreprises = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de chargement :', err);
        this.errorMessage = 'Erreur de chargement.';
        this.isLoading = false;
      }
    });
  }


  resetForm() {
    this.userForm.reset();
    this.userForm.markAsPristine();
    this.userForm.markAsUntouched();
    this.isLoading = false;
    this.showPassword = false;
  }
}
