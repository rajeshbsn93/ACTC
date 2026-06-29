import { inject } from "@angular/core";
import { ActivatedRouteSnapshot, Router, UrlSegment } from "@angular/router"
import { forkJoin, take, tap } from "rxjs";
import { AlertService } from "src/app/_common/services/alert.service";
import { EncryptionService } from "src/app/_common/services/encryption.service";
import { IndividualGetProposalList } from "src/app/_common/services/proposals.service";
import { ProposalListState } from "src/app/inner-pages/proposal-list/proposal-list.state";


export const ncModuleGuard = (state: ActivatedRouteSnapshot, urlSegment: Array<UrlSegment>) => {
  const _encrypt = inject(EncryptionService);
  const _alert = inject(AlertService);
  const _router = inject(Router);
  
  var data 
  try{
    data = <IndividualGetProposalList>JSON.parse(_encrypt.decryptionAES(urlSegment.find(val => val.path.length > 3)?.path)) ;
    console.log(data)
    return (data.Proposal_Head === 'National Championship') ? true : false
  }catch(e){
    _alert.ShowWarning(`Invalid data`,0,`Url has been manipulated or is invalid.`,true);
    _router.navigateByUrl('proposal-list/proposals')
    return false
  }
  // _proposalState.SetProposalEncodedData(data);
  // return urlSegment.filter(val => val.path === 'nc' ).length > 0 ? true : false;
}

export const ncRouteResolver = (route: ActivatedRouteSnapshot) => {
  let _individualState = inject(ProposalListState);
  let result;
  
  const user$ = _individualState.userId$.pipe(take(1));
  const data$ = _individualState.proposalEncodedData$.pipe(take(1));

  forkJoin([user$,data$]).pipe(
    tap(resp => { console.log(resp) })
  )

  return result
} 