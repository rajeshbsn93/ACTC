import { Injectable, inject} from '@angular/core';
import { HttpService } from '../../core-services/http.service';
import { FormArray } from '@angular/forms';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';



@Injectable({
  providedIn: 'root'
})
export class RemunerationService {

  private _http = inject(HttpService);
  private _router = inject(Router)

 /*********************************************************************************************************************
   * REmuneration Section-01 
   **********************************************************************************************************************/
 GetReForeignCoachSSDetails(IndividualACTC_Id: any) {

  return this._http.getACTC('Individual_RECSA/Remuneration_Foreign_Coach_ss?Prposal_Id=' + IndividualACTC_Id)
}

GetReHiringEmpanelmentProcessDetails(Proposal_Id:number,IndividualACTC_Id: number,role_id:number, user_id: number) {

  return this._http.getACTC('Individual_RECSA/Remuneration_Get_Hiring_Empanelment_Process?Prposal_Id=' + Proposal_Id + '&Actc_id=' + IndividualACTC_Id + '&Role_id=' + role_id + '&User_id=' + user_id)
}


PostHiringEmpanelmentProcess(IndividualACTC_Id:any, user_id:number, formVal:any) {

  return this._http.postACTC('Individual_RECSA/Remuneration_Save_Hiring_Empanelment_Process?Proposal_Id=' + IndividualACTC_Id + '&User_id=' + user_id, formVal)
}

uploadFile(formData: any) {
  console.log(formData);
  return this._http.postACTC(`Upload/UploadFile`, formData);
}


NavigateToFeSection(porposalEncodedData: any, sectionNum: number | unknown) {
  this._router.navigate([`proposal-list/remuneration`, porposalEncodedData, `section-${sectionNum}`]);
}

   /*********************************************************************************************************************
   * REmuneration Section-02 
   **********************************************************************************************************************/
   GetRemuDetails(Prposal_Id:string|unknown,userId:string|number):Observable<any>{
    return this._http.getACTC("Individual_NCC/Get_Camp_Modification_Details?Prposal_Id=" + Prposal_Id + "&User_id=" + userId)
  }
Individual_Tournamnet_EventGroup_by_Id(proposalId:string|unknown):Observable<any[]>{
    return this._http.getACTC("Individual_NCC/Get_Tournamnet_EventGroup_by_Id?id=" + proposalId)
  }
GetFormDataTwo(porposal_Id:number,IndividualACTC_Id:number ,User_id:number, role_id:number ){
  // debugger
  return this._http.getACTC(`Individual_RECSA/Remuneration_Get_Empaneled_Coaches_SS?Prposal_Id=${porposal_Id}&Actc_id=${IndividualACTC_Id}&User_id=${User_id}&Role_id=${role_id}`)//role_id
}


SaveTeamDetails(userId:string|number):Observable<any>{
  return this._http.getACTC("Individual_NCC/Get_Camp_Modification_Details?User_id=" + userId)
}


SaveReFormTwoDetails(proposalId:number,IndividualACTC_Id:number, user_id: number,role_id:number, status_id:number, isFinalSave:number, formData:any) {
  // debugger
  return this._http.postACTC(`Individual_RECSA/Remuneration_Save_Empaneled_Coaches_SS?Proposal_Id=${proposalId}&actc_id=${IndividualACTC_Id}&user_id=${user_id}&role_id=${role_id}&status_id=${status_id}&isFinalSave=${isFinalSave}`,formData )//isfinalsave role_id status
}


}
