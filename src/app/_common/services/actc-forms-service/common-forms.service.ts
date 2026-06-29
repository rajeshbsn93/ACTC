import { Injectable, inject } from '@angular/core';
import { FormArray } from '@angular/forms';
import { Observable, shareReplay } from 'rxjs';
import { HttpService } from '../../core-services/http.service';
import { DatePipe } from '@angular/common';
import differenceInHours from 'date-fns/differenceInHours';
import { HttpClient } from '@angular/common/http';
import { environment2 } from 'src/environments/environment';
import { IndividualStatusMasterDD } from '../../interface/common.interface';

@Injectable({
  providedIn: 'any',
})
export class CommonFormsService {
  private _http = inject(HttpClient);
  private url = environment2.apiEndPoint;

  constructor(private _api: HttpService, private _datePipe: DatePipe) { }

  readonly getAgencyMaster$ = this.Individual_Agency_MasterDD();
  private Individual_Agency_MasterDD(): Observable<Individual_Agency_MasterDD[]> {
    // return this._api.getACTC("Common/Individual_Agency_MasterDD")
    return this._http.get<Individual_Agency_MasterDD[]>(`${this.url}Common/Individual_Agency_MasterDD`).pipe(shareReplay(1));
  }

  Individual_Sponsorship_Master(): Observable<sponsorship[]> {
    return this._api.getACTC('Common/Individual_Sponsorship_Master')
  }

  GetPlayerInfo(userId: string | number, kitd: string | number): Observable<GetPlayerInfo[]> {
    return this._api.getACTC("Individual_NCC/Get_Player_Info?user_id=" + userId + "&kitd_unique_id=" + kitd)
  }

  GetCoachSupportStaffInfo(user_id: number | string, kitd_unique_id: number | string, userType?: string): Observable<GetCoachSupportStaffInfo[]> {
    return this._api.getACTC('Individual_NCC/Get_Coach_SupportStaff_Info?user_id=' + user_id + '&kitd_unique_id=' + kitd_unique_id + '&userType=' + userType)
  }

  MinMaxDate(formArrayName: FormArray, formControlName: string, index: number) {
    return formArrayName.controls[index].get(formControlName)?.value
  }

  DateDifference(fromDate: any, toDate: any) {
    if (fromDate == "" || toDate == "") {
      return ""
    } else {
      return Math.floor(differenceInHours(new Date(toDate), new Date(fromDate)) / 24) | 0
    }
  }

  GetPreviousYears(numberOfPreviousYears: number) {
    let dateArr: Array<any> = []
    const presentDate = new Date()
    for (let i = 0; i < numberOfPreviousYears; i++) {
      dateArr.push(presentDate.getFullYear() - i)
    }
    return dateArr
  }


  GetDifferenceBetweenTwoDates(formArray: FormArray, index: any, fromFormControlName: string, toFormControlName: string) {
    const fromDate = new Date(formArray.controls[index].get(fromFormControlName)?.value);
    const toDate = new Date(formArray.controls[index].get(toFormControlName)?.value);
    const Time = toDate.getTime() - fromDate.getTime();
    const Days = Time / (1000 * 3600 * 24);
    return Days + 1;
  }

  ConvertStringToCalendarDateFormat(date: any) {
    let result = this._datePipe.transform(date, "yyyy-MM-dd")
    return result

  }

  /**
   * 
   * @param data @type string
   * @returns array of @type int
   */
  ConvertStringToArrayOfInt(data: string | undefined) {
    return data != undefined ? data?.split(',').map(Number) : []
  }


  IsNullOrEmpty(...data: Array<any>) {
    let response: Array<boolean> = []

    for (let x of data) {
      if (x == null || Object.keys(x).length == 0 || x.length == 0) response.push(true)
      else response.push(false)
    }
    return response.find(x => x)
  }

  convertDateIntoString(date: any) {
    let result = this._datePipe.transform(date, "dd-MM-yyyy")
    return result
  }

  ConvertStringToArray(data: any) {
    let a = data.split(',')
    console.log(a)
  }

  CapitalizeFirstLetterOfString(data: string | any) {
    let result = data?.toLowerCase()
    return (result != ("" || null || undefined || " ")) ? result?.charAt(0).toUpperCase() + result?.slice(1) : ""
  }

  DisableWhenFormIsInvalid(formArry: FormArray) { return (formArry.status == "INVALID") ? true : false }

  ToggleSectionTemplate(data: IFormList, formList: IFormList[]) {

    let index: number = formList.indexOf(data, 0)

    let presentIsFilledNsf = data.isfilledby_nsf
    let previousIsFilledNsf
    if (index == 0) {
      previousIsFilledNsf = formList[formList.length - 1].isfilledby_nsf
    } else {
      previousIsFilledNsf = formList[index - 1].isfilledby_nsf
    }

    if (data.sortOrder == 1) {
      return data.formName
    }

    if (!presentIsFilledNsf && !previousIsFilledNsf) {
      return ''
    } else {
      return data.formName
    }
  }


