import { ChangeDetectionStrategy, Component, OnDestroy } from '@angular/core';
import { Observable, combineLatest, concatMap, forkJoin, mergeMap, startWith, takeUntil, tap } from 'rxjs';

import { Nc01FormControls } from './nc01.formcontrols';
import { GetCityByStateDD } from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { ProposedProposal } from './nc01.modal';

@Component({
  selector: 'app-nc01',
  templateUrl: './nc01.component.html',
  styleUrls: ['./nc01.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Nc01Component extends Nc01FormControls implements OnDestroy {

  constructor(){ super() }
  
  ngOnInit(){
    this.data$ = this.GetData();
  }

  ngOnDestroy(): void {
    this.ngUnsubscribe.next(1);
    this.ngUnsubscribe.complete();
    this.ngUnsubscribe.unsubscribe();
  }

  ageDD$ = this._common.getAgeDD$;
  stateDD$ = this._common.getStateDD$;
  proposedProPosal:Partial<ProposedProposal> = {}
  GetData(){
    const userId$ = this._individualState.userId$;
    const routeData$ = this._individualState.proposalEncodedData$;

    return combineLatest([userId$,routeData$]).pipe(
      tap( ([useId,rData]) => { this.proposalRouteData = rData }),
      concatMap((response) => {
        //userId has been used for array destructuring purpose only;
        const [userId,routeData]  = response;
        const revisedProposal$ = this._nc.GetRevisedProposal(routeData.Proposal_Id!); 
        const proposedProposal$ = this._nc.GetProposedProposal(routeData.Proposal_Id!);
        return forkJoin([revisedProposal$,proposedProposal$]);
      }),
      tap(([revisedProposal,proposedProposal]) => {
        this.proposedProPosal = proposedProposal;
        this.nc01Form = this.RevisedProposalFormGroup(revisedProposal);
        const stateId = this.nc01Form.get('venue_State_Id')?.value;
        this.VenueCityInput(stateId);
      }),
      )
  }

  SaveData(){
    let form = this.nc01Form.value
    form.expected_Participated_States = form.expected_Participated_States.toString();
    console.log(form);
    
    this._nc.SaveDetails(form).pipe(takeUntil(this.ngUnsubscribe)).subscribe({
      next: (response: any) => {
        console.log(response);
        this._router.navigate(['proposal-list'])
      }
    })
  }

  cityDD$:Observable<GetCityByStateDD[]> | undefined
  cityDdArr:any = []
  VenueCityInput(stateId:number){
    this.cityDD$ = this.nc01Form.get('venue_State_Id')?.valueChanges.pipe(
      startWith(stateId || 0),
      mergeMap( (stateId) =>this._common.GetCityByStateId(stateId) ),
      tap(cityDD => this.cityDdArr = [...cityDD]),
      takeUntil(this.ngUnsubscribe),
    )
  }

  get DatesOfCompetetionDFMin() { return `${this.proposalRouteData.year}-04-01` }
  get DatesOfCompetetionDFMax() { return `${+this.proposalRouteData.year! + 1}-03-31` }


}
