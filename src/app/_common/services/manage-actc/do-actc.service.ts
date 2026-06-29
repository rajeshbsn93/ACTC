import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../../core-services/http.service';

@Injectable({
  providedIn: 'root'
})
export class DoActcService {

  constructor(private _api: HttpService) { }

  GetKRA_Milestones(year: number, sportId: number, category: number, ACTC_Id: number): Observable<any> {
    return this._api.getACTC('KRA_Milestones/GetKRA_Milestones_Senior?year=' + year + '&sportId=' + sportId + '&Category=' + category + '&ACTC_Id=' + ACTC_Id);
  }

  GetFundingPattern(year: number, ACTC_ID: number): Observable<IFundingPattern[]> {
    return this._api.getACTC('DO_SDO/Get_FundingPattern?year=' + year + '&ACTC_ID=' + ACTC_ID)
  }

  SaveFundingPattern(user_id: number, ACTC_ID: number, year: number, sportId: number, formData: any) {
    return this._api.postACTC('DO_SDO/Save_FundingPattern',
      {
        "user_Id": user_id,
        "actC_Id": ACTC_ID,
        "sport_Id": sportId,
        "finYr_Id": year,
        "fundingPattern": formData
      })
  }

  GetPresentPerformance(ACTC_ID: number): Observable<IPresentPerformance[]> {
    return this._api.getACTC('DO_SDO/Get_PresentPerformance?ACTC_ID=' + ACTC_ID)
  }

  SavePresentPerformance(user_id: number, ACTC_ID: number, year: number, sportId: number, body: any) {
    return this._api.postACTC('DO_SDO/Save_PresentPerformance',
      {
        "user_ID": user_id,
        "actC_ID": ACTC_ID,
        "sport_ID": sportId,
        "fin_Yr": year,
        "present_Performance": body
      })
  }

  Get_NationalCoachingCamp(ACTC_ID: number, category: string): Observable<INationalCoachingCamp[]> {
    return this._api.getACTC('DO_SDO/Get_NationalCoachingCamp?ACTC_ID=' + ACTC_ID + '&category=' + category)
  }

  SaveNationalCoachingCamp(user_id: number, sportID: number, year: number, role_id: number, category: string, actC_ID: number, formData: Array<unknown>) {
    return this._api.postACTC('DO_SDO/Save_NationalCoachingCamp',
      {
        "user_Id": user_id,
        "role_Id": role_id,
        "actC_ID": actC_ID,
        "sport_Id": sportID,
        "fin_Yr": year,
        "cateory": category,
        "sv": formData
      })
  }

  Get_InternationalExposure(ACTC_ID: number, category: string): Observable<IInternationalExposure[]> {
    return this._api.getACTC('DO_SDO/Get_InternationalExposure?ACTC_ID=' + ACTC_ID + '&category=' + category)
  }

  SaveInternationalExposure(user_id: number, sportId: number, year: number, roleId: number, category: string, actC_ID: number, formData: Array<unknown>) {
    return this._api.postACTC('DO_SDO/Save_InternationalExposure',
      {
        "user_Id": user_id,
        "role_Id": roleId,
        "actC_ID": actC_ID,
        "sport_Id": sportId,
        "fin_Yr": year,
        "cateory": category,
        "sv": formData
      }
    )
  }

  Get_NationalChampionship(ACTC_ID: number, category: string): Observable<INationalChampionship[]> {
    return this._api.getACTC('DO_SDO/Get_NationalChampionship?ACTC_ID=' + ACTC_ID + '&category=' + category)
  }

  SaveNationalChampionship(user_id: number, sportId: number, year: number, roleId: number, category: string, actC_ID: number, formData: Array<unknown>) {
    return this._api.postACTC('DO_SDO/Save_NationalChampionship', {
      "user_Id": user_id,
      "role_Id": roleId,
      "actC_ID": actC_ID,
      "sport_Id": sportId,
      "fin_Yr": year,
      "cateory": category,
      "sv": formData
    })
  }

  Get_International_Compt_India(ACTC_ID: number, category: string): Observable<IGetInternationalComptIndia[]> {
    return this._api.getACTC('DO_SDO/Get_International_Compt_India?ACTC_ID=' + ACTC_ID + '&category=' + category)
  }

  SaveInternationalComptetionIndia(user_id: number, sportId: number, year: number, roleId: number, category: string, actC_ID: number, formData: Array<unknown>) {
    return this._api.postACTC('DO_SDO/Save_International_Comptetion_India',
      {
        "user_Id": user_id,
        "role_Id": roleId,
        "actC_ID": actC_ID,
        "sport_Id": sportId,
        "fin_Yr": year,
        "cateory": category,
        "sv": formData
      })
  }

