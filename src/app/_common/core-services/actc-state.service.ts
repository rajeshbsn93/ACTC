import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ActcStateService {

  private loaderSub = new BehaviorSubject<boolean>(false);


  /**
   *  ## Used for toggling loader during api call
   *  use @getLoaderFlag for getting loader status
   * & @setLoaderFlag for setting loader status
   */
  readonly loader$ = this.loaderSub.asObservable();
  setLoaderFlag(flag:boolean){ this.loaderSub.next(flag) };
  
}
