import { Injectable } from '@angular/core';
import { HttpEvent, HttpInterceptor, HttpHandler, HttpRequest } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { debounceTime, switchMap, finalize } from 'rxjs/operators';

@Injectable()
export class DebounceInterceptor implements HttpInterceptor {
  protected requestSubject = new Subject<{ req: HttpRequest<any>, next: HttpHandler }>();
  protected ongoingRequests = new Map<string, Observable<HttpEvent<any>>>();

  constructor() {
    this.requestSubject.pipe(
     // debounceTime(300), // Adjust the debounce time as needed
      switchMap(({ req, next }) => {
        const cacheKey = req.urlWithParams;
        if (this.ongoingRequests.has(cacheKey)) {
          return this.ongoingRequests.get(cacheKey);
        }
         // Create a placeholder observable to immediately mark the request as ongoing
         const placeholder$ = new Observable<HttpEvent<any>>(observer => {
            observer.complete();
          }).pipe(
            finalize(() => this.ongoingRequests.delete(cacheKey))
          );
          this.ongoingRequests.set(cacheKey, placeholder$);
        const request$ = next.handle(req).pipe(
          finalize(() => this.ongoingRequests.delete(cacheKey))
        );
       
        return request$;
      })
    ).subscribe();
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const cacheKey = req.urlWithParams;
    const debounceCheckHeader = req.headers.get('duplicate-call');

    if (debounceCheckHeader && debounceCheckHeader === 'true') {
      if (this.ongoingRequests.has(cacheKey)) {
        return this.ongoingRequests.get(cacheKey);
      }
      this.requestSubject.next({ req, next });
      return new Observable<HttpEvent<any>>(observer => {
        const subscription = this.requestSubject.pipe(
          switchMap(({ req, next }) => next.handle(req))
        ).subscribe(observer);
        return () => subscription.unsubscribe();
      });
    } else {
      // If the header is not present, pass the request through without debounce logic
      return next.handle(req);
    }
  }
}
