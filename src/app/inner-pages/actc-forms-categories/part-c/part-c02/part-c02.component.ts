import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { FormArray, FormBuilder, Validators } from '@angular/forms';
import { concatMap, forkJoin, map, Observable, Subject, takeUntil, tap } from 'rxjs';
import {
  CommonFormsService,
  IGetCompetitionList,
} from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { ActcFormsService } from 'src/app/_common/services/actc-forms.service';
import { AlertService } from 'src/app/_common/services/alert.service';
import { NsfCommonBL } from 'src/app/_common/BL/nsf-common';
import { PartCService } from 'src/app/_common/services/actc-forms-service/part-c.service';
import { IFormList, IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';

@Component({
  selector: 'part-c02',
  templateUrl: './part-c02.component.html',
  styleUrls: ['./part-c02.component.scss'],
})
export class PartC02Component implements OnInit {
  @Output() dataFromChild: EventEmitter<any> = new EventEmitter<any>();
  @Input() ACTCRouteData!: IRouteDataFromManageACTC;
  @Input() formListData!: IFormList;
  @Input() userDetail!: IUserCredentials;

  unsubscribe: Subject<any> = new Subject();
  AsOn_DateYear!: number;
  AsOn_DateMonth: any;
  MonthName = [
    { month: 'January', Id: '1' },
    { month: 'February', Id: '2' },
    { month: 'March', Id: '3' },
    { month: 'April', Id: '4' },
    { month: 'May', Id: '5' },
    { month: 'June', Id: '6' },
    { month: 'July', Id: '7' },
    { month: 'August', Id: '8' },
    { month: 'September', Id: '9' },
    { month: 'October', Id: '10' },
    { month: 'November', Id: '11' },
    { month: 'December', Id: '12' },
  ];
  dateArr: Array<number> = []
  SectionTwoForm: any;
  medalsArr: Array<string> = ['Gold', 'Silver', 'Bronze', 'Participated'];
  athleteArrys = ['Athlete', 'Para Athlete', 'Team', 'Para Team'];
  Category: string = 'Junior';
  // CompetetionPerformanceList: any;
  AgeGroup: any;
  competionDDArray: any;
  isDisabled: boolean = false;
  Loader: boolean = false;
  masterCompetitionArr: Array<IGetCompetitionList> = [];
  planedAndMilestoneCompDD: Array<IGetCompetitionList[]> = [];
  getCompleteData$: Observable<any> = new Observable()


  constructor(
    private fb: FormBuilder,
    private _alert: AlertService,
    private _commonApi: CommonFormsService,
    private _ACTCforms: ActcFormsService,
    private _partCservice: PartCService
  ) {
    this.SectionTwoForm = this.AddFormGroup();
  }

  ngOnInit() {
    this.GetOutstandingPerformanceJunior();
    this.dateArr = [...this.GetLastFourYears(this.ACTCRouteData.actionYear)]
  }
  GetLastFourYears(presentYear: number) {
    let year = presentYear
    let response: Array<number> = []
    for (let i = 0; i < 4; i++)response.push(--year)
    return response
  }
  ngOnDestroy() {
    this.unsubscribe.next(1);
    this.unsubscribe.complete();
  }

  GetOutstandingPerformanceJunior() {
    let SectionTwoData$ = this._partCservice.Get_OutstandingPerformance_Junior(this.ACTCRouteData.actC_Id);
    let competitionList$ = this._commonApi.GetCompetitionList(this.ACTCRouteData.actC_Id, "", "", 0)
    // let ageGroup$ = this._commonApi.GetAgeGroupDD()
    let ageGroup$ = this._commonApi.getAgeDD$
    this.getCompleteData$ = this._commonApi.FormSubmitFlowStatus(this.userDetail.user_id, this.ACTCRouteData.actC_Id, this.userDetail.role_id).pipe(
      tap(response => {
        this.isDisabled = !response.IsEditable
      }),
      concatMap(() => forkJoin([SectionTwoData$, competitionList$, ageGroup$]).pipe(
        map(([SectionTwoData, competitionList, ageGroup]) => {
          this.AgeGroup = ageGroup
          this.masterCompetitionArr = competitionList
          this.competionDDArray = competitionList.filter((ele: IGetCompetitionList) => ((ele.age_category).toLowerCase() == 'junior') && ((ele.tournament_level).toLowerCase() == 'international'));
          this.AddNewData(SectionTwoData);
          if (this.isDisabled) this.SectionTwoForm.disable({ onlySelf: true });
          return true
        })
      )))
  }

  get FormArrayOne() {
    return this.SectionTwoForm.controls['SectionOne'] as FormArray;
  }

  get FormArrayTwo() {
    return this.SectionTwoForm.controls['SectionTwo'] as FormArray;
  }
  get planedGoalMilestoneLast4Year() {
    return this.SectionTwoForm.controls['planedGoalAndMilestoneLast4Year'] as FormArray;
  }

  AddFormGroup() {
    return this.fb.group({
      SectionOne: this.fb.array([]),
      SectionTwo: this.fb.array([]),
      planedGoalAndMilestoneLast4Year: this.fb.array([])
    });
  }

  RemoveField(index: number, type: any) {
    if (type == 'firstDelete') this.FormArrayOne.removeAt(index);
    if (type == 'secondDelete') this.FormArrayTwo.removeAt(index);
    if (type == 'planedDelete') this.planedGoalMilestoneLast4Year.removeAt(index);
  }

  PopulateCompetitionDD(arrayToBePopulate: Array<any>, index: number, year: any, isAgOg: boolean, FormControleName: any, sectionName: string) {
    let nsfCommon = new NsfCommonBL()
    arrayToBePopulate[index] = [...nsfCommon.GetCompetitionListAgOg(this.masterCompetitionArr, year, isAgOg, 'Junior', sectionName)]
    if (arrayToBePopulate[index].length == 0) FormControleName.controls[index].get('Comptetion_Id').setValue('')
  }

  ChangeCompetition(competitionId: any, index?: any, formArrayName?: string) {
    if (competitionId != undefined || '' || null) {
      this.Loader = true
      this._commonApi
        .GetComptetionDetails(competitionId)
        .pipe(takeUntil(this.unsubscribe))
        .subscribe({
          next: (response) => {
            this.Loader = false
            console.log(response);
            let date = new Date(response?.from_date);
            let month = date.getMonth() + 1;
            let year = date.getFullYear();
            if (formArrayName == 'SectionOne' && index >= 0) {
              this.FormArrayOne.controls[index]
                .get('Venue')
                ?.setValue(response.place);
              this.FormArrayOne.controls[index]
                .get('Comp_Month')
                ?.setValue(month);
              this.FormArrayOne.controls[index]
                .get('Comp_Year')
                ?.setValue(year);
            }
            if (formArrayName == 'SectionTwo' && index >= 0) {
              this.FormArrayTwo.controls[index]
                .get('Comp_Month')
                ?.setValue(month);
              this.FormArrayTwo.controls[index]
                .get('Comp_Year')
                ?.setValue(year);
            }
          },
          error: () => {
            this.Loader = false
          }
        });
    }
  }

  ChangeAtheleteOrTeam(
    event: any,
    index: number,
    formArrayName?: any,
    formName?: any
  ) {
    formName.controls[index].get('Name')?.setValue('');
    this.CompositionOptions(event.target.value, formArrayName, index);
  }

  changeTeamComposition(index: number, formArrayName: any) {
    formArrayName.controls[index].get('Name').reset();
  }

  compositionArr: Array<any> = [];
  secondPhaseCompositionArr: Array<any> = [];
  obj: any;
  CompositionOptions(athleteOrTeam: any, formArray: any, index: number) {
    if (formArray == 'SectionOne') {
      if (athleteOrTeam == 'Athlete' || athleteOrTeam == 'Para Athlete')
        this.compositionArr[index] = ['Male', 'Female'];
      if (athleteOrTeam == 'Team' || athleteOrTeam == 'Para Team')
        this.compositionArr[index] = ['Male', 'Female', 'Mixed'];
    }
    if (formArray == 'SectionTwo') {
      if (athleteOrTeam == 'Athlete' || athleteOrTeam == 'Para Athlete')
        this.secondPhaseCompositionArr[index] = ['Male', 'Female'];
      if (athleteOrTeam == 'Team' || athleteOrTeam == 'Para Team')
        this.secondPhaseCompositionArr[index] = ['Male', 'Female', 'Mixed'];
    }
  }
  InputTeamKID(kitIdValue: any, index: number, formArrayname?: FormArray) {
    let configuration =
      formArrayname?.controls[index].get('configuration')?.value;
    let genderVal =
      formArrayname?.controls[index].get('GenderComposition')?.value;
    if (configuration == 'Athlete' || configuration == 'Para Athlete') {
      if (genderVal != (null || undefined || '')) {
        this.Loader = true;
        this._commonApi
          .GetAthletebyNSRSId(kitIdValue, this.ACTCRouteData.federation_Id, genderVal)
          .pipe(takeUntil(this.unsubscribe))
          .subscribe({
            next: (response: any) => {
              this.Loader = false;
              if (response?.length == 0) {
                this._alert.ShowWarning(
                  'No user Found',
                  0,
                  'Please Enter A Valid NSRS Id',
                  true,
                  'OK'
                );
                formArrayname?.controls[index].get('Name')?.setValue('');
              }
            },
            error: () => {
              this.Loader = false
            }
          });
      }
    }
    if (configuration == '' || genderVal == '') {
      this._alert.ShowWarning(
        'Please select team composition/ gender and configuration both', 0, '', true, 'OK'
      );
      formArrayname?.controls[index].get('Name')?.setValue('');
      formArrayname?.controls[index]
        .get('configuration')
        ?.markAsTouched({ onlySelf: true });
      formArrayname?.controls[index]
        .get('GenderComposition')
        ?.markAsTouched({ onlySelf: true });
    }
  }

  AddNewData(response: any) {
    let national: Array<any> = [],
      international: Array<any> = [];

    if (response.CompetetionPerformanceList.length == 0) {
      this.AddNewField('firstStep');
      this.AddNewField('secondStep');
    }
    if (response.Comptetion_Acheivment?.length == 0) this.AddNewField('goalAndMilestoneLast4Year');
    response.CompetetionPerformanceList.map((list: any) => {
      if (list.Level.toLowerCase() == 'national') national.push(list);
      else international.push(list);
    });
    international.forEach((data, index) => {
      this.FormArrayOne.push(
        this.AddFirstSectionInputFields(data, 'SectionOne', index)
      );
      console.log(this.FormArrayOne);
      this.CompositionOptions(data.configuration, 'SectionOne', index);
    });

    national.forEach((data, index) => {
      this.FormArrayTwo.push(
        this.AddSecondSectionInputFields(data, 'SectionTwo', index)
      );
      this.CompositionOptions(data.configuration, 'SectionTwo', index);
    });
    response.Comptetion_Acheivment.forEach((data: any, index: number) => {
      this.planedGoalMilestoneLast4Year.push(this.AddPlanedAndMilestoneFields(data, "goalAndMilestoneLast4Year", index))
      this.PopulateCompetitionDD(this.planedAndMilestoneCompDD, index, data.Year, false, this.planedGoalMilestoneLast4Year, 'planedGoalMilestoneLast4Year')
    })
  }

  AddNewField(type: any) {
    if (type == 'firstStep')
      this.FormArrayOne.push(
        this.AddFirstSectionInputFields(undefined, 'SectionOne', undefined)
      );
    if (type == 'secondStep')
      this.FormArrayTwo.push(
        this.AddSecondSectionInputFields(undefined, 'SectionTwo', undefined)
      );
    if (type == 'goalAndMilestoneLast4Year') {
      this.planedGoalMilestoneLast4Year.push(this.AddPlanedAndMilestoneFields(undefined, 'goalAndMilestoneLast4Year', undefined))
    }
  }

  DisableAddButton(form: any) {
    return this._commonApi.DisableWhenFormIsInvalid(form);
  }

  NextButton(editableStatus: boolean, formData: any) {
    if (editableStatus) this.dataFromChild.emit(this.formListData);
    else this.SaveForm(formData);
  }

  SaveForm(formData?: any) {
    let formDataRowValue = this.SectionTwoForm.getRawValue();
    let apipostData = [
      ...formDataRowValue.SectionOne,
      ...formDataRowValue.SectionTwo,
    ];
    let Comptetion_Acheivment = [...formDataRowValue.planedGoalAndMilestoneLast4Year]
    if (!this.SectionTwoForm.valid) {
      this.SectionTwoForm.markAllAsTouched();
      this._alert.ShowWarning(
        'Invalid data input',
        0,
        'Please enter valid information.',
        true,
        'OK'
      );
    } else {
      this.Loader = true;
      this._partCservice
        .Save_OutstandingPerformance_Junior(
          this.userDetail.user_id,
          this.ACTCRouteData.actionYear,
          this.userDetail.sportId,
          this.ACTCRouteData.actC_Id,
          apipostData,
          Comptetion_Acheivment
        )
        .pipe(
          concatMap((data) =>
            this._commonApi.SaveFormStatus(
              this.formListData.form_Id,
              this.ACTCRouteData.actionYear,
              this.userDetail.sportId, this.ACTCRouteData.actC_Id
            )
          ),
          takeUntil(this.unsubscribe)
        )
        .subscribe({
          next: (response) => {
            this.Loader = false;
            if (response) {
              this.dataFromChild.emit(this.formListData);
              this._alert.ShowSuccess('Data Saved Successfully ');
            } else {
              this._alert.ShowWarning('Form is not saved !! Please try again');
            }
          },
          error: () => {
            this.Loader = false
          }
        });
    }
  }

  GoToSectionThree() {
    console.log('save btn is');
    this.dataFromChild.emit('Form_PartB_03');
  }
  GoToPreviousForm() {
    this.dataFromChild.emit('Form_Partc_01');
  }

  dataCapitalLetter(data: any) {
    const str2 = data.charAt(0).toLowerCase() + data.slice(1);
    return str2;
  }

  get DateOfJoiningMin() {
    return `${this.ACTCRouteData.actionYear}-04-01`;
  }

  get DateOfJoiningMax() {
    return `${+this.ACTCRouteData.actionYear + 1}-03-31`;
  }

  get ContractExpiryDateMin() {
    return `${this.ACTCRouteData.actionYear}-04-01`;
  }

  get ContractExpiryDateMax() {
    return `${+this.ACTCRouteData.actionYear + 1}-03-31`;
  }

  private CheckForLevelType(sectionName?: string) {
    return sectionName == 'SectionOne' ? 'International' : 'National';
  }

  private AddFirstSectionInputFields(
    data?: any,
    section?: string,
    index?: number
  ) {
    return this.fb.group({
      AsOn_Date: [data?.AsOn_Date || '0'],
      Age_Category: [data?.Age_Category || '', Validators.required],
      Category: [data?.Category || this.Category],
      Country: [data?.Country || '0'],
      Final_Rank: [
        data?.Final_Rank,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,3}$/),
        ]),
      ],
      GenderComposition: [data?.GenderComposition || '', Validators.required],
      ID: [data?.ID || 0],
      Level: [data?.Level || this.CheckForLevelType(section)],
      Medal_Won: [
        data?.Medal_Won || '',
        Validators.compose([Validators.required]),
      ],
      Name: [
        data?.Name || '',
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/),
        ]),
      ],
      Venue: [
        {
          value: this.ChangeCompetition(data?.Tournament_Id, index, section),
          disabled: true,
        },
      ],
      Remarks: [
        data?.Remarks || '',
        Validators.compose([Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/)]),
      ],
      SportId: [this.userDetail?.sportId],
      State: [data?.State || '0'],
      Tournament_Id: [data?.Tournament_Id || '', [Validators.required]],
      World_Rank: [data?.World_Rank || '0'],
      configuration: [data?.configuration || '', Validators.required],
      tournament_name: [data?.tournament_name || '0'],
      year: [data?.year || this.ACTCRouteData.actionYear],
      Comp_Month: [{ value: '', disabled: true }],
      Comp_Year: [{ value: '', disabled: true }],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    });
  }

  private AddSecondSectionInputFields(
    data?: any,
    section?: string,
    index?: number
  ) {
    return this.fb.group({
      AsOn_Date: [data?.AsOn_Date || '0'],
      Category: [data?.Category || this.Category],
      Age_Category: [data?.Age_Category || '', Validators.required],
      Country: [data?.Country || '0'],
      Final_Rank: [data?.Final_Rank || '0'],
      GenderComposition: [data?.GenderComposition || '', Validators.required],
      ID: [data?.ID || 0],
      Level: [data?.Level || this.CheckForLevelType(section)],
      Medal_Won: [data?.Medal_Won || '0'],
      Name: [
        data?.Name || '',
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/),
        ]),
      ],
      Venue: [{ value: '', disabled: true }],
      Remarks: [
        data?.Remarks || '',
        Validators.compose([Validators.pattern(/^[ A-Za-z0-9-(),]{0,100}$/)]),
      ],
      SportId: [this.userDetail?.sportId],
      State: [data?.State || '0'],
      Tournament_Id: [data?.Tournament_Id || '', [Validators.required]],
      World_Rank: [
        data?.World_Rank,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,3}$/),
        ]),
      ],
      configuration: [data?.configuration || '', [Validators.required]],
      tournament_name: [data?.tournament_name || '0'],
      year: [data?.year || this.ACTCRouteData.actionYear],
      Comp_Month: [
        {
          value: this.ChangeCompetition(data?.Tournament_Id, index, section),
          disabled: true,
        },
      ],
      Comp_Year: [{ value: '', disabled: true }],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    });
  }

  private AddPlanedAndMilestoneFields(data?: any, section?: string, index?: number) {
    return this.fb.nonNullable.group({
      Id: [data?.Id || 0],
      Year: [data?.Year || '', [Validators.required]],
      Comptetion_Id: [data?.Comptetion_Id || '', [Validators.required]],
      Comptetion_Name: [data?.Comptetion_Name || '0'],
      Category: [data?.Category || "Junior"],
      Participation: [data?.Participation, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{0,2}$/)])],
      Medals: [data?.Medals, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{0,2}$/)])],
      FinYr: [data?.FinYr || this.ACTCRouteData.actionYear],
      Sport_Id: [data?.Sport_Id || this.userDetail.sportId],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    })
  }
}