  ToggleCategories(data: any, formCategories: IFormCategory[]) {
    let categoriesIndex = formCategories.indexOf(data, 0)
    let presentIsFilledNsf = data.is_Eanble
    let previousIsFilledNsf
    if (categoriesIndex == 0) {
      previousIsFilledNsf = formCategories[formCategories.length - 1].is_Eanble
    } else {
      previousIsFilledNsf = formCategories[categoriesIndex - 1].is_Eanble
    }

    if (!presentIsFilledNsf && !previousIsFilledNsf) {
      return ''
    } else {
      return data.category_Id
    }
  }

  GetFormList(formId: number, ACTC_ID: number): Observable<IGetFormList> {
    return this._api.getACTC('Common/FormList?id=' + formId + '&ACTC_ID=' + ACTC_ID);
  }

  GetEquipmentList(ACTC_ID: number) {
    return this._api.getACTC('Common/GetEquipmentDD?ACTC_ID=' + ACTC_ID);
  }

  GetCurrencyList(): Observable<ICurrencyDD[]> {
    return this._api.getACTC('Common/GetCurrencytDD');
  }

  GetTOPSNCOEDD(ACTC_ID: number): Observable<any> {
    return this._api.getACTC('Common/GetTOPSNCOEDD?ACTC_ID=' + ACTC_ID);
  }

  readonly getStateDD$ = this.GetStateDD()
  private GetStateDD(): Observable<IStateDD[]> {
    return this._http.get<IStateDD[]>(`${this.url}Common/GetStateDD`).pipe(shareReplay())
    // return this._api.getACTC("Common/GetStateDD");
  }

  // get country list
  GetCountryDD(nationalORinternational: string): Observable<any> {
    return this._api.getACTC("Common/GetCountryDD?Type=" + nationalORinternational);
  }

  GetStateByCountryDD(Country_Id: number) {
    return this._api.getACTC("Common/GetStateByCountryDD?Country_Id=" + Country_Id);
  }
  // get city list
  // GetCityByStateDD(State_Id: number) {
  //   return this._api.getACTC('Common/GetStateByCountryDD?Country_Id=' + State_Id)
  // }

  GetCityByStateId(State_Id: number | unknown): Observable<GetCityByStateDD[]> {
    return this._api.getACTC('Common/GetCityByStateDD?State_Id=' + State_Id);
  }

  //Tournament_Id == competetionId. 
  // GetEventDD(sportId:number,competetionId:number):Observable<IStateDD[]>{
  //   return this._api.getACTC("Common/GetEventDD?sport=" + sportId + "&Tournament_Id=" + competetionId)
  // }
  GetEvent(sportId: number): Observable<IStateDD[]> {
    return this._api.getACTC("Common/GetEventDD?sport=" + sportId);
  }
  /**
   * @param staffType of type string
   * @return array of object of type {id:number,name:string}
   */
  GetStakeholderDesignationDD(staffType: string): Observable<any> {
    return this._api.getACTC("Common/getStakeholderDesignationDD?Stakeholder=" + staffType);
  }

  /**
   * 
   * @param sportId 
   * @param year 
   * @param category 
   * @param level 
   * @returns array of objects of type {"competitionId": number,"competition":string}
   */
  GetComptetionDDByFilter(ACTC_ID: number, year: number, category: string, level: string, isAgOg?: boolean): Observable<ICompetetionDD[]> {
    return <any>this._api.getACTC("Common/GetComptetionByFilter?ACTC_ID=" + ACTC_ID + "&year=" + year + "&category=" + category + "&level=" + level + "&Is_AgOgCg=" + isAgOg);
  }


  GetComptetionByFilterLast2Year(ACTC_ID: number, year: number, category: string, level: string): Observable<ICompetetionDD[]> {
    return this._api.getACTC("Common/GetComptetionByFilter_Last2Year?ACTC_ID=" + ACTC_ID + "&year=" + year + "&category=" + category + "&level=" + level);
  }

  GetCompetitionList(ACTC_ID: number, category: string, tournament_level: string, year: number): Observable<IGetCompetitionList[]> {
    return this._api.getACTC("Common/GetCompetitionList?ACTC_ID=" + ACTC_ID + "&age_category=" + category + "&tournament_level=" + tournament_level + "&year=" + year);
  }

  GetAthletebyNSRSId(kitID: string, Fed_Id: number, gender: string) {
    return this._api.getACTC('Common/GetAthletebyNSRSId?kitd_unique_id=' + kitID + '&Fed_Id=' + Fed_Id + '&gender=' + gender);
  }

  GetCoachbyNSRSId(kitd: string | number): Observable<GetCoachbyNSRSId[]> {
    return this._api.getACTC("Common/GetCoachbyNSRSId?kitd_unique_id=" + kitd);
  }

  GetComptetionDetails(competitionId: number): Observable<IGetComptetionDetails> {
    return this._api.getACTC("Common/GetComptetionDetails?Id=" + competitionId);
  }

