import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

import { NationalCoachingCampsComponent } from './national-coaching-camps.component';
import { Ncc01Component } from './ncc01/ncc01.component';
import { Ncc02Component } from './ncc02/ncc02.component';
import { Ncc03Component } from './ncc03/ncc03.component';
import { MultiplicationPipe } from 'src/app/_common/pipes/multiplication.pipe';



const nccRoutes:Routes = [
  { path:'' , component:NationalCoachingCampsComponent , children: [
    { path:'', redirectTo:'section-1', pathMatch:'full'},
    { path:'section-1', component: Ncc01Component},
    { path:'section-2', component: Ncc02Component},
    { path:'section-3', component: Ncc03Component}
  ]}
]

@NgModule({
  declarations: [
    NationalCoachingCampsComponent,
    Ncc01Component,
    Ncc02Component,
    Ncc03Component,
  ],
  imports: [
    MultiplicationPipe,
    ReactiveFormsModule,
    CommonModule,
    RouterModule.forChild(nccRoutes),
    NgSelectModule,
  ],
})
export class NationalCoachingCampsModule { }
