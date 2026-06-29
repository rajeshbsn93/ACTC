import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../core-services/http.service';

@Injectable()
export class ProposalsService {

  private _http = inject(HttpService)

  IndividualGetProposalList(Fed_Id: number | string, role_id:number): Observable<IndividualGetProposalList[]> {
    return this._http.getACTC('IndividualProposal/Individual_Get_Proposal_List?Fed_Id=' + Fed_Id + '&role_id=' + role_id);
  }
}


export interface IndividualGetProposalList {
  Individual_Id: number
  Proposal_Type: string
  Proposal_Head: string
  Proposal_Id: number
  Category: string
  Purpose: string
  FromDate: string
  year: number
  ToDate: string
  Proposed_Budget: number
  Status: string
  Approved_Budget: number
  current_role_id: number
  FDR_Id: number
  tournament_name: string

}
