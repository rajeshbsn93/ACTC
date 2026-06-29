import { Component, NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { Fe01Component } from "./fe01/fe01.component";
import { Fe02Component } from "./fe02/fe02.component";
import { Fe03Component } from "./fe03/fe03.component";
import { AsyncPipe, NgFor, NgIf, UpperCasePipe } from "@angular/common";
import { ReactiveFormsModule } from "@angular/forms";
import { NgSelectModule } from "@ng-select/ng-select";
import { MultiplicationPipe } from "src/app/_common/pipes/multiplication.pipe";



@Component({
    template: `<router-outlet></router-outlet>`,
})

export class NsfForeignExposureComponent { }

const feNsfRoutes: Routes = [
    {
        path: '', component: NsfForeignExposureComponent, children: [
            { path: '', redirectTo: 'section-1', pathMatch: 'full' },
            { path: 'section-1', component: Fe01Component },
            { path: 'section-2', component: Fe02Component },
            { path: 'section-3', component: Fe03Component },
        ]
    }
]

@NgModule({
    declarations: [
        NsfForeignExposureComponent,
        Fe01Component,
        Fe02Component,
        Fe03Component
    ],
    imports: [
        RouterModule.forChild(feNsfRoutes),
        UpperCasePipe,
        AsyncPipe,
        NgIf,
        NgFor,
        ReactiveFormsModule,
        NgSelectModule,
        MultiplicationPipe
    ]
})

export class NsfForeignExposureModule { }