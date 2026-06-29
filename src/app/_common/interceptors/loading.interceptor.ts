import { Injectable, inject } from '@angular/core';
import { HttpRequest ,HttpHandler ,HttpEvent , HttpInterceptor } from '@angular/common/http';
import { Observable, finalize } from 'rxjs';

import { ActcStateService } from '../core-services/actc-state.service';
@Injectable({
  providedIn:'root'
})
export class LoadingInterceptor implements HttpInterceptor {

  readonly _actcStateService = inject(ActcStateService);

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    this._actcStateService.setLoaderFlag(true);
    // this._actcStateService.setLoaderFlag = true;
    return next.handle(request).pipe(
      finalize( () =>{
        this._actcStateService.setLoaderFlag(false);
        // this._actcStateService.setLoaderFlag = false;
      } )
    );
  }
}
