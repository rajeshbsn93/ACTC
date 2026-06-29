import { inject } from "@angular/core"
import { ActivatedRouteSnapshot, Router, RouterState, RouterStateSnapshot, RoutesRecognized, UrlTree } from "@angular/router"
import { Observable } from "rxjs"
import { AuthenticationService } from "../services/authentication.service"
import { AlertService } from "../services/alert.service"

export const annonymousGuard = function(routeSnap:ActivatedRouteSnapshot,state:RouterStateSnapshot) {
    const auth = inject(AuthenticationService);
    return !auth.IsAuthenicated() ? true : false;
}


export const userRouteGuard = (next:ActivatedRouteSnapshot,state:RouterStateSnapshot):Observable<boolean | UrlTree> | boolean => {    
    const auth = inject(AuthenticationService);
    const router = inject(Router);
    const alert = inject(AlertService)
        if( auth.IsAuthenicated() ){
            return true;
        }
        else{
            alert.ShowWarning('Unauthorized',0,'Unauthorized access. Please login with your correct credentials',true);
            router.navigate(['login'])
            return false
        }
}
