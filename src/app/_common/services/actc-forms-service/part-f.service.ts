import { Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { HttpService } from "../../core-services/http.service";
import { IGetPartESectionOneAndTwo } from "./part-e.service";

@Injectable({
  providedIn: 'any',
})
export class PartFService {

  constructor(private _api: HttpService) { }
  //f-3
  GetDomesticCompetitionStructure(ACTC_ID: number): Observable<IGetDomesticCompetitionStructure> {
    return this._api.getACTC('PartF/Get_Domestic_Competition_Structure?ACTC_ID='+ACTC_ID)
  }

  Save_Domestic_Competition_Structure(user_id: number,ACTC_ID:number ,Domestic_Current_Status: Array<IDomesticCurrentStatu>, Competition_Add: Array<ICompetitionAdd>): Observable<any> {
    return this._api.postACTC('PartF/Save_Domestic_Competition_Structure', {
        "user_id": user_id,
        "actC_ID": ACTC_ID,
        "domestic_Comptetion": {
          Domestic_Current_Status,
          Competition_Add
        }
    })
  }

  //f-2
  Get_CoachRefree_DevelopmentPlan(year: number, ACTC_ID: number, planFor: string): Observable<IGetPartESectionOneAndTwo> {
    return this._api.getACTC('PartF/Get_CoachRefree_DevelopmentPlan?year=' + year + '&ACTC_ID=' + ACTC_ID + '&planfor=' + planFor)
  }

  Save_CoachRefree_DevelopmentPlan(user_id: number, year: number, planfor: string, ACTC_ID: number, sport_Id: number, developmentList: any, initiativePlannedList: any, upskillExposureList: any,): Observable<any> {
    return this._api.postACTC('PartF/Save_CoachRefree_DevelopmentPlan', {
      "actC_ID": ACTC_ID,
      "user_Id": user_id,
      "fin_Yr": year,
      "sport_Id": sport_Id,
      "planFor": planfor,
      "dev_Plan": {
        "upskilling_Exposurel_list": upskillExposureList,
        "initiatives_Planned_list": initiativePlannedList,
        "development_Status_list": developmentList
      }
    })
  }

}


export interface IGetDomesticCompetitionStructure {
  Domestic_Current_Status: IDomesticCurrentStatu[]
  Competition_Add: ICompetitionAdd[]
}

export interface IDomesticCurrentStatu {
  Id: number
  Competition_Id: number
  Competition_Name: string
  Age_Group: string
  Age_Category: string
  No_Of_States: number
  Start_Date: string
  End_Date: string
  Total_Days: number
  Venue: string
  Sport_Id: number
  year: number
}

export interface ICompetitionAdd {
  Id: number
  Competition_Id?: number
  Competition_Name: string
  Age_Group: string
  Sport_Id: number
  year: number
  Proposed_Expenditure: number
  FundingSource_Id: number
}
