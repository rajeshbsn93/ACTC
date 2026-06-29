import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { HttpService } from '../../core-services/http.service';

import { Observable } from 'rxjs';
import { Router } from '@angular/router';


@Injectable({
  providedIn: 'root'
})
export class EquipmentService {
  private _http = inject(HttpService);
  constructor(
    private _router:Router
  ) { }


  
 /*********************************************************************************************************************
   * Equipment Section-01 
   **********************************************************************************************************************/

  GetEquipmentDetails(Actc_Id: number, Proposal_Id:number,  Role_Id:number): Observable<any> {
    return this._http.getACTC('Individual_Equipment/Get_Individual_Equipment?ACTC_Id=' + Actc_Id + '&Prposal_Id=' + Proposal_Id + '&Role_Id='+Role_Id)
  }

  SaveEquipmentDetails(user_id: number,actc_id:number, EquipmentDetails: any):Observable<any> {
    
    return this._http.postACTC(`Individual_Equipment/Save_IndividualEquipment?ACTC_Id=${actc_id}&User_id=${user_id}`,EquipmentDetails)
  }


  
 /*********************************************************************************************************************
   * Equipment Section-02
   **********************************************************************************************************************/

 GetNeedAnalysisData(Prposal_Id: any,actcId:any,role_id:any) {
    return this._http.getACTC('Individual_Equipment/Get_Individual_Equipment_Analysis?Prposal_Id='+ Prposal_Id + '&ACTC_Id=' + actcId + '&Role_Id='+ role_id)
  }
  PostEqFormTwoData( user_id:number,actcId:any,role_id:any,formVal:any) {
    return this._http.postACTC('Individual_Equipment/Save_Individual_Equipment_Analysis?User_id='+ user_id + '&ACTC_Id=' + actcId + '&Role_Id'+ role_id, formVal)
  }

 /*********************************************************************************************************************
   * Equipment Section-03
   **********************************************************************************************************************/

  GetSection03EquipmentDetails(Actc_Id: number, proposal_Id:number, role_id:number): Observable<any> {
  return this._http.getACTC('Individual_Equipment/Get_Individual_Equipment_Cost_Analysis_Rate_Reasonability?ACTC_Id=' + Actc_Id + '&Prposal_Id='+ proposal_Id + '&Role_Id='+role_id)
  }

  SaveEquipment03FormDetails(Actc_Id: number,User_Id:number,Proposal_Id:number,Status_Id:number,Role_Id:number, IsFinalSave:number, Equipment03FormDetails: any):Observable<any> {
    
  return this._http.postACTC(`Individual_Equipment/Save_Individual_Equipment_Cost_Analysis_Rate_Reasonability?ACTC_Id=${Actc_Id}&User_id=${User_Id}&Proposal_Id=${Proposal_Id}&Status_id=${Status_Id}&Role_id=${Role_Id}&IsFinalSave=${IsFinalSave}`, Equipment03FormDetails)
  }

  GetEquipmentEstimation(): Observable<any> {
    return this._http.getACTC("Common/ACTC_Get_Estimation_Master");
  }

  GetEquipmentTendering(): Observable<any> {
    return this._http.getACTC("Common/ACTC_Get_Tendering_Master");
  }

   /*********************************************************************************************************************
   * Equipment Common for all section
   **********************************************************************************************************************/


  NavigateToFeSection(porposalEncodedData: any, sectionNum: number | unknown) {
    this._router.navigate([`proposal-list/equipment`, porposalEncodedData, `section-${sectionNum}`]);
  }

  uploadFile(formData: any) {
    console.log(formData);
    return this._http.postACTC(`Upload/UploadFile`, formData);
  }

  
}
