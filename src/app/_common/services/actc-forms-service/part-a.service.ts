import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../../core-services/http.service';
import { IGetProposedCalendar } from '../../interface/actc-nsf/part-a.interface';

@Injectable({
  providedIn: 'any'
})
export class ACTCFormsPartAService {

  constructor(private _api: HttpService) { }

  //new architecture APIs for part A-1

  GetProposedCalendar(ACTC_ID: number): Observable<IGetProposedCalendar[]> {
    return this._api.getACTC("PartA/ACTC_GetProposedCalendar?ACTC_ID=" + ACTC_ID)
  }

  SaveProposedCalendar(user_id: number, proposedCalendar: any) {
    return this._api.postACTC("PartA/ACTC_SAVEProposedCalendar?user_id=" + user_id, { proposedCalendar })
  }
}


export interface IPartASection_1 {
  sporthistorydata: Sporthistorydata
  CompetionListList: CompetionListList[]
  DDCompetion: DDCompetion[]
}

export interface Sporthistorydata {
  isOG: boolean
  OGYear: number
  isAG: boolean
  AGYear: number
}

export interface CompetionListList {
  Id: number
  CompetitionId: number
  Competition: string
  sport_id: number
  sport_name: string
  Event: number
  Medal: number
  Remarks: string
}

export interface DDCompetion {
  CompetitionId: number
  Competition: string
}

export interface IGetPartASectionTwo {
  GoalsAndMilestonesList: IGoalsAndMilestonesList[]
  Target_StrategyList: ITargetStrategyList[]
  CompetetionPerformanceList: ICompetetionPerformanceList[]
  CompetionDD: DDCompetion[]
}

export interface IGoalsAndMilestonesList {
  Id: number
  CompetetionId: number
  tournament_name: string
  Category: string
  year: number
  SportId: number
  partcipation: number
  top16: number
  top8: number
  Medals: number
  Medals_At_Stake: number
}

export interface ITargetStrategyList {
  ID: number
  TS_Id: number
  TS_Name: string
  year: number
  SportId: number
  Remark: string
}

export interface ICompetetionPerformanceList {
  ID: number
  Tournament_Id: number
  tournament_name: string
  Category: string
  Level: string
  Place: string
  Country: string
  State: string
  City: string
  year: number
  SportId: number
  configuration: string
  GenderComposition: string
  Name: string
  Medal_Won: number
  Final_Rank: number
  World_Rank: number
  AsOn_Date: string
  Remarks: string
}


export interface IGetPartASectionSix {
  coachandsupportstafflist: Coachandsupportstafflist[]
  RequirementAdministrativeList: RequirementAdministrativeList[]
}

export interface Coachandsupportstafflist {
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
  venue: string
  Total_Expenditure: number
  ACTC_ID:number
}

export interface RequirementAdministrativeList {
  ID: number
  Designation: string
  TenureType: string
  Date_of_Joining: string
  Contract_Expiry_Date: string
  Total_Days: number
  Salary: number
  Remarks: string
  Category: string
  Total_Expenditure: number
  ACTC_ID:number
}



/**
 * @interface GetPartASectionFiveData 
 */

export interface IGetPartASectionFiveData {
  Selection_And_Preparation_Camp: ISelectionAndPreparationCamp[]
  International_Exposure: IInternationalExposure[]
  International_Competions_In_India: IInternationalCompetionsInIndum[]
  National_Championship: INationalChampionship[]
}

export interface IInternationalExposure {
  Id: number
  Category: string
  TeamComposition: string
  AgeCategory: number
  Tournament_Id: number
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
  ACTC_ID:number
}

export interface ISelectionAndPreparationCamp {
  Id: number
  PurposeOfCoachingCamp: string//
  Tournament_Id: number//
  TeamComposition: string//
  AgeCategory: number//
  year: number
  SportId: number
  NoOfPlayer: number//
  NoOfCoaches: number//
  NoOfSupportStaff: number//
  NameOfCenter: string//
  State: string//
  City: string//
  Dates_From: string//
  Dates_To: string//
  TotalNoOfParticipants: number//
  EstimatedExpenditure: number//
  Category: string
  place: string
  State_Id: Number
  City_Id: Number
  ACTC_ID:number
}

export interface IInternationalCompetionsInIndum {
  Id: number//
  NameOfCompetition: number//
  AgeCategory: number
  year: number
  SportId: number
  NoOfCountries: number
  NoOfAthletes: number
  NoOfPlayers: number
  NoOfCoaches: number
  NoOfSupportStaff: number
  NameOfCenter: string
  Dates_From: string
  Dates_To: string
  TotalDays: number
  IndianTeamTotal: number
  ProposedLastDateOfSubmission: number
  EstimatedExpenditure: number
  Remarks: string
  Category: string
  City: string
  State: string
  City_Id: number
  State_Id: number
  Tournament_Id: number
  ACTC_ID:number}

export interface INationalChampionship {
  Id: number//
  AgeCategory: number//
  year: number
  SportId: number//
  NameOfStatesAndUTs: string//
  NameOfCenter: string//
  State: string//
  City: string//
  City_Id: number
  Dates_From: string//
  Dates_To: string//
  EsimatedExpenditure: number//
  Remarks: string//
  Category: string//
  State_Id: number
  ACTC_ID:number
}


export interface IGetPartASection4 {
  ID: number
  TournamentId: number
  TournamentName: string
  Category: string
  Level: string
  year: number
  SportId: number
  State_participate: number
  Athlete_participate: number
  Best5: string
  Remarks: string
  Age_Category: string
  Center_Name: string
  State: number
  City: number
  From_Date: string
  To_Date: string
}
