import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RemunerationCoachSuppstaffComponent } from './remuneration-coach-suppstaff.component';
import { RouterModule, Routes } from '@angular/router';
import { Remuneration01Component } from './remuneration01/remuneration01.component';
import { Remuneration02Component } from './remuneration02/remuneration02.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';


const remuneration: Routes = [
  {
    path: '', component: RemunerationCoachSuppstaffComponent, children: [
      { path: '', redirectTo: 'section-1', pathMatch: 'full' },
      { path: 'section-1', component: Remuneration01Component },
      { path: 'section-2', component: Remuneration02Component },
    ]
  }
]

@NgModule({
  declarations: [
    RemunerationCoachSuppstaffComponent,
    Remuneration01Component,
    Remuneration02Component
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(remuneration),
    FormsModule,
    ReactiveFormsModule
  ]
})
export class RemunerationCoachSuppstaffModule { }
