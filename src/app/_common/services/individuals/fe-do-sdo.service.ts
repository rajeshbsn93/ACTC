import { Injectable, inject } from '@angular/core';
import { HttpService } from '../../core-services/http.service';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { GetBudgetDetail } from '../../interface/individuals/fe.interface';
import { FinancialSummary, examPartB, finSummarySave, finalActionPopupData, financialSummaryData } from '../../interface/individuals/fe-do-sdo.interface';
import { FormGroup } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class FeDoSdoService {

  private _http = inject(HttpService);
  private _router = inject(Router);

  NavigateFeDoSdoSection(porposalEncodedData: any, sectionName: number | unknown) {
    this._router.navigate([`proposal-list/fe`, porposalEncodedData, sectionName]);
  }

  GetFinSummarySaveObj(playerCoachExpense: FinancialSummary[], roleId: number) {
    let dataToSend: finSummarySave[] = []
    if (roleId == 106) {
      playerCoachExpense.forEach((data: FinancialSummary) => {
        dataToSend.push({
          "id": data.id,
          "proposal_Id": data.proposal_Id,
          "batch_id": data.batch_Id,
          "expenditure_head_id": data.expenditure_Head_Id,
          "expenditure_Head_Name": data.expenditure_head_name,
          "rate": data.dO_Rate,
          "expenditure_amt": data.dO_Expenditure_Amt,
          "sponsorship": +data.sponsorship,
          "budget_Head": data.budget_Head,
          "nsF_ID": data.nsF_Id
        })
      })
    }
    if (roleId == 14) {
      playerCoachExpense.forEach((data: FinancialSummary) => {
        dataToSend.push({
          "id": data.id,
          "proposal_Id": data.proposal_Id,
          "batch_id": data.batch_Id,
          "expenditure_head_id": data.expenditure_Head_Id,
          "expenditure_Head_Name": data.expenditure_head_name,
          "rate": data.topS_Rate,
          "expenditure_amt": data.topS_Expenditure_Amt,
          "sponsorship": +data.sponsorship,
          "budget_Head": data.budget_Head,
          "nsF_ID": data.nsF_Id
        })
      })
    }
    return dataToSend
  }

  GetCommentSaveObj(form: FormGroup, roleId: number) {
    let id;
    let comment;
    if (roleId == 106) {
      comment = form.value.DO_comment;
      id = form.value.DO_id;
    }
    else if (roleId == 47) {
      comment = form.value.SDO_comment;
      id = form.value.SDO_id
    }
    else if (roleId == 14) {
      comment = form.value.CEO_comment;
      id = form.value.CEO_id
    }
    else if (roleId == 108) {
      comment = form.value.DG_comment;
      id = form.value.DG_id
    }
    else if (roleId == 123) {
      comment = form.value.Secretary_comment
      id = form.value.Secretary_id
    }
    return [id, comment]
  }

  /*********************************************************************************************************************
* FE DO/SDO- common budget details
 **********************************************************************************************************************/
  GetBudgetDetail(individual_id: number): Observable<GetBudgetDetail> {
    return this._http.getACTC('Individual_FE/GetBudgetDetail?individual_id=' + individual_id);
  }

  GetFeProposalDetails(Individual_Id: number): Observable<any> {
    return this._http.getACTC('Individual_FE/Get_Fe_Proposal_Details?Individual_Id=' + Individual_Id)
  }

  /*porposal name (section-1)*/
  GetFeProposalName(Prposal_Id?: number | string, User_id?: number | string, role_id?: number | string): Observable<any> {
    return this._http.getACTC('Individual_FE/Get_Fe_Proposal_Summary?Prposal_Id=' + Prposal_Id + '&User_id=' + User_id + '&role_id=' + role_id)
  }

  //examination of part a
  GetFeExaminationOfPartA(Proposal_Id?: number, User_id?: number, Section?: string): Observable<any> {
    return this._http.getACTC('Individual_FE/Get_Fe_Examination_Of_Part_A?Proposal_Id=' + Proposal_Id + '&User_id=' + User_id + '&Section=' + Section)
  }

  /*ExamSection C (section-3)*/
  GetFePartCName(Prposal_Id?: number, User_id?: number, section?: string): Observable<any> {
    return this._http.getACTC('Individual_FE/Get_FE_High_Ranking_Player_DO?Proposal_Id=' + Prposal_Id + '&user_id=' + User_id + '&Section=' + section)
  }

  /*Examination Part-B (section-3)*/
  GetFePartB(Prposal_Id?: number, User_id?: number, section?: string): Observable<examPartB> {
    return this._http.getACTC('Individual_FE/Get_FE_Player_Detail_DO?Proposal_Id=' + Prposal_Id + '&User_id=' + User_id + '&Section=' + section)
  }

  /*Examination Part-D (section-5)*/
  GetFePartD(Prposal_Id?: number | string, User_id?: number | string, section?: string) {
    return this._http.getACTC('Individual_FE/Get_Coach_And_Support_Staff_DO?Proposal_Id=' + Prposal_Id + '&user_id=' + User_id + '&Section=' + section)
  }

  // financial Summary
  GetFinancialSummary(Role_Id: number | string, Proposal_Id?: number | string, Batch_Id?: number | string, Sponsorship?: string | number, OptType?: number | string, Section?: string): Observable<financialSummaryData> {
    return this._http.getACTC('Individual_FE/Individual_Get_Player_FE_Expenditure_Other?Role_Id=' + Role_Id + '&Proposal_Id=' + Proposal_Id + '&Batch_Id=' + Batch_Id + '&Sponsorship=' + Sponsorship + '&OptType=' + OptType + '&Section=' + Section)
  }

  // save comments
  saveComments(Proposal_Id?: number, roleId?: number | string, sectionName?: string, userId?: number | string, comment?: string, id?: number) {
    return this._http.postACTC('Individual_FE/Manage_Proposal_Rolewise_Comments', {
      "id": id,
      "proposal_Id": Proposal_Id,
      "role_id": roleId,
      "section": sectionName,
      "user_id": userId,
      "comments": comment
    })
  }

  // save FInancial Summary
  saveFinancialSummary(User_Id: number | string, Role_Id: number | string, OptType: string | number, data: any): Observable<any> {
    return this._http.postACTC('Individual_FE/Individual_FE_Save_Financial_Summary?User_Id=' + User_Id + '&Role_Id=' + Role_Id + '&OptType=' + OptType,
      {
        "expenditure_Detail_Others": data
      });
  }

  // final submit pop up
  GetFeFinalActionData(Proposal_Id?: number | string, role_id?: number | string): Observable<finalActionPopupData> {
    return this._http.getACTC('Individual_FE/Get_Fe_FinalAction?Proposal_Id=' + Proposal_Id + '&role_id=' + role_id);
  }

  SaveFeFinalSubmit(user_id: number, role_id: number, proposal_Id?: number, flowType?: string, formData?: any) {
    return this._http.postACTC('Individual_FE/Save_Fe_Final_Submit',
      {
        "user_id": user_id,
        "role_id": role_id,
        "proposal_Id": proposal_Id,
        "status_id": +formData.status_id,
        "flowType": flowType,
        "comment": formData.comment
      })
  }
}