  Get_Remuneration_Coach_SuppportStaff(year: number, sportId: number, role_id: number, ACTC_Id: number): Observable<IRemuneration> {
    return this._api.getACTC('DO_SDO/Get_Remuneration_Coach_SuppportStaff?year=' + year + '&sportId=' + sportId + '&role_id=' + role_id + '&ACTC_Id=' + ACTC_Id)
  }

  Save_Remuneration_Coach_SuppportStaff(user_id: number, sportId: number, year: number, roleId: number, category: string, actC_ID: number, coachandsupportstafflist: any, RequirementAdministrativeList: any) {
    return this._api.postACTC('DO_SDO/Save_Remuneration_Coach_SuppportStaff', {
      "user_Id": user_id,
      "role_Id": roleId,
      "actC_ID": actC_ID,
      "sport_Id": sportId,
      "fin_Yr": year,
      "cateory": category,
      "sv": {
        "coachandsupportstafflist": [...coachandsupportstafflist],
        "requirementAdministrativeList": [...RequirementAdministrativeList]
      }
    })
  }

  Get_Equipment(year: number, sportId: number, role_id: number, Category: string, ACTC_Id: number): Observable<IGetEquipment[]> {
    return this._api.getACTC('DO_SDO/Get_Equipment?year=' + year + '&sportId=' + sportId + '&role_id=' + role_id + '&Category=' + Category + '&ACTC_Id=' + ACTC_Id)
  }

  Save_Equipment(user_id: number, sportId: number, year: number, roleId: number, category: string, actC_ID: number, formData: Array<unknown>) {
    return this._api.postACTC('DO_SDO/Save_Equipment',
      {
        "user_Id": user_id,
        "role_Id": roleId,
        "actC_ID": actC_ID,
        "sport_Id": sportId,
        "fin_Yr": year,
        "cateory": category,
        "sv": formData
      })
  }

  Get_Status_of_NCOE(year: number, sportId: number, role_id: number, ACTC_Id: number) {
    return this._api.getACTC('DO_SDO/Get_Status_of_NCOE?year=' + year + '&sportId=' + sportId + '&role_id=' + role_id + '&ACTC_Id=' + ACTC_Id)
  }

  Get_NSFProposedSummary(ACTC_ID: number): Observable<INSFProposedSummary[]> {
    return this._api.getACTC('DO_SDO/Get_NSFProposedSummary?ACTC_ID=' + ACTC_ID)
  }

  Get_CoachAndSupportStaff(year: any, sportId: any, role_id: any, category: string, ACTC_Id: number): Observable<IGetCoachAndSupportStaff[]> {
    return this._api.getACTC('DO_SDO/Get_CoachAndSupportStaff?year=' + year + '&sportId=' + sportId + '&role_id=' + role_id + '&Category=' + category + '&ACTC_Id=' + ACTC_Id)
  }

  // forword from
  ForwardForm(user_id: number, ACTC_ID: number, From_role_Id: number, To_role_Id: number, Comment: string) {
    return this._api.postACTC('FormSubmit/ForwardForm?user_id=' + user_id + '&ACTC_ID=' + ACTC_ID + '&From_role_Id=' + From_role_Id + '&To_role_Id=' + To_role_Id + '&Comment=' + Comment, {})
  }

  // submit Form
  SubmitForm(user_id: number, ACTC_ID: number, role_id: number, comment: string) {
    return this._api.postACTC('FormSubmit/SubmitForm?user_id=' + user_id + '&ACTC_ID=' + ACTC_ID + '&role_id=' + role_id + '&Comment=' + comment, {})
  }

  // reject by SDO
  RejectFormBySDO(user_id: number, ACTC_ID: number, role_id: number, Comment: string) {
    return this._api.postACTC('FormSubmit/RejectForm?user_id=' + user_id + '&ACTC_ID=' + ACTC_ID + '&role_id=' + role_id + '&Comment=' + Comment, {})
  }

  Get_Development_Plan(year: number, sportId: number, planFor: string, ACTC_Id: number) {
    return this._api.getACTC('DO_SDO/Get_Development_Plan?fin_year=' + year + '&sportId=' + sportId + '&planFor=' + planFor + '&ACTC_Id=' + ACTC_Id)
  }
}

export interface IGetKRA_Milestones {
  event_name: string
  Partcipation: number
  Top16: number
  Top8: number
  Medals: number
  medals_stake: number
}

export interface INSFProposedSummary {
  DO_senior: any;
  DO_junior: any;
  item: string
  category: string
  senior: number
  junior: number
  total: number
}

