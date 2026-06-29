import { NgModule, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ForeignExposureComponent } from './foreign-exposure.component';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { MultiplicationPipe } from "../../../_common/pipes/multiplication.pipe";
import { StorageService } from 'src/app/_common/services/storage.service';

const FeRoute: Routes = [
  {
    path: '', component: ForeignExposureComponent, children: [
      {
        path: '',
        canMatch: [feNsfRouteGuard],
        loadChildren: () => import('./fe-nsf/fe-nsf.module').then((x) => x.NsfForeignExposureModule)
      },
      {
        path: '',
        canMatch: [DoSdoRouteGuard],
        loadChildren: () => import('./fe-do-sdo/fe-do-sdo.module').then((x) => x.DoSdoForeignExposureModule)
      }
    ]
  }
]

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild(FeRoute),
    NgSelectModule,
    MultiplicationPipe
  ]
})
export class ForeignExposureModule { }


export function feNsfRouteGuard(): boolean {
  const _localStorage = inject(StorageService)
  let role_id = _localStorage.getUserData()?.role_id
  // let role_id = 106
  return role_id === 1002 ? true : false
}

export function DoSdoRouteGuard(): boolean {
  const _localStorage = inject(StorageService)
  let role_id = _localStorage.getUserData()?.role_id
  // let role_id = 106
  return role_id === 106 || role_id == 47 || role_id == 14 || role_id == 108 || role_id == 123 ? true : false
}