import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should store JWT and user on login', () => {
    service.login('citizen@example.com', 'Pass@123').subscribe((res) => {
      expect(res.accessToken).toBe('mock-jwt-token');
      expect(service.isAuthenticated()).toBe(true);
      expect(service.userRole()).toBe('CITIZEN');
    });

    const req = httpMock.expectOne('http://localhost:8080/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush({
      accessToken: 'mock-jwt-token',
      tokenType: 'Bearer',
      user: { id: 1, email: 'citizen@example.com', fullName: 'Test', role: 'CITIZEN', active: true }
    });
  });
});
