import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const snackBar = inject(MatSnackBar);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (!req.url.startsWith(environment.apiUrl)) {
        return throwError(() => err);
      }
      if (err.status === 401 && !req.url.includes('/auth/login')) {
        auth.logout();
        snackBar.open('Session expired. Please sign in again.', 'Close', { duration: 4000 });
      } else {
        const message = err.error?.message || 'Something went wrong. Please try again.';
        snackBar.open(message, 'Close', { duration: 4500 });
      }
      return throwError(() => err);
    })
  );
};
