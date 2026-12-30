import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, Role, UserSummary } from '../../shared/models/user.model';

const TOKEN_KEY = 'ww_access_token';
const USER_KEY = 'ww_current_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = `${environment.apiUrl}/auth`;
  private readonly _currentUser = signal<UserSummary | null>(this.loadStoredUser());

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => !!this._currentUser() && !!this.getToken());
  readonly userRole = computed(() => this._currentUser()?.role ?? null);

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string) {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, { email, password }).pipe(
      tap((res) => this.persistSession(res))
    );
  }

  registerCitizen(payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
    wardArea?: string;
  }) {
    return this.http.post<AuthResponse>(`${this.baseUrl}/register`, payload).pipe(
      tap((res) => this.persistSession(res))
    );
  }

  forgotPassword(email: string) {
    return this.http.post<{ message: string }>(`${this.baseUrl}/forgot-password`, { email });
  }

  resetPassword(token: string, newPassword: string) {
    return this.http.post<{ message: string }>(`${this.baseUrl}/reset-password`, { token, newPassword });
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._currentUser.set(null);
    this.router.navigate(['/auth/portal']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  redirectByRole(role?: Role | null) {
    switch (role ?? this.userRole()) {
      case 'ADMIN':
        this.router.navigate(['/admin/dashboard']);
        break;
      case 'WORKER':
        this.router.navigate(['/worker/dashboard']);
        break;
      case 'CITIZEN':
      default:
        this.router.navigate(['/citizen/dashboard']);
        break;
    }
  }

  private persistSession(res: AuthResponse) {
    localStorage.setItem(TOKEN_KEY, res.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    this._currentUser.set(res.user);
  }

  private loadStoredUser(): UserSummary | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserSummary;
    } catch {
      return null;
    }
  }
}
