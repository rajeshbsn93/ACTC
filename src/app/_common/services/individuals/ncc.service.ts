import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../../core-services/http.service';
import { CampDetails, CoachExpenditureHead, Get_Batch_No, IndividualNccExpenditureDetail, Individual_Tournamnet_EventGroup, PlayerExpenditureHead, TeamDetails } from '../../interface/individuals/ncc.interface';
import { environment2 } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import {  LoaderStatus, ProposalListState } from '../../../inner-pages/proposal-list/proposal-list.state';

@Injectable()
export class NccService {

  url = environment2.apiEndPoint;

  private _http = inject(HttpService);
  private _httpclient = inject(HttpClient);
  private _router = inject(Router);
  private _individualState = inject(ProposalListState);


  GetCampDetails(Prposal_Id: string | unknown, userId: string | number): Observable<CampDetails> {
    return this._http.getACTC("Individual_NCC/Get_Camp_Modification_Details?Prposal_Id=" + Prposal_Id + "&User_id=" + userId)
  }

  Individual_Tournamnet_EventGroup_by_Id(proposalId: string | unknown): Observable<Individual_Tournamnet_EventGroup[]> {
    return this._http.getACTC("Individual_NCC/Get_Tournamnet_EventGroup_by_Id?id=" + proposalId)
  }

  Save_Camp_Modification_Details(userId: string | number, formData: Partial<CampDetails>) {
    return this._http.postACTC("Individual_NCC/Save_Camp_Modification_Details?user_id=" + userId, {
      ...formData
    })
  }

  /*********************************************************************************************************************
  * NCC Section-02 
  **********************************************************************************************************************/

  Get_Team_Details(PrposalId: string | unknown, UserId: string | number): Observable<TeamDetails> {
    return this._http.getACTC("Individual_NCC/Get_Team_Details?Prposal_Id=" + PrposalId + "&User_id=" + UserId)
  }

  Save_Team_Details(userId: number | string, isFinalSave: boolean | number, formData: Partial<TeamDetails>) {
    return this._http.postACTC("Individual_NCC/Save_Team_Details?user_id=" + userId + "&isFinalSave=" + isFinalSave, formData)
  }

  /*********************************************************************************************************************
  * NCC Section-03 
  **********************************************************************************************************************/

  Get_Batch_No(proposalId:number) {
    return this._httpclient.get<Get_Batch_No[]>(`${this.url}Individual_NCC/Get_Batch_No`, {
      params: {
        Proposal_Id: proposalId
      },
    })
  }

  Individual_NCC_Expenditure_detail(proposalId: number | string, roleId: number | string) {
    return this._httpclient.get<IndividualNccExpenditureDetail>(`${this.url}Individual_NCC/Individual_NCC_Get_Expenditure_Detail`, {
      params: {
        Prposal_Id: proposalId,
        role_id: roleId
      },
    })
  }

  /********************
   * @proposalId 
   * @batchId 
   ********************/
  Individual_NCC_Get_coach_ss_Expense(proposalId: number | string, batchId: string | number, roleId: number | string) {
    return this._httpclient.get<CoachExpenditureHead[]>(`${this.url}Individual_NCC/Individual_NCC_Get_coach_ss_Expense`, {
      params: {
        Prposal_Id: proposalId,
        Batch_id: batchId,
        role_id: roleId
      },
    })
  }

  /********************
   * @proposalId 
   * @batchId 
  ********************/
  Individual_NCC_Get_PlayerExpense(proposalId: number | string, batchId: string | number, roleId: number | string) {
    return this._httpclient.get<PlayerExpenditureHead[]>(`${this.url}Individual_NCC/Individual_NCC_Get_PlayerExpense`, {
      params: {
        Prposal_Id: proposalId,
        Batch_id: batchId,
        role_id: roleId
      },
    })
  }

  Individual_Agency_MasterDD() {
    return this._httpclient.get(`${this.url}Common/Individual_Agency_MasterDD`)
  }


  Individual_NCC_Save_Expenditure_Detail(userId: number | string, roleId: number | string, proposalId: number | string, formData: unknown) {
    return this._http.postACTC("Individual_NCC/Individual_NCC_Save_Expenditure_Detail?user_id=" + userId + "&role_id=" + roleId + "&Prposal_Id=" + proposalId, formData)
  }

  /*********************************************************************************************************************
   * NCC Common utility 
  **********************************************************************************************************************/

  /**
   * @param proposalId 
   * @param sectionNum 
   * A Generic function to navigate to other section of ncc
   */
  NavigateToNccSection(porposalEncodedData: any, sectionNum: number | unknown) {
    this._router.navigate([`proposal-list/ncc`, porposalEncodedData, `section-${sectionNum}`]);
  }

  NavigateBackToProposalList() {
    this._router.navigate([`proposal-list/proposals`]);
  }

  // ToggleLoader(loaderStatus: boolean, text: string='') {
  //   this._individualState.SetNccLoaderStatus(<LoaderStatus>{ status: loaderStatus, text: text });
  // }

  uploadFile(formData: any) {
    return this._http.postACTC(`Upload/UploadFile`, formData);
  }

}


