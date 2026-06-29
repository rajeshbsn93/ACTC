import { NgModule } from "@angular/core";
import { SharedModule } from "src/app/_common/shared.module";
import { ActcFormsPartBComponent } from "./actc-forms-part-B.component";
import { NgSelectModule } from '@ng-select/ng-select';
import { PartB01Component } from './part-b01/part-b01.component';
import { PartB02Component } from './part-b02/part-b02.component';
import { PartB03Component } from './part-b03/part-b03.component';
import { PartB04Component } from './part-b04/part-b04.component';
import { PartB05Component } from './part-b05/part-b05.component';
import { PartB06Component } from './part-b06/part-b06.component';
import { PartBSummaryComponent } from './part-b-summary/part-b-summary.component';
import { MultiplicationPipe } from "src/app/_common/pipes/multiplication.pipe";
@NgModule({
    imports:[
        SharedModule,
        NgSelectModule,
        MultiplicationPipe
    ],
    declarations:[
        ActcFormsPartBComponent,
        PartB01Component,
        PartB02Component,
        PartB03Component,
        PartB04Component,
        PartB05Component,
        PartB06Component,
        PartBSummaryComponent,
    ],
    exports:[
        ActcFormsPartBComponent,
    ]
})

export class ActcFormsPartBModule{

}