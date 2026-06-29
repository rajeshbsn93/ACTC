import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { environment2 } from "src/environments/environment";
import { ProposedProposal, RevisedProposal } from "./nc01/nc01.modal";
import { Observable } from "rxjs";

@Injectable()

export class NcService{

  private url = environment2.apiEndPoint;
  private _http = inject(HttpClient);

    GetRevisedProposal(proposalId:number):Observable<RevisedProposal>{
        return this._http.get<RevisedProposal>(`${this.url}NationalChampionship/GetDetails`,{
            params:{
                Proposal_Id:proposalId
            }
        })
    }

    GetProposedProposal(proposalId:number):Observable<ProposedProposal>{
        return this._http.get<ProposedProposal>(`${this.url}NationalChampionship/Get_Individual_NC_Proposed_Details`,{
            params:{
                Proposal_Id:proposalId
            }
        })
    }

    SaveDetails(formGroup:object):Observable<any>{
        return this._http.post(`${this.url}NationalChampionship/SaveDetails`,{ ...formGroup })
    }

}
