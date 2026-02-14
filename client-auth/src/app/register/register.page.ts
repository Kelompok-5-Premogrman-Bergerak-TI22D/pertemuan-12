import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonInput,
  IonButton
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonItem,
    IonInput,
    IonButton,
    CommonModule,
    FormsModule
  ],
})
export class RegisterPage {
  
  username = '';
  password = '';
  confirmPassword = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  async register() {
    // Validasi input
    if (!this.username || !this.password || !this.confirmPassword) {
      const toast = await this.toastCtrl.create({
        message: 'Semua field harus diisi!',
        duration: 2000,
        color: 'warning'
      });
      toast.present();
      return;
    }

    if (this.password !== this.confirmPassword) {
      const toast = await this.toastCtrl.create({
        message: 'Password dan konfirmasi password tidak sama!',
        duration: 2000,
        color: 'danger'
      });
      toast.present();
      return;
    }

    if (this.password.length < 3) {
      const toast = await this.toastCtrl.create({
        message: 'Password minimal 3 karakter!',
        duration: 2000,
        color: 'warning'
      });
      toast.present();
      return;
    }

    // Kirim request register
    this.auth.register({ 
      username: this.username, 
      password: this.password 
    }).subscribe({
      next: async (response) => {
        console.log('✅ Response register:', response);

        const toast = await this.toastCtrl.create({
          message: 'Registrasi Berhasil! Silakan login.',
          duration: 2000,
          color: 'success'
        });
        toast.present();

        // Redirect ke login
        this.router.navigate(['/login']);
      },
      error: async (error) => {
        console.error('❌ Error register:', error);
        
        const toast = await this.toastCtrl.create({
          message: error.error.error || 'Registrasi gagal!',
          duration: 2000,
          color: 'danger'
        });
        toast.present();
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}