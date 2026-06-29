import { Component, OnChanges, SimpleChanges, inject } from '@angular/core';
import { ActcStateService } from './_common/core-services/actc-state.service';
import { Observable, delay, startWith } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent {
  title = 'actc';

  private _actcState = inject(ActcStateService);
  private _router = inject(Router)
  // loader$!:Observable<boolean>

  loaderStatus$ = this._actcState.loader$.pipe(
    startWith(null),
    delay(0)
  );

  tabid: any;

  ngOnInit() {

    window.addEventListener('beforeunload', function (event) {
      sessionStorage.removeItem('__lock');
    });

    if (sessionStorage.getItem('__lock')) {
      sessionStorage.clear();
      console.warn('Found a lock in session storage. The storage was cleared.');
    }
    sessionStorage.setItem('__lock', '1');


    // console.log = function(){}  //loggedin_user
  }




}
