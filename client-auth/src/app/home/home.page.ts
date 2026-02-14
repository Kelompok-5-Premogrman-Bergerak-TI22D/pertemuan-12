import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CommonModule } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    CommonModule
  ],
})
export class HomePage implements OnInit {
  
  username = '';

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  async ngOnInit() {
    // Ambil username dari storage
    this.username = await this.auth.getUsername() || 'User';
  }

  async logout() {
    await this.auth.logout();
    this.router.navigate(['/login']);
  }
}