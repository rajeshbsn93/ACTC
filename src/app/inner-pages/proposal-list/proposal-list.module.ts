import { NgModule, importProvidersFrom } from '@angular/core';
import { SharedModule } from 'src/app/_common/shared.module';
import { ProposalListComponent } from './proposal-list.component';
import { ProposalListRoutingModule } from './proposal-list.routing';
import { ProposalsComponent } from './proposals/proposals.component';
import { NationalChampionshipComponent } from './national-championship/national-championship.component';

@NgModule({
  imports: [SharedModule,ProposalListRoutingModule],
  declarations: [ ProposalsComponent,ProposalListComponent, NationalChampionshipComponent]
})
export class ProposlListModule {}
