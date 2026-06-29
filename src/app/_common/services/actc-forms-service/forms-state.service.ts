import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";
import { IRouteDataFromManageACTC } from "../../interface/common.interface";

@Injectable({
    providedIn:"any"
})

export class FormsStateService{
    private actcRoute$:BehaviorSubject<any> = new BehaviorSubject("");
    readonly actcRoute = this.actcRoute$.asObservable();

    SetData(data:IRouteDataFromManageACTC){
        
        this.actcRoute$.next(data)
    }

}