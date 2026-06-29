import { Component, NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ProposalNameComponent } from "./proposal-name/proposal-name.component";
import { ExaminationPartAComponent } from "./examination-part-a/examination-part-a.component";
import { ExaminationPartBComponent } from "./examination-part-b/examination-part-b.component";
import { ExaminationPartCComponent } from "./examination-part-c/examination-part-c.component";
import { ExaminationPartDComponent } from "./examination-part-d/examination-part-d.component";
import { FinancialSummaryComponent } from "./financial-summary/financial-summary.component";
import { UpperCasePipe, AsyncPipe, NgIf, NgFor, DatePipe, JsonPipe } from "@angular/common";
import { ReactiveFormsModule } from "@angular/forms";
import { NgSelectModule } from "@ng-select/ng-select";
import { MultiplicationPipe } from "src/app/_common/pipes/multiplication.pipe";

@Component({
    template: `<router-outlet></router-outlet>`
})

export class DoSdoForeignExposureComponent { }

const feDoSdoRoutes: Routes = [{
    path: '', component: DoSdoForeignExposureComponent, children: [
        { path: '', redirectTo: 'porposal-name', pathMatch: 'full' },
        { path: 'porposal-name', component: ProposalNameComponent },
        { path: 'examination-part-A', component: ExaminationPartAComponent },
        { path: 'examination-part-B', component: ExaminationPartBComponent },
        { path: 'examination-part-C', component: ExaminationPartCComponent },
        { path: 'examination-part-D', component: ExaminationPartDComponent },
        { path: 'final-summary', component: FinancialSummaryComponent },
    ]
}]

@NgModule({
    declarations: [
        DoSdoForeignExposureComponent,
        ProposalNameComponent,
        ExaminationPartAComponent,
        ExaminationPartBComponent,
        ExaminationPartCComponent,
        ExaminationPartDComponent,
        FinancialSummaryComponent
    ],
    imports: [
        RouterModule.forChild(feDoSdoRoutes),
        UpperCasePipe,
        AsyncPipe,
        NgIf,
        NgFor,
        ReactiveFormsModule,
        NgSelectModule,
        MultiplicationPipe,
        AsyncPipe,
        DatePipe,
        JsonPipe
    ]
})

export class DoSdoForeignExposureModule { }