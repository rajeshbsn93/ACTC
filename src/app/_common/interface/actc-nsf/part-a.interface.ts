/*part A01 */
export interface DetailList {
    OfficialDetailsList: OfficialDetailsList[]
  }
  
  export interface OfficialDetailsList {
    Id: number
    Name: string
    Designation: string
    EmailId: string
    MobileNo: string
    OfficeNo: string
    Remarks: string
    sportId: number
    Fin_Year: number
  }
  
  export interface IGetProposedCalendar {
    id: number
    eventGroup: string
    year: string
    particulars: string
    venue: string
    basis_Of_Selection: string
    ageGroup_Id: number
  }