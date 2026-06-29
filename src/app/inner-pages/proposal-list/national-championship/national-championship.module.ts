import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

import { MultiplicationPipe } from 'src/app/_common/pipes/multiplication.pipe';
import { NationalChampionshipComponent } from './national-championship.component';
import { Nc01Component } from './nc01/nc01.component';
import { NcService } from 'src/app/inner-pages/proposal-list/national-championship/national-championship.service';
import { ProposalListState } from 'src/app/inner-pages/proposal-list/proposal-list.state';
import { ncRouteResolver } from './national-championship.guard';
import { CalendarComponent } from 'src/app/_common/components/calendar/calendar.component';


const ncRoutes:Routes = [
  { path:'' , component:NationalChampionshipComponent, 
  providers:[ ProposalListState ],
  children: [
    { path: '' , redirectTo:'section-1' , pathMatch:'full' },
    { path: 'section-1',resolve: { "routeData" : ncRouteResolver } ,component: Nc01Component },
  ]}
]

@NgModule({
  declarations: [
    Nc01Component
  ],
  imports: [
    MultiplicationPipe,
    ReactiveFormsModule,
    CommonModule,
    RouterModule.forChild(ncRoutes),
    NgSelectModule,
    CalendarComponent
  ],
  providers:[NcService]
})

export class NationalChampionshipModule { }
