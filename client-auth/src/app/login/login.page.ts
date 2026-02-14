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
  selector: 'app-login',
  templateUrl: './login.page.html',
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
export class LoginPage {
  
  username = '';
  password = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  async login() {
    // Validasi input
    if (!this.username || !this.password) {
      const toast = await this.toastCtrl.create({
        message: 'Username dan password harus diisi!',
        duration: 2000,
        color: 'warning'
      });
      toast.present();
      return;
    }

    // Kirim request login
    this.auth.login({ 
      username: this.username, 
      password: this.password 
    }).subscribe({
      next: async (response) => {
        console.log('✅ Response login:', response);

        // Simpan token dan username
        await this.auth.setToken(response.token);
        await this.auth.setUsername(response.user.username);

        // Tampilkan toast sukses
        const toast = await this.toastCtrl.create({
          message: 'Login Berhasil! Selamat datang ' + response.user.username,
          duration: 2000,
          color: 'success'
        });
        toast.present();

        // Redirect ke home
        this.router.navigate(['/home']);
      },
      error: async (error) => {
        console.error('❌ Error login:', error);
        
        const toast = await this.toastCtrl.create({
          message: error.error.error || 'Login gagal!',
          duration: 2000,
          color: 'danger'
        });
        toast.present();
      }
    });
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }
}