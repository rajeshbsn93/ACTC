import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpService } from '../../core-services/http.service';
import { IGetPartASectionFiveData, IGetPartASectionSix } from './part-a.service';

@Injectable({
  providedIn: 'any'
})
export class PartBService {

  constructor(private api: HttpService) { }

  GetSportsBriefIntroductionSenior(year: number, sportId: number): Observable<IGetSportsBriefIntroductionSenior> {
    return this.api.getACTC("PartB/Get_Sports_BrifIntroduction_Senior?year=" + year + "&sportId=" + sportId)
  }

  SaveSportsBriefIntroductionSenior(year: number, userId: number, sporthistorydata: any, CompetionListList: any) {
    return this.api.postACTC("PartB/Save_Sports_BrifIntroduction_Senior?year=" + year + "&user_id=" + userId, {
      sporthistorydata,
      CompetionListList: CompetionListList
    })
  }

  SaveOutStandingPerformance(userId: number, sportId: number, year: number, GoalsAndMilestonesList: any, Target_StrategyList: any, CompetetionPerformanceList: any) {
    return this.api.postACTC("PartB/Save_OutStandingPerformance?user_id=" + userId + "&sport=" + sportId + "&year=" + year, {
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

  GetPartBSectionOneData(year: number, sportId: number) {
    return this.api.getACTC("partB/GetPartBSection1?year=" + year + "&sportId=" + sportId)
  }

  getcommondata(year: number, sportId: number) {
    return this.api.getACTC("Common/GetComptetionDDByFilter?sport=" + sportId + "&year=" + year)
  }

  SavePartBectionOne(user_id: number, year: number, sportId: number, sporthistorydata: any, CompetionListList: any) {
    return this.api.postACTC("PartB/SavePartBSection1?user_id=" + user_id + "&year=" + year + "&sportId=" + sportId, {
      sporthistorydata,
      CompetionListList: CompetionListList
      // sporthistorydata: { ...formData.sporthistorydata[0] },
      // CompetionListList: [
      //   ...formData.CompetionListList
      // ]
    })
  }

  GetPartBSectionTwoData(year: number, sportId: number) {
    return this.api.getACTC("partB/GetPartBSection2?year=" + year + "&sportId=" + sportId)
  }

  SavePartBSectionTwo(user_id: number, year: number, sportId: number, formData: any) {
    return this.api.postACTC('PartB/SavePartBSection2?user_id=' + user_id + "&year=" + year + "&sportId=" + sportId,
      { CompetetionPerformanceList: formData }
    )
  }

  GetPartBSectionThreeData(year: number, sportId: number, category: string): Observable<IGetPartBSectionThreeData[]> {
    return this.api.getACTC("partB/GetPartBSection3?year=" + year + "&sportId=" + sportId + '&Category=' + category)
  }

  SavePartBSectionThree(user_id: number, year: number, sportId: number, formData: any,) {
    // JSON.parse(formData[0].State_Id) as number
    return this.api.postACTC('PartB/SavePartBSection3?user_id=' + user_id + "&year=" + year + "&sportId=" + sportId, [
      ...formData
    ])
  }

  GetPartBSectionFourData(year: number, sportId: number): Observable<IGetPartBSectionFourData> {
    return this.api.getACTC("PartB/GetPartBSection4?year=" + year + "&sportId=" + sportId)
  }

  SavePartBSectionFour(user_id: number, year: number, sportId: number, formData: any,) {
    console.log(formData);
    return this.api.postACTC('PartB/SavePartBSection4?user_id=' + user_id + "&year=" + year + "&sport=" + sportId,
      formData)
  }



  //new architecture APIs for part B

  // B-1
  Get_Sports_BrifIntroduction_Senior(ACTC_ID: number): Observable<any> {
    return this.api.getACTC('PartB/Get_Sports_BrifIntroduction_Senior?ACTC_ID=' + ACTC_ID)
  }

  Save_Sports_BrifIntroduction_Senior(year: number, userId: number, sporthistorydata: any, CompetionListList: any) {
    return this.api.postACTC("PartB/Save_Sports_BrifIntroduction_Senior?year=" + year + "&user_id=" + userId, {
      sporthistorydata,
      CompetionListList: CompetionListList
    })
  }

  // B-02
  GetOutStandingPerformance(year: number, sportId: number, ACTC_ID: number): Observable<IGetOutStandingPerformance> {
    return this.api.getACTC('PartB/Get_OutStandingPerformance?year=' + year + '&sportId=' + sportId + '&ACTC_ID=' + ACTC_ID)
  }

  Save_OutStandingPerformance(userId: number, sportId: number, year: number, ACTC_ID: number, GoalsAndMilestonesList: any, Target_StrategyList: any, CompetetionPerformanceList: any, Competetion_Acheivment: any) {
    return this.api.postACTC('PartB/Save_OutStandingPerformance?user_id=' + userId + '&sport=' + sportId + '&year=' + year + '&ACTC_ID=' + ACTC_ID, {
      GoalsAndMilestonesList: [
        ...GoalsAndMilestonesList
      ],
      Target_StrategyList: [
        ...Target_StrategyList
      ],
      CompetetionPerformanceList: [
        ...CompetetionPerformanceList
      ],
      Competetion_Acheivment: [
        ...Competetion_Acheivment
      ]
    })
  }

  // B-03  
  GetBriefReportNationalChampionSenior(ACTC_ID: number, category: string): Observable<IGetBriefReportNationalChampionSenior[]> {
    return this.api.getACTC('PartB/Get_BriefReport_NationalChampion_Senior?ACTC_ID=' + ACTC_ID + '&Category=' + category)
  }

  SaveBriefReportNationalChampionSenior(userId: number, year: number, sportId: number, ACTC_ID: number, Competitions_organized: any) {
    return this.api.postACTC('PartB/Save_BriefReport_NationalChampion_Senior?user_id=' + userId + '&year=' + year + '&sportId=' + sportId + '&ACTC_ID=' + ACTC_ID, [
      ...Competitions_organized
    ])
  }

  // B-04
  Get_ACTC_Senior(ACTC_ID: number): Observable<IGetPartASectionFiveData> {
    return this.api.getACTC('PartB/Get_ACTC_Senior?ACTC_ID=' + ACTC_ID)
  }

  Save_ACTC_Senior(user_id: number, sport: number, year: number, ACTC_ID: number, Selection_And_Preparation_Camp: any, International_Exposure: any, International_Competions_In_India: any, National_Championship: any) {
    return this.api.postACTC('PartB/Save_ACTC_Senior?user_id=' + user_id + '&sport=' + sport + '&year=' + year + '&ACTC_ID=' + ACTC_ID, {
      Selection_And_Preparation_Camp,
      International_Exposure,
      International_Competions_In_India,
      National_Championship
    })
  }

  // part B-5
  Get_CoachSupportStaff_Senior(ACTC_ID: number): Observable<IGetPartASectionSix> {
    return this.api.getACTC('PartB/Get_CoachSupportStaff_Senior?ACTC_ID=' + ACTC_ID)
  }

  Save_CoachSupportStaff_Senior(user_id: number, sportId: number, year: number, category: string, ACTC_ID: number, coachArr: any, adminArr: any): Observable<any> {
    return this.api.postACTC('PartB/Save_CoachSupportStaff_Senior?user_id=' + user_id + '&sport=' + sportId + '&year=' + year + '&category=' + category + '&ACTC_ID=' + ACTC_ID, {
      coachandsupportstafflist: [
        ...coachArr
      ],
      RequirementAdministrativeList: [
        ...adminArr
      ]
    })
  }

  // part B-6
  Get_Sport_Equipments(ACTC_ID: number, category: string) {
    return this.api.getACTC('PartB/Get_Sport_Equipments?ACTC_ID=' + ACTC_ID + '&Category=' + category)
  }

  Save_Sport_Equipments(user_id: number, year: number, sportId: any, category: string, ACTC_ID: number, formData: any) {
    return this.api.postACTC('PartB/Save_Sport_Equipments?user_id=' + user_id + '&year=' + year + '&sportId=' + sportId + '&Category=' + category + '&ACTC_ID=' + ACTC_ID, [...formData])
  }
}

export interface IGetPartBSectionFourData {
  International_Exposure: IInternationalExposure[]
  Selection_And_Preparation_Camp: ISelectionAndPreparationCamp[]
  International_Competions_In_India: IInternationalCompetionsInIndia[]
  National_Championship: INationalChampionship[]
}

export interface IInternationalExposure {
  Id: number
  Category: string
  TeamComposition: string
  AgeCategory: number
  Tournament_Id: number
  NoOfCountries: number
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
  NoOfPlayersExpected: number
  Purpose: string,
  ACTC_ID: number
}

export interface ISelectionAndPreparationCamp {
  Id: number
  PurposeOfCoachingCamp: string
  Tournament_Id: number
  TeamComposition: string
  AgeCategory: number
  year: number
  SportId: number
  NoOfPlayer: number
  NoOfCoaches: number
  NoOfSupportStaff: number
  NameOfCenter: string
  State: string
  State_Id: number
  City: string
  Dates_From: string
  Dates_To: string
  TotalNoOfParticipants: number
  EstimatedExpenditure: number
  Category: string
  City_Id: string
  ACTC_ID: number
}

export interface IInternationalCompetionsInIndia {
  Id: number
  Tournament_Id: number
  AgeCategory: number
  year: number
  SportId: number
  NoOfCountries: number
  NoOfAthletes: number
  NoOfPlayers: number
  NoOfCoaches: number
  NoOfSupportStaff: number
  NameOfCenter: string
  // NameOfCompetition:string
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
  ACTC_ID: number
}

export interface INationalChampionship {
  Id: number
  AgeCategory: number
  year: number
  SportId: number
  NameOfStatesAndUTs: string
  NameOfCenter: string
  State: string
  City: string
  Dates_From: string
  Dates_To: string
  EsimatedExpenditure: number
  Remarks: string
  Category: string
  City_Id: number
  State_Id: number
  ACTC_ID: number
}

export interface IGetPartBSectionThreeData {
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
  State_Id: number
  State: string
  City: string
  City_Id: number
  From_Date: string
  To_Date: string,
  ACTC_ID: number
}




export interface IGetSportsBriefIntroductionSenior {
  sporthistorydata: ISporthistorydata
  CompetionListList: ICompetionListList[]
}

export interface ISporthistorydata {
  isOG: boolean
  OGYear: number
  isAG: boolean
  AGYear: number
}

export interface ICompetionListList {
  Id: number
  CompetitionId: number
  Competition: string
  sport_id: number
  sport_name: string
  Event: number
  Medal: number
  Remarks: string
  Category: string
  ACTC_ID: number
}



export interface IGetOutStandingPerformance {
  Competetion_Acheivment: any;
  GoalsAndMilestonesList: IGoalsAndMilestonesList[]
  Target_StrategyList: ITargetStrategyList[]
  CompetetionPerformanceList: ICompetetionPerformanceList[]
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
  Medal_Won: string
  Final_Rank: number
  World_Rank: number
  AsOn_Date: number
  Remarks: string
  Age_Category: string
  actC_Id: number
}



export interface IGetBriefReportNationalChampionSenior {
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
  State_Id: number
  City_Id: number
  city: string
  State: string
  From_Date: string
  To_Date: string
}

export interface IplanedGoalAndMilestoneLast4Year {
  Id: number
  Comptetion_Id: number
  Comptetion_Name: string
  Year: number
  FinYr: number
  Sport_Id: number
  Category: string
  Participation: number
  Medals: number
}

export interface ICompetitionDetailAndEventDD {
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
  State_Id: number
  City_Id: number
  city: string
  From_Date: string
  To_Date: string
  State: string
  actC_Id: number
}