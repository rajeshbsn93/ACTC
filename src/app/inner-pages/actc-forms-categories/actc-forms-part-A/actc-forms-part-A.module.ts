import { NgModule } from "@angular/core";
import { SharedModule } from "src/app/_common/shared.module";
import { ActcFormsPartAComponent } from "./actc-forms-part-A.component";
import { NgSelectModule } from '@ng-select/ng-select';
import { PartA01Component } from './part-a01/part-a01.component';

@NgModule({
    imports:[
        SharedModule,
        NgSelectModule
    ],
    declarations:[
        ActcFormsPartAComponent,
        PartA01Component,
    ],
    exports:[
        ActcFormsPartAComponent,
    ],
    

})
export class ActcFormsPartAModule{

}