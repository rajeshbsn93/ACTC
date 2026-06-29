export interface RevisedProposal {
    id: number
    proposal_Id: number
    age_Category: string
    age_Category_Id: any
    expected_Participated_States: string
    venue_Name: string
    venue_State: string
    venue_City: string
    venue_State_Id: any
    venue_City_Id: any
    from_Date: string
    to_Date: string
    total_Days: number
    estimated_Expenditure: number
    grant_Aid: string
    source_Of_Income: string
    createdBy: number
    createddate: string
}

export interface ProposedProposal {
    id: number
    nameOfStatesAndUTs: string
    ageCategory: number
    nameofCenter: string
    state_Id: number
    city_Id: number
    state: string
    city: string
    dates_From: string
    dates_To: string
    total_Days: number
    esimatedExpenditure: number
}
