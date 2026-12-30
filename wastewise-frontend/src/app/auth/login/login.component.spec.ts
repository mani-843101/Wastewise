import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), provideHttpClient(), provideAnimationsAsync()]
    }).compileComponents();
  });

  it('should create login component with invalid empty form', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
    expect(component.form.invalid).toBe(true);
  });

  it('should validate email format and required password', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    const component = fixture.componentInstance;
    component.form.setValue({ email: 'not-an-email', password: '' });
    expect(component.form.controls.email.valid).toBe(false);
    expect(component.form.controls.password.valid).toBe(false);

    component.form.setValue({ email: 'admin@wastewise.gov', password: 'Admin@123' });
    expect(component.form.valid).toBe(true);
  });
});
