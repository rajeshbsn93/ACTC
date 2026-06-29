import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgSelectComponent } from '@ng-select/ng-select';
import { forkJoin, map, Observable, Subject, takeUntil } from 'rxjs';
import { IFormList, IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
import { CommonFormsService, IAgeCategoryDD, IGetCompetitionList } from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { ICompetitionAdd, IDomesticCurrentStatu, PartFService } from 'src/app/_common/services/actc-forms-service/part-f.service';
import { ActcFormsService } from 'src/app/_common/services/actc-forms.service';
import { AlertService } from 'src/app/_common/services/alert.service';
import { DoActcService } from 'src/app/_common/services/manage-actc/do-actc.service';

@Component({
  selector: 'part-f03',
  templateUrl: './part-f03.component.html',
  styleUrls: ['./part-f03.component.scss'],
  providers: [PartFService]
})
export class PartF03Component implements OnInit {


  partThreeForm: FormGroup
  @Input() ACTCRouteData!: IRouteDataFromManageACTC;
  @Input() formListData!: IFormList;
  @Input() userData!: IUserCredentials;
  sourceOfFundingArr: ISourceOfFundingArr[] = [{ id: 1, fundingSource: 'Sponsorship from GOI' }, { id: 2, fundingSource: 'Partial' }, { id: 3, fundingSource: 'Granted' }]
  unsubscribe: Subject<any> = new Subject();
  isDisabled: boolean = false

  constructor(private _fb: FormBuilder, private _actcCommon: CommonFormsService, private _ACTCDOservice: DoActcService,
    private _partFService: PartFService, private _alert: AlertService, private _router: Router, private _actcForms: ActcFormsService) {
    this.partThreeForm = this.AddFormGroup()
  }

  AddFormGroup() {
    return this._fb.group({
      currentStatus: this._fb.array([]),
      addCompetition: this._fb.array([])
    })
  }

  ngOnInit() {
    this.GetData()
  }

  completeData$ = new Observable();
  masterCompetitionArr: Array<IGetCompetitionList> = [];
  masterAgeDD: Array<IAgeCategoryDD> = [];
  addCompetitionArr: Array<IGetCompetitionList> = [];
  occurence: any = {} //change it's type to more stricter version
  ageCatOccurence: Array<IAgeCategoryOccurence> = [];
  ageCategoryArr: Array<any> = [{ id: 1, value: 'Male' }, { id: 2, value: 'Female' }, { id: 3, value: 'Both' }];


  GetData() {
    // let ageCategory$ = this._actcCommon.GetAgeGroupDD()
    let ageCategory$ = this._actcCommon.getAgeDD$;
    let competitionList$ = this._actcCommon.GetCompetitionList(this.ACTCRouteData.actC_Id, "", "national", 0)
    let GetDomesticCompetitionStructure$ = this._partFService.GetDomesticCompetitionStructure(this.ACTCRouteData.actC_Id);
    let flowStatus$ = this._actcCommon.FormSubmitFlowStatus(this.userData.user_id, this.ACTCRouteData.actC_Id, this.userData.role_id)

    this.completeData$ = forkJoin([ageCategory$, GetDomesticCompetitionStructure$, competitionList$, flowStatus$]).pipe(
      map(([ageCategory, GetDomesticCompetitionList, competitionList, flowStatus]) => {
        this.masterCompetitionArr = [...competitionList]
        this.masterAgeDD = [...ageCategory]
        this.addCompetitionArr = this.masterCompetitionArr.filter(x => x.tournament_year >= this.ACTCRouteData.actionYear)
        this.isDisabled = !flowStatus.IsEditable

        if (GetDomesticCompetitionList.Competition_Add != null && GetDomesticCompetitionList.Domestic_Current_Status != null) {
          let a: Array<number> = []
          for (let [i, dcs] of GetDomesticCompetitionList.Domestic_Current_Status.entries()) {
            a[i] = this.ConverttoInt(dcs.Age_Group)
          }
          let b: Array<number> = [...a.flat().sort()]
          for (let num of b) {
            this.occurence[num] = this.occurence[num] ? this.occurence[num] + 1 : 1
          }

          GetDomesticCompetitionList.Competition_Add.forEach(x => {
            this.AddCompetitionFormArray.push(this.AddCompetitionInputField(x))
          })
          GetDomesticCompetitionList.Domestic_Current_Status.forEach(x => {
            this.CurentStatusFormArray.push(this.CurentStatusInputField(x))
          })
        }
        if (GetDomesticCompetitionList.Competition_Add.length == 0) this.AddCompetitionFormArray.push(this.AddCompetitionInputField());
        if (GetDomesticCompetitionList.Domestic_Current_Status.length == 0) this.CurentStatusFormArray.push(this.CurentStatusInputField())
        this.ageCatOccurence = this.masterAgeDD.map((ele: any) => {
          ele.count = this.occurence[ele.id] ? this.occurence[ele.id] : 0
          return ele
        })
        if (flowStatus.IsEditable == false) this.partThreeForm.disable();
        return true
      })
    )
  }

  @Output() dataFromChild: any = new EventEmitter();
  Save(formDataValue: any, formData: any) {
    if (!formData.valid) {
      this.partThreeForm.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    } else {
      let Domestic_Current_Status: Array<any> = formDataValue.currentStatus.map((element: IDomesticCurrentStatu, index: any) => {
        element.Age_Group = element.Age_Group.toString()
        return element
      });
      this._partFService.Save_Domestic_Competition_Structure(this.userData.user_id, this.ACTCRouteData.actC_Id, Domestic_Current_Status, formDataValue.addCompetition).pipe(takeUntil(this.unsubscribe)).subscribe({
        next: (response) => {
          if (response) {
            this.NavigateToManageActc()
            this._alert.ShowSuccess("Data Saved Successfully")
          }
          else this._alert.ShowWarning('unexpected error accured', 0, "Please contact to your administrator.", true, "OK");
        }
      })
    }
  }

  SaveFinalData(form: any, formData: any) {
    if (!formData.valid) {
      this.partThreeForm.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    } else {
      this._alert.showConfirmation('Are you sure?', "You won't be able to revert this!", 'Continue').then((result) => {
        if (result.isConfirmed) {
          this.Save(form, formData)
          this._ACTCDOservice.SubmitForm(this.userData.user_id, this.ACTCRouteData.actC_Id, this.userData.role_id, 'N/A').pipe(takeUntil(this.unsubscribe)).subscribe(res => {
            if (res) {
              this, this._alert.ShowSuccess('Your data has submitted successfully.')
            }
            else this._alert.ShowWarning('unexpected error accured', 0, "Please contact to your administrator.", true, "OK");
          })
        }
      })
    }
  }

  setCompetitionDetails(tId: any, index: number, formArray: any) {
    if (tId != undefined) {
      this._actcForms.GetComptetionDetails(tId).pipe(takeUntil(this.unsubscribe)).subscribe({
        next: ((res: any) => {
          formArray.controls[index].get('Venue').patchValue(res?.place + ',' + res.state + ',' + res.city)
          formArray.controls[index].get('Start_Date').patchValue(this._actcCommon.ConvertStringToCalendarDateFormat(res?.from_date))
          formArray.controls[index].get('End_Date').patchValue(this._actcCommon.ConvertStringToCalendarDateFormat(res?.to_date))
        })
      })
    }
  }

  NextButton(editableStatus: boolean, form: any, formData: any) {
    if (editableStatus) this.NavigateToManageActc()
    else this.Save(form, formData)
  }

  goToPreviousSection() {
    this.dataFromChild.emit("Form_PartF_02");
  }

  DisableAddButton(form: any) {
    return this._actcCommon.DisableWhenFormIsInvalid(form)
  }

  NavigateToManageActc() {
    this._router.navigate(['/manage-actc'])
  }

  AgeCategoryDDChange(data: NgSelectComponent) {
    console.log(data.selectedValues)
    console.log(data.selectableGroupAsModel);


  }

  get CurentStatusFormArray() {
    return this.partThreeForm?.controls['currentStatus'] as FormArray;
  }

  get AddCompetitionFormArray() {
    return this.partThreeForm?.controls['addCompetition'] as FormArray;
  }

  AddNewField(section: string) {
    if (section == 'first') this.CurentStatusFormArray?.push(this.CurentStatusInputField())
    if (section == 'second') this.AddCompetitionFormArray?.push(this.AddCompetitionInputField())
    // this.itemsFormArray.push(this._fb.group({...this.competitionRowSchema}));
  }

  removeCompetitionRow(index: number, formArrayControls: FormArray) {
    formArrayControls.removeAt(index)
  }

  private CurentStatusInputField(data?: IDomesticCurrentStatu) {
    return this._fb.group({
      Id: [data?.Id || 0],
      Competition_Id: [data?.Competition_Id || '', Validators.required],
      Competition_Name: [data?.Competition_Name || 'N/A',],
      Age_Group: [this.ConverttoInt(data?.Age_Group) || '', Validators.required],
      Age_Category: [data?.Age_Category || '', Validators.required],
      No_Of_States: [data?.No_Of_States || '', Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      Start_Date: [data?.Start_Date || ''],
      End_Date: [data?.End_Date || ''],
      Total_Days: [data?.Total_Days || '0'],
      Venue: [data?.Venue || ''],
      Sport_Id: [data?.Sport_Id || this.userData.sportId],
      year: [data?.year || this.ACTCRouteData.actionYear]
    })
  }

  private AddCompetitionInputField(data?: ICompetitionAdd) {
    return this._fb.group({
      Competition_Id: [data?.Competition_Id || '', Validators.required],
      Competition_Name: [data?.Competition_Name || '',],
      Age_Group: [data?.Age_Group || '', Validators.required],
      Proposed_Expenditure: [data?.Proposed_Expenditure || '', Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,9}$/)])],
      FundingSource_Id: [data?.FundingSource_Id || '', Validators.required],
      Id: [data?.Id || 0],
      Sport_Id: [data?.Sport_Id || this.userData.sportId],
      year: [data?.year || this.ACTCRouteData.actionYear],
    })
  }

  private ConverttoInt(data: any) {
    return data != undefined ? data?.split(',').map(Number) : []
  }

  ngOnDestroy(): void {
    this.unsubscribe.next(1);
    this.unsubscribe.complete();
  }

}

export interface ISourceOfFundingArr {
  id: number,
  fundingSource: string
}

export interface IAgeCategoryOccurence extends IAgeCategoryDD {
  count: number
}