import { NgModule } from '@angular/core';
import { SharedModule } from 'src/app/_common/shared.module';
import { PartESectionOneComponent } from './part-e-section-one/part-e-section-one.component';
import { PartEComponent } from './part-e.component';
import { PartESectionTwoComponent } from './part-e-section-two/part-e-section-two.component';
import { PartE01Component } from './part-e01/part-e01.component';
import { PartE02Component } from './part-e02/part-e02.component';
import { PartE03Component } from './part-e03/part-e03.component';

@NgModule({
  declarations: [
    PartEComponent,
    PartESectionOneComponent,
    PartESectionTwoComponent,
    PartE01Component,
    PartE02Component,
    PartE03Component
  ],
  imports: [SharedModule],
  exports: [PartEComponent],
})
export class PartEModule {}
