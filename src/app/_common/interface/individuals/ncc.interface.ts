
/**
 * Camp Detail Interface 
 */

import { ICommonForDD } from "../../services/actc-forms-service/common-forms.service"

export interface CampDetails {
  IndividualModificationDetails: IndividualModificationDetail[]
  IndividualNCCForignVisit: IndividualNccforignVisit[]
}

export interface IndividualModificationDetail {
  Id: number
  Individual_Id: number
  Proposal_Id: number
  Tournament_Id: number
  tournament_name: string
  Purpose: string
  Is_Venue_Modified: boolean
  Proposed_State_Id: number
  Proposed_State_name: string
  Proposed_City_Id: number
  Proposed_City_name: string
  Proposed_city_type: string
  Revised_city_type: string
  Is_Date_Modified: boolean
  Revised_State_Id: number
  Revised_City_Id: number
  Proposed_From_Date: string
  Proposed_To_Date: string
  Revised_From_Date: string
  Revised_To_Date: string
  Macrocycle_Phase: string
  Venue_Reason: string
  Date_Reason: string
  Is_Team_Modified: boolean
  Submitted_By: number
  Role_id: number
  Proposed_Team: number
  Revised_Team_Composition: number
  Team_Reason: string
  Document: string
  Comments: string
}

export interface IndividualNccforignVisit {
  Id: number
  Proposal_Id: number
  Event_Name: string
  From_Date: string
  To_Date: string
  Event_Venue: string
  Male_Player: number
  Female_Player: number
  Coach_SupportStaff: number
}

/**
 * Individual Tournamnet EventGroup interface
 */

export interface Individual_Tournamnet_EventGroup {
  tournament_id: number
  tournament_name: string
  purposeOfCoachingCamp: string
  venue_city: number
  venue_country: number
  state_id: number
  city_type: string
  country_name: string
  venue_place: string
  dates_From: string
  dates_To: string
  totalNoOfParticipants: number
  city_name: string
  state_name: string
}

export interface CampDetailsAllData {
  campDetail: CampDetails,
  individualEventGroup: Individual_Tournamnet_EventGroup[]
  stateDD: StateCountryDD[]
}

export interface StateCountryDD {
  id: number,
  name: string
}

/**
 * Ncc01FormGroup
 */
export interface Ncc01FormGroup {
  competitionDetails : IndividualModificationDetail,
  eventModification: IndividualModificationDetail,
  foreignVisits: IndividualNccforignVisit,
  justifications:IndividualModificationDetail

}

export enum Ncc01FormEnum {
  competitionDetails = "competitionDetails",
  eventModification = "eventModification",
  foreignVisits = "foreignVisits",
  justifications = "justifications",
}

export interface SaveNcc01{
  IndividualModification:IndividualModificationDetail[]
  IndividualNCCForignVisit:IndividualNccforignVisit[]
}


/******************************************************************************************************************
 * TEAM DETAILS NCC section - 02
 ******************************************************************************************************************/

export interface TeamDetails {
  Individial_NCC_Player_Details: IndividialNccPlayerDetail[]
  Individual_NCC_High_Ranking_Player: IndividualNccHighRankingPlayer[]
  Individual_NCC_Coach_And_Support_Staff: IndividualNccCoachAndSupportStaff[]
  Individual_NCC_Team_Mapping: IndividualNccTeamMapping[]
  // Event: Event
}

export type IndividialNccPlayerDetailType = "player_detail_id" | "a"
export interface IndividialNccPlayerDetail {
  Id: number
  Proposal_Id: number
  player_detail_id: number
  first_name: string
  gender: string
  aadhar_number: string
  Present_Age: number
  Event_Category: string
  Event_Group: string
  Calender_Year: number
  Rank_In_India: number
  Rank_In_World: number
  From_Date: string
  TO_DATE: string
  Batch_Range: string
  kitd_unique_id:string
  Target_Conclusion_Competition:string
  isFinalSubmit:boolean
}

export interface IndividualNccHighRankingPlayer {
  Id: number
  Proposal_Id: number
  player_detail_id: number
  first_name: string
  gender: string
  aadhar_number: string
  Present_Age: number
  Calender_Year: number
  Rank_In_India: number
  Rank_In_World: number
  Reason_Not_Including:string
  kitd_unique_id: string
}

export interface IndividualNccCoachAndSupportStaff {
  Id: number
  Proposal_Id: number
  official_detail_id: number
  first_name: string
  gender: string
  aadhar_number: string
  Present_Age: number
  Category: string
  From_Date: string
  TO_DATE: string
  Working_Players: number
  Comments: string
  Batch_Range: string,
  kitd_unique_id:string
}

export interface IndividualNccTeamMapping {
  Id: number
  Proposal_Id: number
  player_detail_id: number
  player_name?: string
  Coach_Detail_Id: string
  coach_name: string
  Support_Staff_Id: string
  ss_name: string
  Comments: string
  Submitted_By: number
  Role_Id: number
}

export interface Event{
  Event_Id:number,
  Event_name:string
}

export interface CoachSupportStaffDD{
  id:string|number,
  name:string
}


/*******************************************************************************************************************
 * NCC section - 03
********************************************************************************************************************/


/*******************************************************
 * Get_Batch_No
 *******************************************************/
export interface Get_Batch_No {
  batch_No: string
  batch_Id: number
  batchType: string
}

export interface Ncc03Data{
  batch:Get_Batch_No[]
}

/*************************************************
 IndividualNccExpenditureDetail
**************************************************/
export interface IndividualNccExpenditureDetail {
  player_Expenditure_Heads: PlayerExpenditureHead[]
  coach_Expenditure_Heads: CoachExpenditureHead[]
  remuneration_Coach_Staff: RemunerationCoachStaff[]
  travelDetails: TravelDetail[]
}

export interface PlayerExpenditureHead {
  id: number
  proposal_Id: number
  expenditure_id: number
  expenditure_name: string
  batch_id: number
  total_Player: number
  total_Days: number
  rate: number
  expenditure_Amount: number
  remarks: string
  priceMaxRange: number
}

export interface RemunerationCoachStaff {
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
  role_id: number
  remark:string
}

export interface TravelDetail {
  id: number
  proposal_Id: number
  player_Detail_id: number
  player_name: string
  agency_Id: number
  agency_Name: string
  sector: string
  role_Id: number,
  player_role_id:number,
  playerType: string
}

export interface CoachExpenditureHead extends PlayerExpenditureHead {
  total_Coach: number
}

export interface StakeholderDD extends ICommonForDD {
  type:string
}
