import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { forkJoin, map, Observable, Subject, takeUntil } from 'rxjs';
import { IFormList, IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
import { CommonFormsService, IGetCompetitionList } from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { IInternationalCompetionsInIndum, IInternationalExposure, INationalChampionship, ISelectionAndPreparationCamp } from 'src/app/_common/services/actc-forms-service/part-a.service';
import { PartBService } from 'src/app/_common/services/actc-forms-service/part-b.services';
import { ActcFormsService } from 'src/app/_common/services/actc-forms.service';
import { AlertService } from 'src/app/_common/services/alert.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { FinYearDateValidation } from 'src/app/_common/utilities/nsf.util'

@Component({
  selector: 'part-b04',
  templateUrl: './part-b04.component.html',
  styleUrls: ['./part-b04.component.scss']
})
export class PartB04Component {
  @Output() dataFromChild: EventEmitter<any> = new EventEmitter<any>()
  @Input() formListData!: IFormList
  @Input() ACTCRouteData!: IRouteDataFromManageACTC
  @Input() userDetail!: IUserCredentials
  ACTC_Senior_Form: any;
  puporseOfCoachingCampArray: Array<string> = ["Training", "Pre Competition", "Other"];
  teamComposition: Array<string> = ["Male", "Female", "Mixed"]

  constructor(private _fb: FormBuilder, private _actcCommon: CommonFormsService, 
    private _localStorage: StorageService, private _alert: AlertService, private _ACTCforms: ActcFormsService,
    private _partBservice:PartBService) {
    this.GetUserDetail()
    this.ACTC_Senior_Form = this.AddFormGroup()
  }

  GoToPreviousForm() {
    this.dataFromChild.emit("Form_PartB_03")
  }

  AddFormGroup() {
    return this._fb.group({
      sectionOne: this._fb.array([]),
      sectionTwo: this._fb.array([]),
      sectionThree: this._fb.array([]),
      sectionFour: this._fb.array([]),
    })
  }
  ngOnInit() {
    this.GetData();
  }

  ngOnDestroy() {
    this.unsubscribe.next(1)
    this.unsubscribe.complete()
  }

  userData!: IUserCredentials
  GetUserDetail() {
    this.userData = this._localStorage.GetUserAllCredentials()
  }

  completeData$: Observable<any> = new Observable();
  nationalCompetitionDD: Array<any> = [];
  competitionDDArrInternational: Array<any> = [];
  mastercompetitionDDArr: Array<any> = [];
  stateDDArray: Array<any> = [];
  countryDDArray: Array<any> = [];
  ageCatGroupDDArray: Array<any> = [];
  nationalSeniorCompetitionArr: Array<any> = [];
  internationalSeniorCompetitionArr: Array<any> = [];
  flowStatusOfFinalSubmit: any;
  isDisabled: boolean = false
  masterCompetitionArr: Array<IGetCompetitionList> = []
  GetData() {
    let getSectionFiveData$: Observable<any> = this._partBservice.Get_ACTC_Senior(this.ACTCRouteData.actC_Id);
    let competitionDD$: Observable<any> = this._actcCommon.GetCompetitionList(this.ACTCRouteData.actC_Id , 'senior', '', 0);
    let getStateDD$: Observable<any> = this._actcCommon.getStateDD$;
    // let getAgeCatGroupDD$: Observable<any> = this._actcCommon.GetAgeGroupDD();
    let getAgeCatGroupDD$: Observable<any> = this._actcCommon.getAgeDD$
    let flowStatusOfFinalSubmit$: Observable<any> = this._actcCommon.FormSubmitFlowStatus(this.userData.user_id, this.ACTCRouteData.actC_Id, this.userData.role_id)

    this.completeData$ = forkJoin([getSectionFiveData$, competitionDD$, getStateDD$,
      getAgeCatGroupDD$, flowStatusOfFinalSubmit$
    ]).pipe(
      map(([Get_ACTC_Senior, competitionDD,
        getStateDD, getAgeCatGroupDD, flowStatusOfFinalSubmit]) => {
        console.log(competitionDD)
        this.mastercompetitionDDArr = [...competitionDD];
        this.nationalCompetitionDD = this.mastercompetitionDDArr.filter(x => { return x.tournament_level == 'National' })
        this.competitionDDArrInternational = this.mastercompetitionDDArr.filter(x => { return x.tournament_level == 'International' })
        this.stateDDArray = getStateDD;
        this.ageCatGroupDDArray = getAgeCatGroupDD;
        this.flowStatusOfFinalSubmit = flowStatusOfFinalSubmit;
        if (flowStatusOfFinalSubmit.IsEditable == false) {
          this.isDisabled = true
        }
        if (Get_ACTC_Senior.Selection_And_Preparation_Camp.length == 0) this.AddNewField('firstStep')
        if (Get_ACTC_Senior.International_Exposure.length == 0) this.AddNewField('secondStep')
        if (Get_ACTC_Senior.International_Competions_In_India.length == 0) this.AddNewField('thirdStep')
        if (Get_ACTC_Senior.National_Championship.length == 0) this.AddNewField('fourthStep')

        this.AddNewFieldsAccordingToArray(Get_ACTC_Senior.Selection_And_Preparation_Camp, "sectionOne")
        this.AddNewFieldsAccordingToArray(Get_ACTC_Senior.International_Exposure, "sectionTwo")
        this.AddNewFieldsAccordingToArray(Get_ACTC_Senior.International_Competions_In_India, "sectionThree")
        this.AddNewFieldsAccordingToArray(Get_ACTC_Senior.National_Championship, "sectionFour")

        for (let i of this.mastercompetitionDDArr) {
          if (i.competitionId == 1004) {
            this.nationalSeniorCompetitionArr.push(i)
          }
          if (i.competitionId == 1006) {
            this.internationalSeniorCompetitionArr.push(i)
          }
        }
        if (this.isDisabled) this.ACTC_Senior_Form.disable();
        return true
      })
    )
  }

  formControleArr!: Array<string>
  setStateCityVal(index: number, Tournament_Id: any, formArrayName: any, StateOrCountry: string, section: string) {
    if (Tournament_Id == '-1') {
      formArrayName.controls[index]?.disable();
      formArrayName.controls[index]?.get('Tournament_Id')?.enable();
      if (section == 'sectionTwo') this.formControleArr = ['AgeCategory', 'NoOfCountries', 'NoOfPlayersExpected', 'NoOfPlayers', 'NoOfCoaches', 'NoOfSupportStaff', 'NameOfCenter', 'Country', 'City', 'EstimatedExpenditure', 'Remarks']
      if (section == 'sectionThree') this.formControleArr = ['AgeCategory', 'NoOfCountries', 'NoOfAthletes', 'NoOfPlayers', 'NoOfCoaches', 'NoOfSupportStaff', 'NameOfCenter', 'State', 'City', 'EstimatedExpenditure', 'Remarks']
      for (let ctrl of this.formControleArr) {
        formArrayName.controls[index]?.get(ctrl)?.setValue(0);
      }
      formArrayName.controls[index]?.get('Dates_From')?.setValue("");
      formArrayName.controls[index]?.get('Dates_To')?.setValue("");
    }
    else {
      if (Tournament_Id != undefined) {
        formArrayName.controls[index]?.enable();
        formArrayName.controls[index]?.get('AgeCategory')?.setValue('');
        this._actcCommon.GetComptetionDetails(Tournament_Id).subscribe(res => {
          StateOrCountry == 'State' ? formArrayName.controls[index].get(StateOrCountry)?.patchValue(res.state) : formArrayName.controls[index].get(StateOrCountry)?.setValue(res.country);
          formArrayName.controls[index]?.get("City")?.patchValue(res.city);
          formArrayName.controls[index]?.get("NameOfCenter")?.patchValue(res.place);
          formArrayName.controls[index]?.get("Dates_From")?.patchValue(res.from_date);
          formArrayName.controls[index]?.get("Dates_To")?.patchValue(res.to_date);
        })
      }
    }
  }

  CheckForIsEditable(formDataValue?: any, formData?: any) {
    if (this.isDisabled) this.dataFromChild.emit(this.formListData);
    else this.SaveData(formDataValue, formData)
  }

  cityDDArrayNationalChampionship: Array<any> = []
  cityDDArrayNationalCoachingCamp: Array<any> = []
  stateChange(State_Id: any, index: any, checkSession: string) {
    if (State_Id != undefined) {
      this.showLoader = true
      this._actcCommon.GetCityByStateId(State_Id).subscribe({
        next: (res: any) => {
          this.showLoader = false
          if (checkSession == 'NationalChampionship') {
            this.cityDDArrayNationalChampionship[index] = res
          }
          if (checkSession == 'NationalCoachingCamp') {
            this.cityDDArrayNationalCoachingCamp[index] = res
          }
        },
        error: () => {
          this.showLoader = false
        }
      })
    }
  }

  unsubscribe: Subject<any> = new Subject()
  SaveData(formData?: any, form?: any) {
    this.ToggleLoader(true)
    let rawData = form.getRawValue()
    let Selection_And_Preparation_Camp = [...rawData.sectionOne];
    let International_Exposure = [...rawData.sectionTwo];
    let International_Competions_In_India = [...rawData.sectionThree];
    let National_Championship = [...rawData.sectionFour];

    if (!form.valid) {
      this.ToggleLoader(false)
      this.ACTC_Senior_Form.markAllAsTouched();
      this._alert.ShowWarning('Form is not valid', 0, "Please enter valid information.", true, "OK");
    }
    else {
      this._partBservice.Save_ACTC_Senior(this.userData.user_id, this.userData.sportId, this.ACTCRouteData.actionYear,this.ACTCRouteData.actC_Id,
        Selection_And_Preparation_Camp, International_Exposure, International_Competions_In_India, National_Championship).pipe(
          takeUntil(this.unsubscribe)
        ).subscribe({
          next: ((response: any) => {
            this.ToggleLoader(false)
            if (response) {
              this.dataFromChild.emit(this.formListData);
              this._alert.ShowSuccess("Data Saved Successfully");
            }
            else {
              this._alert.ShowWarning('Data not saved', 0, "Please try again.", true, "OK");
            }
          })
        })
    }
  }

  showLoader: boolean = false
  ToggleLoader(status: boolean) {
    this.showLoader = status
  }

  SelectedDate(formArrayControls: FormArray, index: number, FromDateControl: string, ToDateControl: string) {
    FinYearDateValidation(formArrayControls, index, FromDateControl, ToDateControl)
  }


  AddNewField(type: string) {
    if (type == "firstStep") this.FirstFormArray.push(this.NationalCoachingcampsInputFields())
    if (type == "secondStep") this.SecondFormArray.push(this.InternationalExposureInputFields())
    if (type == "thirdStep") this.ThirdFormArray.push(this.InternationalCompetitionsIndia())
    if (type == "fourthStep") this.FourthFormArray.push(this.NationalChampionshipInputFields())
  }

  AddNewFieldsAccordingToArray(array: Array<any>, section: string) {
    if (section == "sectionOne") array.forEach((element: any, index: number) => { this.FirstFormArray.push(this.NationalCoachingcampsInputFields(element, index)) })
    if (section == "sectionTwo") array.forEach((element: any, index: any) => {
      this.SecondFormArray.push(this.InternationalExposureInputFields(element, index))
      if (element.Tournament_Id == -1) this.setStateCityVal(index, element.Tournament_Id, this.SecondFormArray, 'Country', 'sectionTwo')
    })
    if (section == "sectionThree") array.forEach((element: any, index: number) => {
      this.ThirdFormArray.push(this.InternationalCompetitionsIndia(element))
      if (element.Tournament_Id == -1) this.setStateCityVal(index, element.Tournament_Id, this.ThirdFormArray, 'Country', 'sectionThree')
    })
    if (section == "sectionFour") array.forEach((element, index) => { this.FourthFormArray.push(this.NationalChampionshipInputFields(element, index)) })
  }

  RemoveField(index: number, formArrayName: FormArray) {
    formArrayName.removeAt(index)
  }

  DisableAddButton(form: any) {
    return this._actcCommon.DisableWhenFormIsInvalid(form)
  }

  protected MinMaxDate(formArrayName: FormArray, formControlName: string, index: number) {
    return this._actcCommon.MinMaxDate(formArrayName, formControlName, index)
  }

  get FinancialYearDFMin() { return `${this.ACTCRouteData.actionYear}-04-01` }
  get FinancialYearDFMax() { return `${this.ACTCRouteData.actionYear + 1}-03-31`}
  get FinancialYearDTMin() { return `${this.ACTCRouteData.actionYear}-04-01` }
  get FinancialYearDTMax() { return `${this.ACTCRouteData.actionYear + 1}-03-31` }
  get FirstFormArray() { return this.ACTC_Senior_Form?.controls['sectionOne'] as FormArray }
  get SecondFormArray() { return this.ACTC_Senior_Form?.controls['sectionTwo'] as FormArray }
  get ThirdFormArray() { return this.ACTC_Senior_Form?.controls['sectionThree'] as FormArray }
  get FourthFormArray() { return this.ACTC_Senior_Form?.controls['sectionFour'] as FormArray }

  private NationalCoachingcampsInputFields(data?: ISelectionAndPreparationCamp, index?: any): FormGroup {
    this.stateChange(data?.State_Id, index, 'NationalCoachingCamp')
    return this._fb.group({
      Id: [data?.Id || 0],
      PurposeOfCoachingCamp: [(data?.PurposeOfCoachingCamp) || '', Validators.required],
      Tournament_Id: [data?.Tournament_Id || '', Validators.required],
      TeamComposition: [(data?.TeamComposition) || '', Validators.required],
      AgeCategory: [data?.AgeCategory || '', Validators.required],
      year: [data?.year || this.ACTCRouteData.actionYear],
      SportId: [data?.SportId || this.userData.sportId],
      NoOfPlayer: [data?.NoOfPlayer, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      NoOfCoaches: [data?.NoOfCoaches, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,2}$/)])],
      NoOfSupportStaff: [data?.NoOfSupportStaff, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,2}$/)])],
      NameOfCenter: [data?.NameOfCenter, Validators.compose([Validators.required, Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/)])],
      state_id: [data?.State_Id || '', Validators.required],
      city_id: [data?.City_Id || '', Validators.compose([Validators.required, Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/)])],
      Dates_From: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_From) || '', [Validators.required]],
      Dates_To: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_To) || '', [Validators.required]],
      TotalNoOfParticipants: [data?.TotalNoOfParticipants || 0],
      EstimatedExpenditure: [data?.EstimatedExpenditure, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,8}$/)])],
      Category: [data?.Category || 'Senior'],
      ACTC_ID:[this.ACTCRouteData.actC_Id]
    })
  }

  private InternationalExposureInputFields(data?: IInternationalExposure, index?: any): FormGroup {
    return this._fb.group({
      AgeCategory: [data?.AgeCategory || '', [Validators.required]],
      City: [data?.City || ''],
      Country: [data?.Country || ''],
      Dates_From: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_From) || ''],
      Dates_To: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_To) || ''],
      EstimatedExpenditure: [data?.EstimatedExpenditure, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,8}$/)])],
      Id: [data?.Id || 0],
      NameOfCenter: [data?.NameOfCenter || ''],
      NameOfTopRankedCountries: [data?.NameOfTopRankedCountries || '0'],
      NoOfCoaches: [data?.NoOfCoaches, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,2}$/)])],
      NoOfCountries: [data?.NoOfCountries, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,4}$/)])],
      NoOfPlayers: [data?.NoOfPlayers, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      NoOfSupportStaff: [data?.NoOfSupportStaff, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,2}$/)])],
      Remarks: [data?.Remarks || '', Validators.compose([Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/)])],
      SportId: [data?.SportId || this.userData.sportId],
      TeamComposition: [data?.TeamComposition || '0'],
      TotalParticipants: [data?.TotalParticipants || 0],
      Tournament_Id: [data?.Tournament_Id || '', Validators.required],
      year: [data?.year || this.ACTCRouteData.actionYear],
      Category: [(data?.Category) || 'Senior'],
      NoOfPlayersExpected: [data?.NoOfPlayersExpected, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,4}$/)])],
      ACTC_ID:[this.ACTCRouteData.actC_Id]
    })
  }

  private InternationalCompetitionsIndia(data?: IInternationalCompetionsInIndum) {
    return this._fb.group({
      AgeCategory: [data?.AgeCategory || '', Validators.required],
      City: [data?.City || ''],
      City_Id: [data?.City_Id || '0'],
      Dates_From: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_From) || ''],
      Dates_To: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_To) || ''],
      EstimatedExpenditure: [data?.EstimatedExpenditure, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,8}$/)])],
      Id: [data?.Id || 0],
      IndianTeamTotal: [data?.IndianTeamTotal || '0'],
      NameOfCenter: [data?.NameOfCenter || ''],
      NameOfCompetition: [data?.NameOfCompetition || ""],
      NoOfCoaches: [data?.NoOfCoaches, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,2}$/)])],
      NoOfCountries: [data?.NoOfCountries, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,4}$/)])],
      NoOfPlayers: [data?.NoOfPlayers, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      NoOfSupportStaff: [data?.NoOfSupportStaff, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      ProposedLastDateOfSubmission: [data?.ProposedLastDateOfSubmission || '0'],
      Remarks: [data?.Remarks || '', Validators.compose([Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/)])],
      SportId: [this.userData.sportId || ''],
      TotalDays: [data?.TotalDays || '0'],
      year: [data?.year || this.ACTCRouteData.actionYear],
      Category: [(data?.Category) || 'Senior'],
      NoOfAthletes: [data?.NoOfAthletes, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      State: [data?.State || '',],
      State_Id: [data?.State_Id || '0'],
      Tournament_Id: [data?.Tournament_Id || "", Validators.required],
      ACTC_ID:[this.ACTCRouteData.actC_Id]
    })
  }

  private NationalChampionshipInputFields(data?: INationalChampionship, index?: any): FormGroup {
    this.stateChange(data?.State_Id, index, 'NationalChampionship')
    return this._fb.group({
      AgeCategory: [data?.AgeCategory || '', Validators.required],
      City: [data?.City || '0'],
      City_Id: [data?.City_Id || '', Validators.required],
      Dates_From: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_From) || '', Validators.required],
      Dates_To: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_To) || '', Validators.required],
      EsimatedExpenditure: [data?.EsimatedExpenditure, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,8}$/)])],
      Id: [data?.Id || 0],
      NameOfCenter: [data?.NameOfCenter || '', Validators.compose([Validators.required, Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/)])],
      Remarks: [data?.Remarks || '', Validators.compose([Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/)])],
      SportId: [data?.SportId || this.userData.sportId],
      State: [data?.State || '0'],
      State_Id: [data?.State_Id || '', Validators.required],
      year: [data?.year || this.ACTCRouteData.actionYear],
      Category: [(data?.Category) || 'Senior'],
      NameOfStatesAndUTs: [data?.NameOfStatesAndUTs, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      ACTC_ID:[this.ACTCRouteData.actC_Id]
    })
  }
}
