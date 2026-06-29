import { inject } from '@angular/core';
import { HttpService } from '../../core-services/http.service';
import { FormArray } from '@angular/forms';
import { Observable } from 'rxjs';
import { FeExpenseDetail, GetFeCoachSSExpense } from '../../interface/individuals/fe.interface';
import { Router } from '@angular/router';

export class FeService {

  private _http = inject(HttpService);
  private _router = inject(Router)


  /*********************************************************************************************************************
   * FE Section-01 
   **********************************************************************************************************************/
  GetFeCampDetails(Prposal_Id: number, User_id: number, Role_Id: number) {
    return this._http.getACTC('Individual_FE/Get_FE_Camp_Details?Prposal_Id=' + Prposal_Id + '&User_id=' + User_id + '&Role_Id=' + Role_Id)
  }

  SaveFeCampDetails(user_id: number, CampDetails: FormArray) {
    return this._http.postACTC('Individual_FE/Save_FE_Camp_Details?user_id=' + user_id, CampDetails)
  }

  uploadFile(formData: any) {
    console.log(formData);
    return this._http.postACTC(`Upload/UploadFile`, formData);
  }

  NavigateToFeSection(porposalEncodedData: any, sectionNum: number | unknown) {
    this._router.navigate([`proposal-list/fe`, porposalEncodedData, `section-${sectionNum}`]);
  }

  /*********************************************************************************************************************
   * FE Section-02 
   **********************************************************************************************************************/
  GetFeTeamDetails(Prposal_Id: number, User_id: number): Observable<any> {
    return this._http.getACTC('Individual_FE/GetFeTeamDetails?Prposal_Id=' + Prposal_Id + '&User_id=' + User_id)
  }

  SaveTeamDetails(user_id: number, isFinalSave: boolean, TeamDetails: FormArray) {
    return this._http.postACTC('Individual_FE/Save_Team_Details?user_id=' + user_id + '&isFinalSave=' + isFinalSave, TeamDetails)
  }

  /*********************************************************************************************************************
 * FE Section-03
 **********************************************************************************************************************/
  GetfePlayerExpense(Prposal_Id: number, Batch_Id: number | string, SponserType: string | any, Role_Id: number): Observable<any> {
    return this._http.getACTC('Individual_FE/GetPlayerExpense?Prposal_Id=' + Prposal_Id + '&Batch_Id=' + Batch_Id + '&SponserType=' + SponserType + '&Role_Id=' + Role_Id)
  }

  GetCoachSSExpense(Prposal_Id: number, Batch_Id: number | string, SponserType: number, Role_Id: number): Observable<GetFeCoachSSExpense> {
    return this._http.getACTC('Individual_FE/GetCoachSSExpense?Prposal_Id=' + Prposal_Id + '&Batch_Id=' + Batch_Id + '&SponserType=' + SponserType + '&Role_Id=' + Role_Id)
  }

  GetSponserType(Proposal_Id: number, BatchId: number | string) {
    return this._http.getACTC('Individual_FE/GetSponserType?Proposal_Id=' + Proposal_Id + '&BatchId=' + BatchId)
  }

  GetBatchNo(Proposal_Id: number): Observable<any> {
    return this._http.getACTC('Individual_FE/GetBatchNo?Proposal_Id=' + Proposal_Id)
  }

  GetExpenseDetail(Prposal_Id: number, Role_Id: number, Batch_Id: number, SponserType: number): Observable<FeExpenseDetail> {
    return this._http.getACTC('Individual_FE/GetExpenseDetail?Prposal_Id=' + Prposal_Id + '&Role_Id=' + Role_Id + '&Batch_Id=' + Batch_Id + '&SponserType=' + SponserType)
  }

  SaveExpenditureData(user_id: number, Role_id: number, Proposal_Id: number, status_id: number, isFinalSave: number, fromData: any) {
    return this._http.postACTC('Individual_FE/SaveExpenditureData?user_id=' + user_id + '&Role_id=' + Role_id + '&Proposal_Id=' + Proposal_Id + '&status_id=' + status_id + '&isFinalSave=' + isFinalSave, fromData)
  }
}
