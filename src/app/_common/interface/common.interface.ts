export interface IRouteDataFromManageACTC {
  actionYear: number
  actC_Id: number
  federation_Id: number
}

export interface IUserCredentials {
  email_id: any
  isOtpValidated: boolean
  isPasswordValidated: boolean
  isStakeHolder: boolean
  isSuperAdminn: boolean
  login_password: any
  name: string
  role_id: number
  role_name: string
  token: string
  totalUser: any
  user_id: number
  user_name: string
  sportId: number
  sport_Name: string,
  fed_Id: number
}

export interface IGetFormList {
  formList: IFormList[]
  formCategories: IFormCategory[]
}

export interface IFormList {
  form_Id: number
  formName: string
  formDesc: string
  categoryId: number
  categoryName: string
  sortOrder: number
  isfilledby_nsf: boolean
}

export interface IFormCategory {
  category_Id: number
  category_Name: string
  is_Eanble: boolean
  imgSrc: string
}

export interface GetTOPSNCOEDD {
  id: number
  name: string
  type: string
}

export interface IProposalRouteData {
  Proposal_Id: number
  year: number,
  Individual_Id: number
}

export type IndividualStatus = IndividualStatusMasterDD[]

export interface IndividualStatusMasterDD {
  status_Name: string
  status_id: number
}
