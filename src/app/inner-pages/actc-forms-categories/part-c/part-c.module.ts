import { NgModule } from "@angular/core";
import { SharedModule } from "src/app/_common/shared.module";
import { PartCComponent } from "./part-c.component";
import { PartCSummaryComponent } from './part-c-summary/part-c-summary.component';

import { NgSelectModule } from "@ng-select/ng-select";
import { PartC01Component } from "./part-c01/part-c01.component";
import { PartC02Component } from "./part-c02/part-c02.component";
import { PartC03Component } from "./part-c03/part-c03.component";
import { PartC04Component } from "./part-c04/part-c04.component";

@NgModule({
    imports:[
        SharedModule,
        NgSelectModule
    ],
    declarations:[
        PartCComponent,
        PartCSummaryComponent,
        PartC01Component,
        PartC02Component,
        PartC03Component,
        PartC04Component
    ],
    exports:[
        PartCComponent
    ],
    

})
export class PartCModule{

}