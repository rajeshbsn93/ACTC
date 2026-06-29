import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, Validators, FormGroup } from '@angular/forms';
import {
  concatWith,
  forkJoin,
  map,
  Observable,
  Subject,
  takeUntil,
} from 'rxjs';
import { IFormList, IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
import {
  CommonFormsService,
} from 'src/app/_common/services/actc-forms-service/common-forms.service';
import {
  IInternationalCompetionsInIndia,
  IInternationalExposure,
  INationalChampionship,
  ISelectionAndPreparationCamp,
} from 'src/app/_common/services/actc-forms-service/part-b.services';
import { PartCService } from 'src/app/_common/services/actc-forms-service/part-c.service';
import { AlertService } from 'src/app/_common/services/alert.service';
import { FinYearDateValidation } from 'src/app/_common/utilities/nsf.util';

@Component({
  selector: 'part-c04',
  templateUrl: './part-c04.component.html',
  styleUrls: ['./part-c04.component.scss'],
})
export class PartC04Component implements OnInit {
  Loader: Boolean = false
  @Output() dataFromChild: any = new EventEmitter();
  @Input() ACTCRouteData!: IRouteDataFromManageACTC;
  @Input() formListData!: IFormList;
  @Input() userDetail!: IUserCredentials;

  SectionFourForm: FormGroup;
  purposeCategory: Array<string> = [
    'Competition',
    'Selection',
    'Training',
    'Training And Competition',
    'Others',
  ];

  constructor(
    private fb: FormBuilder,
    private _alert: AlertService,
    private _actcCommon: CommonFormsService,
    private _partCservice: PartCService
  ) {
    this.SectionFourForm = this.AddFormGroup();
  }

  presentYear: any
  Selection_And_Preparation_Camp: any;
  International_Exposure: any;
  International_Competions_In_India: any;
  National_Championship: any;
  teamComposition: Array<string> = ['Male', 'Female', 'Mixed'];
  puporseOfCoachingCampArray: Array<string> = ['Training', 'Option Two'];
  categoryArray: Array<string> = ['Junior', 'Senior'];
  unsubscribe: Subject<any> = new Subject();
  isDisabled: boolean = false;
  ngOnInit(): void {
    this.presentYear = this.ACTCRouteData.actionYear;
    this.GetData();
  }

  AddFormGroup() {
    return this.fb.group({
      SectionOne: this.fb.array([]),
      SectionTwo: this.fb.array([]),
      SectionThree: this.fb.array([]),
      SectionFour: this.fb.array([]),
    });
  }

  stateDDArray: Array<any> = [];
  cityDDArray: Array<any> = [];
  competitionDDArr: Array<any> = [];
  ageCatGroupDDArray: Array<any> = [];
  nationalJuniorCompetitionArr: Array<any> = [];
  internationalJuniorCompetitionArr: Array<any> = [];
  completeData$: Observable<any> = new Observable();
  internationalExposureCompDD: Array<any> = [];
  GetData() {
    this.GetFlowStatus();
    let getPartBSectionFourData$ = this._partCservice.Get_ACTC_Junior(this.ACTCRouteData.actC_Id);
    let competitionDD$ = this._actcCommon.GetCompetitionList(this.ACTCRouteData.actC_Id, 'junior', '', 0);
    // let getAgeCatGroupDD$ = this._actcCommon.GetAgeGroupDD();
    let getAgeCatGroupDD$ = this._actcCommon.getAgeDD$;
    let getStateDD$: Observable<any> = this._actcCommon.getStateDD$;

    this.completeData$ = forkJoin([
      getPartBSectionFourData$,
      competitionDD$,
      getAgeCatGroupDD$,
      getStateDD$,
    ]).pipe(
      map(
        ([
          getPartBSectionFourData,
          competitionDD,
          getAgeCatGroupDD,
          getStateDD,
        ]) => {
          console.log(competitionDD);
          this.internationalExposureCompDD = [
            ...competitionDD.filter(
              (event) => event.tournament_level == 'International'
            ),
          ];
          console.log(this.internationalExposureCompDD);
          this.competitionDDArr = [...competitionDD];
          this.ageCatGroupDDArray = getAgeCatGroupDD;
          this.stateDDArray = getStateDD;
          this.AddNewFieldsAccordingToArray(
            getPartBSectionFourData.Selection_And_Preparation_Camp,
            'SectionOne'
          );
          this.AddNewFieldsAccordingToArray(
            getPartBSectionFourData.International_Exposure,
            'SectionTwo'
          );
          this.AddNewFieldsAccordingToArray(
            getPartBSectionFourData.International_Competions_In_India,
            'SectionThree'
          );
          this.AddNewFieldsAccordingToArray(
            getPartBSectionFourData.National_Championship,
            'SectionFour'
          );
          if (this.isDisabled) this.SectionFourForm.disable({ onlySelf: true });
          return true;
        }
      )
    );
  }

  GetFlowStatus() {
    this.Loader = true;
    this._actcCommon
      .FormSubmitFlowStatus(
        this.userDetail?.user_id,
        this.ACTCRouteData.actC_Id,
        this.userDetail?.role_id
      )
      .subscribe({
        next: (flowStatus: any) => {
          this.Loader = false
          this.isDisabled = !flowStatus.IsEditable;
        },
        error: () => {
          this.Loader = false
        }
      })
  }

  setStateCityVal(index: number, Tournament_Id: any, formArrayName: any, StateOrCountry: string, City: string) {
    if (Tournament_Id != undefined) {
      this.Loader = true;
      this._actcCommon.GetComptetionDetails(Tournament_Id).subscribe({
        next: (res) => {
          this.Loader = false
          console.log(res);
          StateOrCountry == 'State' ? formArrayName.controls[index].get(StateOrCountry)?.patchValue(res.state) : formArrayName.controls[index].get(StateOrCountry)?.setValue(res.country);
          formArrayName.controls[index].get('City')?.patchValue(res.city);
          formArrayName.controls[index].get('NameOfCenter')?.patchValue(res.place);
          formArrayName.controls[index].get('Dates_From')?.patchValue(res.from_date);
          formArrayName.controls[index].get('Dates_To')?.patchValue(res.to_date);
        },
        error: () => {
          this.Loader = false
        }
      })
    }
  }

  // do not remove this code
  // setStateCityVal(index: number, Tournament_Id: any, formArrayName: any, StateOrCountry: string, City: string) {
  //   if (Tournament_Id == '-1') {
  //     formArrayName.controls[index].disable();
  //     formArrayName.controls[index].get('Tournament_Id').enable();
  //     let formControleArr: Array<string> = ['AgeCategory', 'NoOfCountries', 'NoOfAthletes', 'NoOfPlayers', 'NoOfCoaches', 'NoOfSupportStaff', 'NameOfCenter', 'State', 'City', 'IndianTeamTotal', 'EstimatedExpenditure', 'Remarks']
  //     for (let ctrl of formControleArr) {
  //       formArrayName.controls[index].get(ctrl).setValue(0);
  //     }
  //     formArrayName.controls[index].get('Dates_From').setValue("");
  //     formArrayName.controls[index].get('Dates_To').setValue("");
  //   }
  //   else {
  //     if (Tournament_Id != undefined) {
  //       this.Loader = true;
  //       formArrayName.controls[index].enable();
  //       formArrayName.controls[index].get('AgeCategory').setValue('');
  //       this._actcCommon.GetComptetionDetails(Tournament_Id).subscribe({
  //         next: (res) => {
  //           this.Loader = false
  //           console.log(res);
  //           StateOrCountry == 'State' ? formArrayName.controls[index].get(StateOrCountry)?.patchValue(res.state) : formArrayName.controls[index].get(StateOrCountry)?.setValue(res.country);
  //           formArrayName.controls[index].get('City')?.patchValue(res.city);
  //           formArrayName.controls[index].get('NameOfCenter')?.patchValue(res.place);
  //           formArrayName.controls[index].get('Dates_From')?.patchValue(res.from_date);
  //           formArrayName.controls[index].get('Dates_To')?.patchValue(res.to_date);
  //         },
  //         error: () => {
  //           this.Loader = false
  //         }
  //       })
  //     }
  //   }
  // }
  GetCityList(index: any) {
    console.log(this.FormArrayOne.controls[index].get('State_Id')?.value);
    this.Loader = true
    this._actcCommon
      .GetCityByStateId(
        this.FormArrayOne.controls[index].get('State_Id')?.value
      )
      .subscribe({
        next: (res: any) => {
          this.Loader = false
          this.cityDDArray = res;
        },
        error: () => {
          this.Loader = false
        }
      })
  }
  cityDDSelectionAndPreprationCamp: Array<any> = [];
  cityDDNationalChampionShip: Array<any> = [];
  stateChange(State_Id: any, index: number, checkForm: string) {
    if (State_Id != undefined) {
      this.Loader = true
      this._actcCommon.GetCityByStateId(State_Id).subscribe({
        next: (res: any) => {
          this.Loader = false
          if (checkForm == 'SelectionAndPreprationCamp') {
            this.cityDDSelectionAndPreprationCamp[index] = res
          }
          if (checkForm == 'NationalChampionShip') {
            this.cityDDNationalChampionShip[index] = res
          }
        },
        error: () => {
          this.Loader = false
        }
      }),
        takeUntil(this.unsubscribe)
    }
  }

  AddNewFieldsAccordingToArray(array: Array<any>, section: string) {
    if (section == 'SectionOne')
      array.length == 0
        ? this.FormArrayOne.push(this.AddFirstSectionInputFields())
        : array.forEach((element, index) => {
          this.FormArrayOne.push(this.AddFirstSectionInputFields(element, index));
        });
    if (section == 'SectionTwo')
      array.length == 0
        ? this.FormArrayTwo.push(this.AddSecondSectionInputFields())
        : array.forEach((element, index) => {
          this.FormArrayTwo.push(
            this.AddSecondSectionInputFields(element, index)
          );
        });
    if (section == 'SectionThree')
      array.length == 0
        ? this.FormArrayThree.push(this.AddThirdSectionInputFields())
        : array.forEach((element) => {
          this.FormArrayThree.push(this.AddThirdSectionInputFields(element));
        });
    if (section == 'SectionFour')
      array.length == 0
        ? this.FormArrayFour.push(this.AddFourthSectionInputFields())
        : array.forEach((element, index) => {
          this.FormArrayFour.push(this.AddFourthSectionInputFields(element, index));
        });
  }

  NextButton(editableStatus: boolean, formData: any) {
    if (editableStatus) this.dataFromChild.emit(this.formListData);
    else this.SaveForm(formData);
  }

  SaveForm(formData?: any) {
    let apipostData = {
      Selection_And_Preparation_Camp: [...formData.SectionOne],
      International_Exposure: [...formData.SectionTwo],
      International_Competions_In_India: [...formData.SectionThree],
      National_Championship: [...formData.SectionFour],
    };

    if (!this.SectionFourForm.valid) {
      this.SectionFourForm.markAllAsTouched();
      this._alert.ShowWarning(
        'Invalid data input',
        0,
        'Please enter valid information.',
        true,
        'OK'
      );
    } else {
      this.Loader = true
      this._partCservice
        .Save_ACTC_Junior(
          this.userDetail.user_id,
          this.presentYear,
          this.userDetail.sportId,
          this.ACTCRouteData.actC_Id,
          apipostData
        )
        .pipe(
          concatWith(
            this._actcCommon.SaveFormStatus(
              this.formListData.form_Id,
              this.presentYear,
              this.userDetail.sportId,this.ACTCRouteData.actC_Id
            )
          ),
          takeUntil(this.unsubscribe)
        )
        .subscribe({
          next: (response) => {
            this.Loader = false
            if (response) {
              this.dataFromChild.emit(this.formListData);
              this._alert.ShowSuccess('Data Saved Successfully');
            }
          },
          error: () => {
            this.Loader = false
          }
        });
    }
  }

  SelectedDate(
    formArrayControls: FormArray,
    index: number,
    FromDateControl: string,
    ToDateControl: string
  ) {
    FinYearDateValidation(
      formArrayControls,
      index,
      FromDateControl,
      ToDateControl
    );
  }

  get FormArrayOne() {
    return this.SectionFourForm.controls['SectionOne'] as FormArray;
  }
  get FormArrayTwo() {
    return this.SectionFourForm.controls['SectionTwo'] as FormArray;
  }
  get FormArrayThree() {
    return this.SectionFourForm.controls['SectionThree'] as FormArray;
  }
  get FormArrayFour() {
    return this.SectionFourForm.controls['SectionFour'] as FormArray;
  }

  GoToPreviousPage() {
    this.dataFromChild.emit('Form_PartC_03');
  }

  GoToSummary() {
    this.dataFromChild.emit('Form_PartB_00');
  }

  AddNewField(type?: any) {
    if (type == 'firstStep') {
      this.FormArrayOne.push(this.AddFirstSectionInputFields());
    }
    if (type == 'secondStep') {
      this.FormArrayTwo.push(this.AddSecondSectionInputFields());
    }
    if (type == 'thirdStep') {
      this.FormArrayThree.push(this.AddThirdSectionInputFields());
    }
    if (type == 'fourthStep') {
      this.FormArrayFour.push(this.AddFourthSectionInputFields());
    }
  }

  RemoveField(index: number, type: any) {
    if (type === 'firstDelete') {
      this.FormArrayOne.removeAt(index);
    }
    if (type == 'secondDelete') {
      this.FormArrayTwo.removeAt(index);
    }
    if (type == 'thirdDelete') {
      this.FormArrayThree.removeAt(index);
    }
    if (type == 'fourthDelete') {
      this.FormArrayFour.removeAt(index);
    }
  }

  DisableAddButton(form: any) {
    return this._actcCommon.DisableWhenFormIsInvalid(form);
  }

  get DatesOfCompetetionDFMin() {
    return `${this.presentYear}-04-01`;
  }

  get DatesOfCompetetionDFMax() {
    return `${+this.presentYear + 1}-03-31`;
  }

  get DatesOfCompetetionDTMin() {
    return `${this.presentYear}-04-01`;
  }

  get DatesOfCompetetionDTMax() {
    return `${+this.presentYear + 1}-03-31`;
  }

  protected MinMaxDate(
    formArrayName: FormArray,
    formControlName: string,
    index: number
  ) {
    return formArrayName.controls[index].get(formControlName)?.value;
  }

  private AddFirstSectionInputFields(data?: ISelectionAndPreparationCamp, index?: any) {
    this.stateChange(data?.State_Id, index, 'SelectionAndPreprationCamp')
    return this.fb.group({
      AgeCategory: [data?.AgeCategory || '', [Validators.required]],
      // City: [data?.City || '', Validators.required],
      Dates_From: [
        this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_From) ||
        '',
        Validators.required,
      ],
      Dates_To: [
        this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_To) ||
        '',
        Validators.required,
      ],
      EstimatedExpenditure: [
        data?.EstimatedExpenditure,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,8}$/),
        ]),
      ],
      Id: [data?.Id || 0],
      NameOfCenter: [
        data?.NameOfCenter || '',
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/),
        ]),
      ],
      NoOfCoaches: [
        data?.NoOfCoaches,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,2}$/),
        ]),
      ],
      NoOfPlayer: [
        data?.NoOfPlayer,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,3}$/),
        ]),
      ],
      NoOfSupportStaff: [
        data?.NoOfSupportStaff,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,2}$/),
        ]),
      ],
      PurposeOfCoachingCamp: [
        data?.PurposeOfCoachingCamp || '',
        Validators.required,
      ],
      SportId: [data?.SportId || this.userDetail.sportId],
      // State: [data?.State || '', Validators.required],
      State_Id: [data?.State_Id || '0', Validators.required],
      City_Id: [data?.City_Id || '0', Validators.required],
      TeamComposition: [
        this._actcCommon.CapitalizeFirstLetterOfString(data?.TeamComposition) ||
        '',
        Validators.required,
      ],
      TotalNoOfParticipants: [data?.TotalNoOfParticipants || '0'],
      Tournament_Id: [data?.Tournament_Id || '', Validators.required],
      year: [data?.year || this.presentYear],
      Category: [data?.Category || 'JUNIOR'],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    });
  }
  private AddSecondSectionInputFields(
    data?: IInternationalExposure,
    index?: any
  ) {
    return this.fb.group({
      AgeCategory: [data?.AgeCategory || '', [Validators.required]],
      City: [data?.City || ''],
      Country: [data?.Country || ''],
      Dates_From: [
        this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_From) ||
        '',
      ],
      Dates_To: [
        this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_To) ||
        '',
      ],
      EstimatedExpenditure: [
        data?.EstimatedExpenditure,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,8}$/),
        ]),
      ],
      Id: [data?.Id || 0],
      // NameOfCenter: [{ value: this.setStateCityVal(index, data?.Tournament_Id, this.FormArrayTwo, 'Country', 'City') }],
      NameOfCenter: [data?.NameOfCenter || ''],
      NameOfTopRankedCountries: [
        data?.NameOfTopRankedCountries,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,2}$/),
        ]),
      ],
      NoOfCoaches: [
        data?.NoOfCoaches,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,2}$/),
        ]),
      ],
      NoOfCountries: [
        data?.NoOfCountries,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,4}$/),
        ]),
      ],
      NoOfPlayers: [
        data?.NoOfPlayers,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,3}$/),
        ]),
      ],
      NoOfSupportStaff: [
        data?.NoOfSupportStaff,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,2}$/),
        ]),
      ],
      Remarks: [
        data?.Remarks || '',
        Validators.compose([Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/)]),
      ],
      SportId: [data?.SportId || this.userDetail.sportId],
      TeamComposition: [
        this._actcCommon.CapitalizeFirstLetterOfString(data?.TeamComposition) ||
        '',
        Validators.required,
      ],
      TotalParticipants: [data?.TotalParticipants || '0'],
      Tournament_Id: [data?.Tournament_Id || '', Validators.required],
      year: [data?.year || this.presentYear],
      NoOfPlayersExpected: [data?.NoOfPlayersExpected || '0'],
      Category: [data?.Category || 'Junior'],
      Purpose: [data?.Purpose || '', Validators.required],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    });
  }
  private AddThirdSectionInputFields(data?: IInternationalCompetionsInIndia) {
    return this.fb.group({
      Tournament_Id: [data?.Tournament_Id || '', Validators.required],
      AgeCategory: [data?.AgeCategory || '', Validators.required],
      NoOfCountries: [
        data?.NoOfCountries,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,4}$/),
        ]),
      ],
      NoOfAthletes: [
        data?.NoOfAthletes,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,3}$/),
        ]),
      ],
      City: [data?.City || ''],
      Dates_From: [
        this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_From) ||
        '',
      ],
      Dates_To: [
        this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_To) ||
        '',
      ],
      EstimatedExpenditure: [
        data?.EstimatedExpenditure,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,8}$/),
        ]),
      ],
      Id: [data?.Id || 0],
      IndianTeamTotal: [
        data?.IndianTeamTotal,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,4}$/),
        ]),
      ],
      NameOfCenter: [
        data?.NameOfCenter || '',
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/),
        ]),
      ],
      NoOfCoaches: [
        data?.NoOfCoaches,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,2}$/),
        ]),
      ],
      NoOfPlayers: [
        data?.NoOfPlayers,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,3}$/),
        ]),
      ],
      NoOfSupportStaff: [
        data?.NoOfSupportStaff,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,2}$/),
        ]),
      ],
      ProposedLastDateOfSubmission: [data?.ProposedLastDateOfSubmission || '0'],
      Remarks: [
        data?.Remarks || '',
        Validators.compose([Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/)]),
      ],
      SportId: [this.userDetail.sportId || ''],
      State: [data?.State || ''],
      TotalDays: [data?.TotalDays || '0'],
      year: [data?.year || this.presentYear],
      Category: [data?.Category || 'JUNIOR'],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    });
  }
  private AddFourthSectionInputFields(data?: INationalChampionship, index?: any) {
    this.stateChange(data?.State_Id, index, 'NationalChampionShip')
    return this.fb.group({
      AgeCategory: [data?.AgeCategory || '', Validators.required],
      City: [data?.City || '0'],
      City_Id: [data?.City_Id || '', Validators.required],
      Dates_From: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_From) || '', Validators.required,],
      Dates_To: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Dates_To) || '', Validators.required],
      EsimatedExpenditure: [data?.EsimatedExpenditure, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,8}$/)])],
      Id: [data?.Id || 0],
      NameOfCenter: [data?.NameOfCenter || '', Validators.compose([Validators.required, Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/)])],
      NameOfStatesAndUTs: [data?.NameOfStatesAndUTs, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,4}$/)])],
      Remarks: [data?.Remarks || '', Validators.compose([Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/)]),],
      SportId: [data?.SportId || this.userDetail.sportId],
      State: [data?.State || '0'],
      State_Id: [data?.State_Id || '', Validators.required],
      year: [data?.year || this.presentYear],
      Category: [data?.Category || 'JUNIOR'],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    });
  }
}
