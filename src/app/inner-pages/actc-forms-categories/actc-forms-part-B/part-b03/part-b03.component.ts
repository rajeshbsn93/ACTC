import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { catchError, forkJoin, map, Observable, Subject, takeUntil } from 'rxjs';
import { IFormList, IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
import { CommonFormsService } from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { ICompetitionDetailAndEventDD, PartBService } from 'src/app/_common/services/actc-forms-service/part-b.services';
import { ActcFormsService } from 'src/app/_common/services/actc-forms.service';
import { AlertService } from 'src/app/_common/services/alert.service';

@Component({
  selector: 'part-b03',
  templateUrl: './part-b03.component.html',
  styleUrls: ['./part-b03.component.scss']
})
export class PartB03Component {

  @Input() ACTCRouteData!: IRouteDataFromManageACTC;
  @Output() dataFromChild: EventEmitter<any> = new EventEmitter<any>();
  @Input() formListData!: IFormList;
  @Input() userDetail!: IUserCredentials;

  sectionFourthForm!: FormGroup
  unsubscribe: Subject<any> = new Subject();
  isDisabled: boolean = false;

  constructor(private _fb: FormBuilder, private _alert: AlertService, private _actc: ActcFormsService, private _actcCommon: CommonFormsService,
    private _partBservice: PartBService) {
    this.sectionFourthForm = this.AddFormControls();
  }

  AddFormControls() {
    return this._fb.group({
      firstSection: this._fb.array([])
    })
  }


  filteredOptions: Observable<any[]> | undefined;
  ngOnInit() {
    console.log(this.formListData)
    this.GetData();
  }

  completeData$: Observable<any> = new Observable();
  SectionFourData: any
  competitionDDArray: any = [];
  competitionDDArrayLastTwoYear: any = [];
  stateDDArray: Array<any> = [];
  ageCategoryArray: Array<any> = [];

  GetData() {
    let formStatus$ = this._actcCommon.FormSubmitFlowStatus(this.userDetail.user_id, this.ACTCRouteData.actC_Id, this.userDetail.role_id)
    let GetPartASection4$ = this._partBservice.GetBriefReportNationalChampionSenior(this.ACTCRouteData.actC_Id, 'senior')
    let getComptetionDDByFilterNew$: Observable<any> = this._actcCommon.GetComptetionByFilterLast2Year(this.ACTCRouteData.actC_Id, this.ACTCRouteData.actionYear, 'senior', '')
    let getStateDD$ = this._actc.GetStateDD()
    // let ageCategory$ = this._actcCommon.GetAgeGroupDD()
    let ageCategory$ = this._actcCommon.getAgeDD$
    this.completeData$ = forkJoin([getComptetionDDByFilterNew$, getStateDD$, ageCategory$, GetPartASection4$, formStatus$]).pipe(
      map(([getComptetionDDByFilter, getStateDD, ageCategory, GetPartASection4, formStatus]) => {
        this.SectionFourData = GetPartASection4
        if (this.SectionFourData.length == 0) this.AddNewField();
        this.competitionDDArray = [...getComptetionDDByFilter];
        this.competitionDDArrayLastTwoYear = [...getComptetionDDByFilter]
        for (let i of this.competitionDDArray) { if (i.tournament_year == '2021' || i.tournament_year == '2022') this.competitionDDArrayLastTwoYear.push(i) }
        this.stateDDArray = getStateDD;
        this.ageCategoryArray = ageCategory
        this.SectionFourData.forEach((x: any, index: any) => {
          this.FirstStepFormArray.push(this.CompetitionOrganizedInLastTwoYears(x, index))
        })
        if (!formStatus.IsEditable) {
          this.isDisabled = true
          this.sectionFourthForm.disable({ onlySelf: this.isDisabled })
        }
        return true;
      }), catchError(async (err) => console.log(err))
    )
  }

  CheckForIsEditable(formDataValue?: any, formData?: any) {
    if (this.isDisabled) this.GoToNextForm()
    else this.SaveForm(formDataValue, formData)
  }

  showLoader!: boolean
  SaveForm(formDataValue: any, formData?: any) {
    
    this.showLoader = true
    let Competitions_organized: Array<any> = formDataValue.firstSection.map((element: any, index: any) => {
      element.Best5 = element.Best5.toString()
      return element
    });
    if (!formData.valid) {
      this.sectionFourthForm.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
      this.showLoader = false
    } else {
      this._partBservice.SaveBriefReportNationalChampionSenior(this.userDetail.user_id, this.ACTCRouteData.actionYear, this.userDetail.sportId, this.ACTCRouteData.actC_Id, Competitions_organized).pipe(
        takeUntil(this.unsubscribe)).subscribe({
          next: ((response: any) => {
            if (response) {
              this.showLoader = false
              this.dataFromChild.emit(this.formListData)
              this._alert.ShowSuccess("Data Saved Successfully.")
            } else {
              this._alert.ShowWarning("Unable to save form.", 0, "Please try again.", true)
            }
          }),
          error: (error) => {
            this._alert.ShowWarning("Error", 0, error, true)
            this.showLoader = false
          }
        })
    }
  }

  AddNewField() {
    this.FirstStepFormArray.push(this.CompetitionOrganizedInLastTwoYears());
  }

  setVanueDetailsOnComptetionSelection(tId: any, index: number, formArray: any) {
    if (tId != undefined) {
      this._actc.GetComptetionDetails(tId).pipe(takeUntil(this.unsubscribe)).subscribe({
        next: ((res: any) => {
          console.log(res);
          formArray.controls[index].get('Center_Name').patchValue(res?.place)
          formArray.controls[index].get('State_Id').patchValue(res?.state_id)
          formArray.controls[index].get('State')?.patchValue(res?.state)
          formArray.controls[index].get('city').patchValue(res?.city)
          formArray.controls[index].get('City_Id').patchValue(res?.city_id)
          formArray.controls[index].get('From_Date').patchValue(this._actcCommon.ConvertStringToCalendarDateFormat(res?.from_date))
          formArray.controls[index].get('To_Date').patchValue(this._actcCommon.ConvertStringToCalendarDateFormat(res?.to_date))
        })
      })
    }
  }


  GoToPreviousForm() {
    this.dataFromChild.emit("Form_PartB_02")
  }

  GoToNextForm() {
    this.dataFromChild.emit("Form_PartB_04")
  }


  PatchValue(index: number, formControlName: string, valueToBePatched: any) {
    if (formControlName == ("fromDate" || "toDate")) {
      this.FirstStepFormArray.controls[index].get(formControlName)?.patchValue(this._actcCommon.ConvertStringToCalendarDateFormat(valueToBePatched))
    } else {
      this.FirstStepFormArray.controls[index].get(formControlName)?.patchValue(valueToBePatched)
    }
  }

  DisableAddButton(form: any) {
    return this._actcCommon.DisableWhenFormIsInvalid(form)
  }

  RemoveField(index: number, event?: any) {
    const elementId = event.target.id
    let step = this.FirstStepFormArray
    step?.removeAt(index)
    let newData: any
  }

  private CompetitionOrganizedInLastTwoYears(data?: ICompetitionDetailAndEventDD, index?: any) {
    return this._fb.group({
      ID: [data?.ID || 0],
      TournamentId: [data?.TournamentId || ''],
      TournamentName: [data?.TournamentName || "0"],
      Category: [data?.Category || "senior"],
      Level: [data?.Level || "International"],
      year: [data?.year || this.ACTCRouteData.actionYear],
      SportId: [data?.SportId || this.userDetail?.sportId],
      State_participate: [data?.State_participate, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,2}$/)])],
      Athlete_participate: [data?.Athlete_participate, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      Best5: [this.ConverttoInt(data?.Best5), Validators.required],
      Remarks: [data?.Remarks || "", Validators.compose([Validators.pattern(/^[A-Za-z0-9-() ,]{0,100}$/)])],
      Age_Category: [data?.Age_Category || "", Validators.required],
      Center_Name: [data?.Center_Name || ""],
      State_Id: [data?.State_Id || ''],
      City_Id: [data?.City_Id],
      city: [data?.city || ""],
      From_Date: [data?.From_Date || ""],
      To_Date: [data?.To_Date || ""],
      State: [data?.State || ""],
      ACTC_ID:[this.ACTCRouteData.actC_Id]
    })
  }

  ConverttoInt(data: any) {
    return data != undefined ? data?.split(',').map(Number) : []
  }

  protected MinMaxDate(formArrayName: FormArray, formControlName: string, index: number) {
    return this._actcCommon.MinMaxDate(formArrayName, formControlName, index)
  }

  get FirstStepFormArray() {
    return this.sectionFourthForm.controls['firstSection'] as FormArray;
  }

  get FieldRequiredError() {
    return "This Field Is Required"
  }

  get ParticiaptingStatesError() {
    return "Invalid Number"
  }

  ngOnDestroy() {
    this.unsubscribe.next(1)
    this.unsubscribe.complete()
  }

}