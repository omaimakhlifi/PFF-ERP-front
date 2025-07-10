import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-sign-up',
  standalone: true,
  imports: [SharedModule, RouterModule],
  templateUrl: './sign-up.component.html',
  styleUrls: ['./sign-up.component.scss']
})
export default class SignUpComponent  implements OnInit  {
  signupForm!: FormGroup;
  today: string = new Date().toISOString().split('T')[0]; // pour la date max

  constructor(private fb: FormBuilder,private authService:AuthService) {}
  ngOnInit(): void {
     this.signupForm = this.fb.group({
      username: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: [
        '',
        [
          Validators.required,
          Validators.pattern('^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d]{8,}$'),
        ],
      ],
      phone_number: [
        '',
        [Validators.required, Validators.pattern(/^(\+?\d{8,15})$/)],
      ],
      birth_date: ['', [Validators.required]],
      newsletter: [false],
    });
  }
  onSubmit(): void {
    if (this.signupForm.valid) {
      const formData = this.signupForm.value;

      this.authService.register(formData).subscribe({
        next: (response) => {
          Swal.fire({
            icon: 'success',
            title: 'Compte créé',
            text: 'Veuillez vérifier votre email pour activer votre compte.',
          });
          this.signupForm.reset();
        },
        error: (error) => {
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: error.error?.message || 'Une erreur est survenue.',
          });
        },
      });
    } else {
      this.signupForm.markAllAsTouched();
    }
  }



}
