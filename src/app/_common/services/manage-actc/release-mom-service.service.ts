import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../../core-services/http.service';
import { HttpClient } from '@angular/common/http';
import { environment2 } from 'src/environments/environment';

@Injectable()
export class ReleaseMomService {
  constructor(private _api: HttpService,private _httpClient:HttpClient) { }

  url = environment2.apiEndPoint;
  
  getReleaseMom(sportId: number, mode: string) {
    return this._api.getACTC(
      `SDO/ACTC_Get_MOM_Data?Federation_Id=${sportId}&FinancialYear=${mode}`
    );
  }

  MOMPreview(
    Fedration_Id: number,
    FinancialYear: string,
    SportId: number,
    Role_Id: number,
    actC_Id:number
  ): Observable<any> {
    return this._api.postACTC(`SDO/MOM_Preview`,{Fedration_Id,FinancialYear,SportId,Role_Id,actC_Id})
  }

  SaveMom(
    user_id: number,
    Fedration_Id: number,
    FinancialYear: string,
    SportId: number,
    Role_Id: number,
    actC_Id:number,
    HtmlContent: string,
    submitType:string
  ) {
    return this._api.postACTC('SDO/Save_Mom',{pdfHtml: HtmlContent,user_id:user_id,fedration_Id:Fedration_Id ,financialYear: FinancialYear,
      sportId: SportId,actC_Id:actC_Id ,
      role_Id: Role_Id,submit_Type: submitType
    })
  }
 
  ViewMom(federation_Id: number, financialYear: string,FileType:string) {
    return this._api.getACTC(`SDO/View_Mom?FedrationId=${federation_Id}&FinYr=${financialYear}&FileType=${FileType}`);
  }

  MOM_Esign(user_id:number,Fedration_Id:number,FinancialYear:string,SportId:number,Role_Id:number,email:string,name:string):Observable<any>{
    return this._api.postACTC("SDO/MOM_Esign?user_id=" + user_id + "&Fedration_Id=" + 
    Fedration_Id + "&FinancialYear=" + FinancialYear + "&SportId=" + 
    SportId + "&Role_Id=" + Role_Id,{
      email: email,
      name: name
    })
  }

  ForwarMOM(User_id:number,actc_Id:number|string,role_id:number|string,Comment:string):Observable<any>{
    return this._httpClient.post(`${this.url}FormSubmit/Forward_MOM`,{},{
      params:{
        User_id:User_id,
        ACTC_ID:actc_Id,
        Role_id:role_id,
        Comment:Comment
      }
    })
  }

  BackMOMTOSDO(User_id:number,actcId:number|string,Role_id:number,Comment:string){
    return this._api.postACTC("FormSubmit/Back_MOM_TO_SDO?User_id=" + User_id +"&ACTC_ID=" + actcId + "&Role_id=" + Role_id + "&Comment=" + Comment,{})
  }

  DownloadEsignDoc(DocumentId:string,Fedration_Id:number,FinancialYear:number){
    return this._api.postACTC("SDO/Download_EsignDoc?DocumentId=" + DocumentId + "&Fedration_Id=" + Fedration_Id + "&FinancialYear=" + FinancialYear,{})
  }

  ACTC_Get_MOM_Comments(ACTC_Id:number):Observable<ACTCGetMOMComments[]>{
    return this._api.getACTC("SDO/ACTC_Get_MOM_Comments?ACTC_Id="+ ACTC_Id)
  }
}


export interface ACTCGetMOMComments {
  Comment_Id: number
  Comment: string
  UserName: string
  SubmissionType: string
  Role_ID: number
  User_ID: number
  Comment_Date: string
  Role_Name: string
}

export interface MOM_Preview {
  mom_Content: string
  is_Draf: boolean
}

