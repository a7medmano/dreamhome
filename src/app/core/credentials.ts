import { HttpInterceptorFn } from '@angular/common/http';

/**
 * The API issues the visitor identity as a cookie and every write cap keys on it, so each request
 * has to carry it. The API is on another origin, so without this the browser stores nothing and the
 * limit falls back to the caller's address.
 */
export const credentialsInterceptor: HttpInterceptorFn = (req, next) =>
  next(req.clone({ withCredentials: true }));
