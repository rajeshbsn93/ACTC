import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EquipmentComponent } from './equipment.component';
import { Equipment01Component } from './equipment01/equipment01.component';
import { Equipment02Component } from './equipment02/equipment02.component';
import { RouterModule, Routes } from '@angular/router';
import { Equipment03Component } from './equipment03/equipment03.component';
import { ReactiveFormsModule } from '@angular/forms';

const equipmentRouts: Routes = [
  {
    path: '', component: EquipmentComponent, children: [
      { path: '', redirectTo: 'section-1', pathMatch: 'full' },
      { path: 'section-1', component: Equipment01Component },
      { path: 'section-2', component: Equipment02Component },
      { path: 'section-3', component: Equipment03Component },
    ]
  }
]


@NgModule({
  declarations: [
    EquipmentComponent,
    Equipment01Component,
    Equipment02Component,
    Equipment03Component
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(equipmentRouts),
    ReactiveFormsModule
  ]
})
export class EquipmentModule { }