export interface IFundingPattern {
  Id: number
  Financialyear: string
  FundAlloted: number
  ActualSpend: number
}

export interface IPresentPerformance {
  ID: number
  tournament_Id: number
  tournament_name: string
  previous_participation: number
  previous_medal_won: number
  participation: number
  medal_won: number
}

export interface INationalCoachingCamp {
  Id: number
  PurposeOfCoachingCamp: string
  Tournament_Id: number
  Tournament_Name: string
  TeamComposition: string
  AgeCategory: number
  AgeCategory_Name: string
  year: number
  SportId: number
  NoOfPlayer: number
  NoOfCoaches: number
  NoOfSupportStaff: number
  NameOfCenter: string
  State: string
  State_Id: number;
  City: string
  City_Id: number;
  Dates_From: string
  Dates_To: string
  TotalNoOfParticipants: number
  EstimatedExpenditure: number
  Category: string
  Sai_Comments: string
  Final_Decision: string
  Action: string
}

export interface IInternationalExposure {
  Id: number
  Category: string
  TeamComposition: string
  AgeCategory: number
  AgeCategory_Name: string
  Tournament_Id: number
  Tournament_Name: string
  NoOfCountries: number
  NoOfPlayersExpected: number
  NameOfTopRankedCountries: string
  year: number
  SportId: number
  NoOfPlayers: number
  NoOfCoaches: number
  NoOfSupportStaff: number
  NameOfCenter: string
  Country: string
  City: string
  Dates_From: string
  Dates_To: string
  TotalParticipants: number
  EstimatedExpenditure: number
  Remarks: string
  Sai_Comments: string
  Final_Decision: string
  Action: string
  Purpose: string
}

export interface INationalChampionship {
  AgeCategory: number
  AgeCategory_Name: string
  Sai_Comments: string
  Final_Decision: string
  Action: string
  Id: number
  year: number
  SportId: number
  NameOfStatesAndUTs: string
  NameOfCenter: string
  State: string
  City: string
  City_Id: number
  State_Id: number
  Dates_From: string
  Dates_To: string
  EsimatedExpenditure: number
  Remarks: string
  Category: string
}

export interface IGetInternationalComptIndia {
  AgeCategory_Name: string
  Tournament_Id: number
  Tournament_Name: string
  Sai_Comments: string
  Final_Decision: string
  Action: string
  Id: number
  NameOfCompetition: number
  AgeCategory: number
  year: number
  SportId: number
  NoOfCountries: number
  NoOfAthletes: number
  NoOfPlayers: number
  NoOfCoaches: number
  NoOfSupportStaff: number
  NameOfCenter: string
  State: string
  City: string
  Dates_From: string
  Dates_To: string
  TotalDays: number
  IndianTeamTotal: number
  ProposedLastDateOfSubmission: number
  EstimatedExpenditure: number
  Remarks: string
  Category: string
  City_Id: number
  State_Id: number
}

// export interface IGetRemunerationCoachSuppportStaff{

// }

export interface IGetEquipment {
  Id: number
  Equipment_Id: number
  Equipment_Name: string
  is_consumeable: boolean
  SportId: number
  Year: number
  Quantity: number
  Price: number
  Currency_Id: number
  Currency_Name: string
  Conversion_Rate: number
  Expected_Price: number
  Remarks: string
  Category: string
  SAI_Comments: string
  Final_Decision: string
  Action: string
}


export interface IRemuneration {
  coachandsupportstafflist: Coachandsupportstafflist[]
  RequirementAdministrativeList: RequirementAdministrativeList[]
}

export interface Coachandsupportstafflist {
  Currency_Name: string
  Sai_Comments: any
  Final_Decision: any
  Action: any
  ID: number
  Designation_Id: number
  Designation: string
  Stafftype: string
  team_composition: string
  tournament_Id: number
  tournament_name: string
  TenureType: string
  TenureTime: number
  Salary: number
  CurrencyType: number
  CurrencyRate: number
  Remarks: string
  Category: string
  Level: string
  venue: string,
  Total_Expenditure: number
}

export interface RequirementAdministrativeList {
  Sai_Comments: any
  Final_Decision: any
  Action: any
  ID: number
  Designation: string
  TenureType: string
  Date_of_Joining: string
  Contract_Expiry_Date: string
  Total_Days: number
  Salary: number
  Remarks: string
  Category: string,
  Total_Expenditure: number
}


export interface IGetCoachAndSupportStaff {
  Designation_Id: number
  Designation: string
  TenureType: string
  TenureTime: number
  Salary: number
  Total_Expenditure: number
  Currency_Name: string
  Level: string
  CurrencyRate: number
}
