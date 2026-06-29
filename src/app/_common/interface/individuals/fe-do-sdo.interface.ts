export interface examinationPartA {
  Do_Event_Details: DoEventDetail[]
  History_Of_Previous_Event: HistoryOfPreviousEvent[]
}

export interface DoEventDetail {
  Proposal_Id: number
  Event_Group: string
  Event_Category: string
  Event_Name: string
  Tournament_Organizer: string
  Importance_Of_Event: string
  Revised_Country_Id: number
  Revised_State_Id: number
  Revised_City_Id: number
  Revised_Location: string
  Revised_Countries_Composition: number
  Revised_Players_Composition: number
  Revised_From_Date: string
  Revised_To_Date: string
}

export interface HistoryOfPreviousEvent {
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

/*financial summary*/

export interface financialSummaryData {
  getageProposalRolewiseComments: any[]
  financialSummaries: FinancialSummary[]
}

export interface FinancialSummary {
  id: number
  proposal_Id: number
  batch_Id: number
  sponsorship: string
  expenditure_Head_Id: number
  expenditure_head_name: string
  budget_Head: string
  total_Participants: number
  no_Days: number
  sponsered_Participants: number
  govt_Spons_Participants: number
  currencyId: number
  currency_convRate: number
  currency_name: string
  remarks: string
  nsF_Expenditure_Amt: number
  nsF_Rate: number
  dO_Expenditure_Amt: number
  dO_Rate: number
  topS_Expenditure_Amt: any
  topS_Rate: any
  nsF_Id: number
}

export interface finSummarySave {
  id: number
  proposal_Id: number
  batch_id: number
  expenditure_head_id: number
  expenditure_Head_Name: string
  rate: number
  expenditure_amt: number
  sponsorship: number
  budget_Head: string
  nsF_ID: number
}


// fe do sdo examination of part b\
export interface examPartB {
  fe_Player_Teams: FePlayerTeam[]
  proposalRolewiseComments: ProposalRolewiseComment[]
}

export interface FePlayerTeam {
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
  event_Category: string
  event_Group: string
  rank_In_World: number
  from_Date: string
  to_Date: string
  target_Conclusion_Competition: string
  batch_Range: string
  sponsorship: number
  sponsorship_Name: string
  agency: number
  agency_Name: string
  no_foreign_Visit_Gov_Fund: number
  no_foreign_Visit_All_Other: number
  isFinalSubmit: boolean
}

export interface ProposalRolewiseComment {
  id: number
  proposal_Id: number
  role_id: number
  comments: string
}


/*final submit fe interface*/

export interface finalActionPopupData {
  proposalRolewiseComments: ProposalRolewiseComment[]
  proposalRoleWiseAmounts: ProposalRoleWiseAmount[]
}

export interface ProposalRolewiseComment {
  proposal_id: number
  statusId: number
  status_Name: string
  role_id: number
  role_name: string
  created_by: number
  user_display_name: string
  created_date: string
  comments: string
}

export interface ProposalRoleWiseAmount {
  player_sum: number
  role_id: number
}