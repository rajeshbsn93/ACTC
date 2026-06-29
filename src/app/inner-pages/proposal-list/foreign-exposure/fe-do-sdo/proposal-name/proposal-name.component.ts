import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ProposalListState } from '../../../proposal-list.state';
import { Observable, Subject, forkJoin, map, takeUntil } from 'rxjs';
import { IProposalRouteData } from 'src/app/_common/interface/common.interface';
import { FeDoSdoService } from 'src/app/_common/services/individuals/fe-do-sdo.service';

@Component({
  selector: 'app-proposal-name',
  templateUrl: './proposal-name.component.html',
  styleUrls: ['./proposal-name.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [FeDoSdoService]
})
export class ProposalNameComponent {
  constructor(private _feDoSdo: FeDoSdoService, private _dataSevice: ProposalListState) { }

  unsubscribe: Subject<any> = new Subject();
  proposalRouteData!: Partial<IProposalRouteData>
  proposalEncodedRouteData!: any;
  userId!: number | string
  roleId!: number | string;
  porposalNameAllData$: Observable<any> = new Observable();

  ngOnInit() {
    this._dataSevice.porposalRouteData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalRouteData = response);
    this._dataSevice.proposalEncodedData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalEncodedRouteData = response);
    this._dataSevice.userId$.pipe(takeUntil(this.unsubscribe)).subscribe(res => this.userId = res);
    this._dataSevice.roleId$.pipe(takeUntil(this.unsubscribe)).subscribe(res => this.roleId = res);
    this.getPorposalName();
  }

  getPorposalName() {
    let porposalName$ = this._feDoSdo.GetFeProposalName(this.proposalRouteData.Proposal_Id, this.userId, this.roleId);
    this.porposalNameAllData$ = forkJoin([porposalName$]).pipe(
      map(([porposalName]) => {
        return porposalName;
      })
    )
  }

  NavigateToOtherSection(section: string) { this._feDoSdo.NavigateFeDoSdoSection(this.proposalEncodedRouteData, section); }

}
