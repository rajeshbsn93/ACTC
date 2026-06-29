import { FormArray } from '@angular/forms';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../core-services/http.service';
import { IGetPartASectionFiveData, IGetPartASectionSix } from './actc-forms-service/part-a.service';
import { IGetPartBSectionFourData, IGetPartBSectionThreeData } from './actc-forms-service/part-b.services';
import { IPartDSectionTwo } from './actc-forms-service/part-d.service';
import { IGetPartESectionOneAndTwo } from './actc-forms-service/part-e.service';
import { ICurrencyDD } from './actc-forms-service/common-forms.service';

@Injectable({
  providedIn: 'any'
})
export class ActcFormsService {

  DisableWhenFormIsInvalid(NewFirstStepFormArray: FormArray<any>) {
    throw new Error("Method not implemented.");
  }

  constructor(private _api: HttpService) { }

  /**
   *  Part A API 
   */

  GetPartASectionOneData(year: number, sportId: number) {
    return this._api.getACTC("PartA/GetPartASection1?year=" + year + '&sportId=' + sportId)
  }

  SavePartASectionOneData(year: number, sportId: number, formData: any, sporthistorydata: any) {
    return this._api.postACTC("PartA/SavePartASection1?year=" + year + '&sportId=' + sportId, {
      sporthistorydata,
      CompetionListList: [
        ...formData
      ]
    })
  }

  GetPartASectionThreeData(year: number, sportId: number) {
    return this._api.getACTC("PartA/GetPartASection2?year=" + year + "&sportId=" + sportId)
  }

  GetComptetionDDByFilter(sportsId: number, year: number, category: string, level?: string) {
    return this._api.getACTC("Common/GetComptetionByFilter?sport=" + sportsId + "&year=" + year + "&category=" + category + "&level=" + level)
  }

  GetComptetionDetails(competetionId: number) {
    return this._api.getACTC("Common/GetComptetionDetails?Id=" + competetionId)
  }

  //Tournament_Id is competetionId. That's why competetionId is used
  GetEventDD(sportId: number, competetionId: number) {
    return this._api.getACTC("Common/GetEventDD?sport=" + sportId + "&Tournament_Id=" + competetionId)
  }

  SavePartASectionThreeData(userId: number, sportId: number, year: number, GoalsAndMilestonesList: any, Target_StrategyList: any, CompetetionPerformanceList: any) {
    return this._api.postACTC("PartA/SavePartASection2?user_id=" + userId + "&sport=" + sportId + "&year=" + year, {
      GoalsAndMilestonesList: [
        ...GoalsAndMilestonesList
      ],
      Target_StrategyList: [
        ...Target_StrategyList
      ],
      CompetetionPerformanceList: [
        ...CompetetionPerformanceList
      ]
    })
  }

  // part a-1
  GetPartAIntroductionData(sportId: number, year: number): any {
    return this._api.getACTC("PartA/GetPartASectionOfficials?sportId=" + sportId + "&Year=" + year)
  }

  SavePartAIntroductionData(userId: number, formData: any) {
    return this._api.postACTC("PartA/SavePartASectionOfficials?user_id=" + userId, {
      OfficialDetailsList: [
        ...formData
      ]
    })
  }

  GetUserDetail(userId: any, roleId: any): Observable<any> {
    return this._api.getACTC('Common/GetUserDetails?id=' + userId + '&role=' + roleId)
  }

  //#region Part A Summary

  //#endregion

  //#region Part A Section 7
  GetCurrencyList():Observable<ICurrencyDD[]> {
    return this._api.getACTC('Common/GetCurrencytDD');
  }
  GetSectionSevenData(sportId: any, year: any, category: string) {
    return this._api.getACTC('PartA/GetPartASection7?year=' + year + '&sportId=' + sportId + '&Category=' + category)
  }

  SavePartASection7(user_id: number, year: number, sportId: any, category: string, formData: any) {
    console.log(formData)
    return this._api.postACTC('PartA/SavePartASection7?user_id=' + user_id + '&year=' + year + '&sportId=' + sportId + '&Category=' + category, [...formData])
  }
  //#endregion

  GetPartC(year: number, sportId: number): Observable<ISummaryType> {
    return this._api.getACTC("PartA/GetPartC?year=" + year + "&sportId=" + sportId)
  }

  GetStateDD(): Observable<any> {
    return this._api.getACTC("Common/GetStateDD")
  }

  // services for new architecture

  // part A-1 details of NSF

  GetPartASectionOfficials(ACTC_ID: number): any {
    return this._api.getACTC("PartA/GetPartASectionOfficials?ACTC_ID=" + ACTC_ID)
  }

  SavePartASectionOfficials(userId: number, formData: any) {
    return this._api.postACTC("PartA/SavePartASectionOfficials?user_id=" + userId, {
      OfficialDetailsList: [
        ...formData
      ]
    })
  }
}

export interface ISummaryType {
  Seniorsummary: IPartC,
  juniorsummary: IPartC
}

export interface IPartC {
  National_coaching_Camps: number
  IE_Comp: number
  IE_Training: number
  IE_Other: number
  ICI: number
  National_Championships: number
  F_coach: number
  F_SupportStaff: number
  N_coach: number
  N_SupportStaff: number
  Equipment_c: number
  Equipment_NC: number
  Total: number
}

