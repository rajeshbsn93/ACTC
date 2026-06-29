import { FormArray } from "@angular/forms"
import { ICommonForDD } from "../../services/actc-forms-service/common-forms.service"

  /*********************************************************************************************************************
   * FE section -2 interfaces 
  **********************************************************************************************************************/

export interface IFETeamDetail {
  Individial_FE_Player_Details: any[]
  Individual_FE_High_Ranking_Player: any[]
  Individual_FE_Coach_And_Support_Staff: any[]
  Individual_FE_Team_Mapping: any[]
  Event: FE_Event[]}

export interface Fe02Form {
  individial_FE_Player_Details: FormArray,
  individual_FE_High_Ranking_Player: FormArray,
  individual_FE_Coach_And_Support_Staff: FormArray,
  individual_FE_Team_Mapping: FormArray
}

export interface IFePlayerDetail {
  id: number
  proposal_Id: number
  player_detail_id: number
  kitd_unique_id: string
  first_name: string
  gender: string
  aadhar_number: string
  present_Age: number
  calender_Year: number
  rank_In_India: number
  event_Id: number
  tournament_name: string
  Tournament_Id: number
  rank_In_World: number
  from_Date: string
  To_Date: string
  target_Conclusion_Competition: string
  batch_Range: string
  sponsorship: string
  agency: string
  no_foreign_Visit_Gov_Fund: number
  no_foreign_Visit_All_Other: number,
  Event_Group:string,
  Event_Category:string
}

export interface IFeHighRankingPlayer {
  id: number
  proposal_Id: number
  player_detail_id: number
  kitd_unique_id: string
  first_name: string
  gender: string
  aadhar_number: any
  present_Age: number
  calender_Year: number
  rank_In_India: number
  rank_In_World: number
  reason_Not_Including: string
  comments: any
}

export interface IFeCoachAndSupportStaff {
  id: number
  proposal_Id: number
  official_detail_id: number
  kitd_unique_id: string
  first_name: string
  gender: string
  aadhar_number: string
  present_Age: number
  category: string
  from_Date: string
  to_DATE: string
  working_Players: number
  comments: string
  batch_Range: string
  sponsorship: any
  Designation_Id:any
}

export interface IFeTeamMapping {
  id: number
  proposal_Id: number
  player_detail_id: string
  player_name: string
  coach_Detail_Id: string
  coach_name: string
  support_Staff_Id: string
  ss_name: string
  comments: string
  submitted_By: number
  role_Id: any
}

export interface FE_Event {
  event_Id: number
  event_Name: string
}

export interface IPlayerInfos {
  nsrS_ID: string
  name: string
  aadhar_number: string
  present_Age: number
  gender: string
  player_detail_id: number
}

export interface ICoachInfo {
  official_detail_id: number
  nsrS_ID: string
  name: string
  aadhar_number: string
  present_Age: number
  gender: string
}

  /*********************************************************************************************************************
   * FE section -3 interfaces 
  **********************************************************************************************************************/

  export interface Fe03Form {
    playersDefaultHeadExpen: FormArray,
    playersOtherHeadExpen: FormArray,
    coachDefaultHeadExpen: FormArray
    coachOtherHeadExpen: FormArray,
    remunerationCoachSS: FormArray,
    travelDetails: FormArray,
}

export interface FeExpenseDetail {
  playerExpenses: fePlayerExpense[]
  remuneration_CoachStaff: feRemunerationCoachStaff[]
  travel_Details: feTravelDetail[]
  coachSSExpenses: feCoachSsexpense[]
}

export type GetFeCoachSSExpense = feCoachSsexpense[]


export interface fePlayerExpense {
  sponsorshipId: number
  id: number
  expenditure_id: number
  expenditure_name: string
  proposal_Id: number
  batch_Id: number
  sponseredPlayer: number
  nonSponseredPlayer: number
  total_Player: any
  total_Days: any
  rate: number
  expenditure_Amount: any
  remarks: any
  role_Id: number
  priceMaxRange: number
  currencyId:number
  currency_convRate:number
  isEditable:boolean
}

export interface feRemunerationCoachStaff {
  id: number
  proposal_Id: number
  category: string
  designation: number
  employment_Type: string
  coach_Detail_Id: number
  ki_Id: string
  name: string
  no_Days: number
  rate: number
  total_Amount: number
  remark: string
  role_Id: number
}

export interface feTravelDetail {
  id: number
  proposal_Id: number
  player_Detail_id: number
  player_Name: string
  agency_Id: number
  agency_Name: string
  sector: string
  role_Id: number
  player_role_id: number
  playerType: string
  from_Date: string
  to_Date: string
}

export interface feCoachSsexpense {
  sponsorshipId: number
  id: number
  expenditure_id: number
  expenditure_name: string
  proposal_Id: any
  batch_Id: number
  sponseredCoach: number
  nonSponseredCoach: number
  total_Days: number
  rate: number
  expenditure_Amount: number
  currencyId: number
  currency_convRate: number
  remarks: any
  role_Id: number
  priceMaxRange: number
  total_Coach:number
}

export interface categoryDDArr  {
  id: number
  name: string
  type:string
}



/*********************************************************************************************************************
 * FE Section-01 
 **********************************************************************************************************************/
export interface IFESectionOneDetail {
  Individial_Fe_Camp_Details: any[]
  Individual_Fe_Event_Modification: any[]
  Individial_FE_History_Of_Previous_Event: any[]
}

export interface IFEIndividial_Fe_Camp_Details {
  id: number
  proposal_Id: number
  Event_Group: string
  Event_Category: string
  Event_Name: string
  Tournament_Organizer: string
  Is_Event_Sponsored: boolean
  Name_of_Sponsor: string
  Brochure: string
  Importance_Of_Event: string
  Submitted_By: number
  Role_id: number
}

export interface IFEIndividual_Fe_Event_Modification {
  id: number
  proposal_Id: number
  Is_Venue_Modified: boolean
  Revised_State_Id: number
  Revised_City_Id: any
  Revised_Location: any
  Revised_Country_Id:number
  Proposed_State_Id: number
  Proposed_City_Id: number
  Proposed_City_name: string
  Proposed_State_name: string
  Proposed_Country_name: string
  Proposed_Location: string
  Is_Date_Modified: boolean
  Revised_From_Date: string
  Revised_To_Date: string
  Proposed_From_Date: string
  Proposed_To_Date: string
  Is_Participants_Modified: boolean
  Proposed_Countries_Participants: number
  Proposed_Players_Participants: number
  Revised_Countries_Composition: number
  Revised_Players_Composition: number
  Submitted_By: number
  Role_id: number
}

export interface IFEHistory_Of_Previous_Event {

  id: number
  proposal_Id: number
  Held_At_Place_Country: string
  Month_Year: string
  Male_Participants: number
  Female_Participants: number
  Bronze_Medals_Won: number
  Silver_Medals_won: number
  Gold_Medals_won: number
  Submitted_By: number
  Role_id: number
}

export interface GetBudgetDetail {
  approved_FE_budget: number
  actc_approved_budget: number
  expendiuter_as_on_date: number
  expendiuter_under_head: number
}