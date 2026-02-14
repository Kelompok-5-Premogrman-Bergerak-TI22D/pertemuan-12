import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Preferences } from '@capacitor/preferences';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) { }

  // ========== REGISTER ==========
  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  // ========== LOGIN ==========
  login(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, data);
  }

  // ========== SIMPAN TOKEN KE CAPACITOR ==========
  async setToken(token: string) {
    await Preferences.set({ 
      key: 'auth_token', 
      value: token 
    });
    console.log('✅ Token berhasil disimpan!');
  }

  // ========== SIMPAN USERNAME ==========
  async setUsername(username: string) {
    await Preferences.set({ 
      key: 'username', 
      value: username 
    });
  }

  // ========== AMBIL TOKEN ==========
  async getToken(): Promise<string | null> {
    const { value } = await Preferences.get({ key: 'auth_token' });
    return value;
  }

  // ========== AMBIL USERNAME ==========
  async getUsername(): Promise<string | null> {
    const { value } = await Preferences.get({ key: 'username' });
    return value;
  }

  // ========== CEK APAKAH SUDAH LOGIN ==========
  async isLoggedIn(): Promise<boolean> {
    const token = await this.getToken();
    return token ? true : false;
  }

  // ========== LOGOUT ==========
  async logout() {
    await Preferences.remove({ key: 'auth_token' });
    await Preferences.remove({ key: 'username' });
    console.log('✅ Logout berhasil! Token dihapus.');
  }
}