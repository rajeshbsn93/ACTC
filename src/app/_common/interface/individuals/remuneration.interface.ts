  /*********************************************************************************************************************
   * Remuneration section -1 interfaces 
  **********************************************************************************************************************/


  export interface RemunerationForeignCoachSupportStaff {
    Designation_Id: number
    Tenure: number
    team_composition: string
    Designation: string
    Stafftype: string
    Event: string
    venue: string
    TenureType: string
    Estimated_Expenditure: number
  }



  export interface RemunerationHiringEmpanelmentProcess {
    hiring_Empanelment_Process: HiringEmpanelmentProcess[]
  }
  
  export interface HiringEmpanelmentProcess {
    id: number
    proposal_Id: number
    whether_Advertisement_Issued_Not: boolean
    designation_Id: number
    advertise_Upload_Date: string
    last_Date: string
    applications_Received: number
    applications_Upload: string
    shortlisted_Application: number
    scoring_Upload: string
    role_id: number
  }

  export   interface IRemunerationDesignation {
    Designation: string;
    Designation_Id: number;
  }