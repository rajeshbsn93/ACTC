import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProposalsService } from 'src/app/_common/services/proposals.service';
import { ProposalListComponent } from './proposal-list.component';
import { ProposalsComponent } from './proposals/proposals.component';
import { ncModuleGuard } from './national-championship/national-championship.guard';
import { nccModuleGuard } from './national-coaching-camps/national-coaching-camps.guard';
import { ProposalListState } from './proposal-list.state';

const proposalListRoutes: Routes = [
  {
    path: '',
    component: ProposalListComponent,
    children: [
      { path: '', redirectTo: 'proposals', pathMatch: 'full' },
      { path: 'proposals', providers: [ProposalsService], component: ProposalsComponent },
      {
        path: 'ncc/:data',
        canMatch:[nccModuleGuard],
        loadChildren: () =>
          import('./national-coaching-camps/national-coaching-camps.module')
          .then((x) => x.NationalCoachingCampsModule),
      },
      {
        path: 'fe/:data',
        loadChildren: () =>
          import('./foreign-exposure/foreign-exposure.module')
          .then((x) => x.ForeignExposureModule)
      },
      {
        path: 'nc/:data',

        loadChildren: () =>
        import('./national-championship/national-championship.module')
        .then((x) => x.NationalChampionshipModule),
        canMatch: [ncModuleGuard],
      },
      {
        path: 'equipment/:data',
        loadChildren: () =>
          import('./equipment/equipment.module')
          .then((x) => x.EquipmentModule)
      },
      {
        path: 'remuneration/:data',
        loadChildren: () =>
          import('./remuneration-coach-suppstaff/remuneration-coach-suppstaff.module')
          .then((x) => x.RemunerationCoachSuppstaffModule)
      }
    ]
  },
];

@NgModule({
  imports: [RouterModule.forChild(proposalListRoutes)],
  exports: [RouterModule]
})
export class ProposalListRoutingModule { }


