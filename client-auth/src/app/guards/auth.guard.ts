import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  async canActivate(): Promise<boolean> {
    const isLogged = await this.authService.isLoggedIn();
    
    if (isLogged) {
      console.log('✅ Guard: User sudah login, boleh akses halaman');
      return true; // Boleh masuk
    } else {
      console.log('❌ Guard: User belum login, redirect ke /login');
      this.router.navigate(['/login']); // Tendang ke login
      return false;
    }
  }
}