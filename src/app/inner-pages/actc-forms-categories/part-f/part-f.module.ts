import { NgModule } from '@angular/core';
import { PartFComponent } from './part-f.component';
import { SharedModule } from 'src/app/_common/shared.module';
import { PartF01Component } from './part-f01/part-f01.component';
import { PartF02Component } from './part-f02/part-f02.component';
import { PartF03Component } from './part-f03/part-f03.component';
import { NgSelectModule } from '@ng-select/ng-select';

@NgModule({
  declarations: [
    PartFComponent,
    PartF01Component,
    PartF02Component,
    PartF03Component
  ],
  imports: [SharedModule, NgSelectModule],
  exports:[PartFComponent]
})
export class PartFModule { }