  readonly getAgeDD$ = this.GetAgeGroupDD();
  private GetAgeGroupDD(): Observable<IAgeCategoryDD[]> {
    return this._http.get<IAgeCategoryDD[]>(`${this.url}Common/GetAgeGroupDD`).pipe(shareReplay(1))
    // return this._api.getACTC("Common/GetAgeGroupDD");
  }

  //service for submit final form in lats part (F-3)
  SubmitByNSF(user_id: number, year: number, sportId: number, role_id: number) {
    return this._api.postACTC("FormSubmit/SubmitForm?user_id=" + user_id + "&year=" + year + "&sportId=" + sportId + "&role_id=" + role_id, {});
  }

  //common service for all sub component for check if the form is editable or not (CURD)
  FormSubmitFlowStatus(user_id: number, ACTC_ID: number, role_id: number): Observable<any> {
    return this._api.getACTC('FormSubmit/FlowStatus?user_id=' + user_id + '&ACTC_ID=' + ACTC_ID + '&role_id=' + role_id);
  }


  GetACTCList(Role_Id: number, User_Id: number): Observable<IGetACTCList[]> {
    return this._api.getACTC('Common/GetACTCList?Role_Id=' + Role_Id + '&User_Id=' + User_Id);
  }

  GetACTCList_for_Management(Role_Id: number): Observable<GetACTCList_for_Management[]> {
    return this._api.getACTC("Common/GetACTCList_for_Management?Role_Id=" + Role_Id);
  }

  SaveFormStatus(FormId: number, Fin_Yr: number, SportId: number, ACTC_ID: number): Observable<any> {
    return this._api.getACTC('Common/SaveFormStatus?FormId=' + FormId + '&Fin_Yr=' + Fin_Yr + '&SportId=' + SportId + '&ACTC_ID=' + ACTC_ID);
  }

  ACTCGetOfficialStatus(ACTC_ID: number) {
    return this._api.getACTC('Common/ACTC_Get_OfficialStatus?ACTC_ID=' + ACTC_ID);
  }

  readonly getCurrencyType = this.GetCurrencyListShareReplay()
  private GetCurrencyListShareReplay(): Observable<ICurrencyDD[]> {
    return this._http.get<ICurrencyDD[]>(`${this.url}Common/GetCurrencytDD`).pipe(shareReplay(1));
  }

  /* fe final submit dropdown data*/
  IndividualStatusMasterDD(role_Id: number):Observable<IndividualStatusMasterDD[]> {
    return this._api.getACTC('Common/Individual_NCC_Status_MasterDD?role_Id=' + role_Id)
  }
}

export interface IGetACTCList {
  federation_Id: number
  federationName: string
  sport_name: string
  financialYear: string
  proposed_budget: number
  approved_budget: number
  final_status: string
  sport_detail_id: number
  currentUser: number
  moM_Status: string
  actC_Id: number
}


export type CompetetionList = ICompetetionDD[]

export interface ICompetetionDD {
  competitionId: number
  competition: string
}
export interface ICompetetionJunior {
  tournament_detail_id: number
  tournament_name: string
}

export interface ICommonForDD {
  id: number
  name: string
}

export interface IAgeCategoryDD extends ICommonForDD { }

export interface ICurrencyDD {
  id: number
  name: string
}


export type IStakeHolderList = IStakeHolderDD[]

export interface IStakeHolderDD {
  id: number
  name: string
}


export interface IStateDD extends ICommonForDD { }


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


export interface IEquipmentDD {
  equipment_Id: number
  equipment_Name: string
  is_consumeable: boolean
}


export interface IGetCompetitionList {
  tournament_detail_id: number
  tournament_name: string
  tournament_level: string
  age_category: string
  tournament_year: number,
  is_AgOgCG: boolean
}

export interface IGetComptetionDetails {
  tournament_Id: number
  tournament_name: string
  edition: number
  year: number
  level: string
  category: string
  from_date: string
  to_date: string
  place: string
  country: string
  country_id: number
  state: string
  state_id: number
  city: string
  city_id: number
}


export interface GetACTCList_for_Management {
  federation_Id: number
  federationName: string
  sport_name: string
  financialYear: string
  proposed_budget: number
  approved_budget: number
  final_status: string
  sport_detail_id: number
  currentUser: number
  moM_Status: string
  is_CommentEnable: boolean
}


export interface GetCityByStateDD {
  id: number
  name: string
  city_Type: string
}

export interface GetPlayerInfo {
  nsrS_ID: string
  name: string
  aadhar_number: any
  present_Age: number
  gender: string,
  player_detail_id: number
}

export interface GetCoachSupportStaffInfo extends GetPlayerInfo { }


export interface GetCoachbyNSRSId {
  first_name: string
  middle_name: string
  last_name: string
  gender: string
  state_id: number
  player_detail_id: number
  sport_name: string
  sport_detail_id: number
  state_name: string
}

export interface Individual_Agency_MasterDD {
  agency_Id: number
  agency_Name: string
}

export type sponsor = sponsorship[]

export interface sponsorship {
  id: number
  sponsorship_Name: string
}


