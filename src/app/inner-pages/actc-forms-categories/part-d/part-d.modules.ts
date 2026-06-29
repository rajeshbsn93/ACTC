import { NgModule } from '@angular/core';
import { SharedModule } from 'src/app/_common/shared.module';
import { PartDSummaryComponent } from './part-d-summary/part-d-summary.component';
import { PartDComponent } from './part-d.component';

@NgModule({
  declarations: [
    PartDComponent,
    PartDSummaryComponent
  ],
  imports: [SharedModule],
  exports: [PartDComponent],
})
export class PartDModule {}
