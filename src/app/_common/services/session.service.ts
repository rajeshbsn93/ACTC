import { Injectable } from "@angular/core";

@Injectable({
    providedIn:'root'
})

export class SessionService{



    login(loginData: any): void {
        localStorage.setItem('loginData', JSON.stringify(loginData));
      }
    
      logOut(): void {
        localStorage.removeItem('loginData');
      }
    
      getLoggedinUserData(): any {
        return JSON.parse(localStorage.getItem('loginData')!)
      }

}