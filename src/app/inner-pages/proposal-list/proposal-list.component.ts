import { Component } from '@angular/core';
import { ProposalListState } from 'src/app/inner-pages/proposal-list/proposal-list.state';

@Component({
  selector: 'proposal-list',
  template: `<router-outlet></router-outlet>`,
  providers: [ProposalListState]
})
export class ProposalListComponent {}
