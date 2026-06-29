import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, Validators } from '@angular/forms';
import { el } from 'date-fns/locale';
import { concatMap, forkJoin, map, Observable, Subject, takeUntil } from 'rxjs';
import { IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
import { EstimateExpenditurePipe } from 'src/app/_common/pipes/estimated-expenditure.pipe';
import { CommonFormsService, ICompetetionDD, ICurrencyDD, IFormList, IGetCompetitionList, IStakeHolderDD } from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { ACTCFormsPartDService, ICoachandsupportstafflist, IPartDSectionTwo, IRequirementAdministrativeList } from 'src/app/_common/services/actc-forms-service/part-d.service';
import { PartEService } from 'src/app/_common/services/actc-forms-service/part-e.service';
import { ActcFormsService } from 'src/app/_common/services/actc-forms.service';
import { AlertService } from 'src/app/_common/services/alert.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { FinYearDateValidation } from 'src/app/_common/utilities/nsf.util'
import { validate } from 'webpack';

@Component({
  selector: 'part-e02',
  templateUrl: './part-e02.component.html',
  styleUrls: ['./part-e02.component.css']
})
export class PartE02Component implements OnInit {

  sectionTwoForm: any;
  @Input() ACTCRouteData!: IRouteDataFromManageACTC;
  userData!: IUserCredentials;
  @Output() dataFromChild = new EventEmitter()
  @Input() formListData!: IFormList;
  loaderMain: boolean = false;

  constructor(private _fb: FormBuilder, private _alert: AlertService,
    private _actcCommon: CommonFormsService, private _partEservice: PartEService, private _estimatedExpPipe: EstimateExpenditurePipe, private _ACTCforms: ActcFormsService, private _localStorage: StorageService
  ) { }

  staffType: Array<any> = ["Coach", "Support Staff"]
  teamComposition: Array<any> = ["Male", "Female", "Mixed"]
  tenureType: Array<any> = ["Monthly", "Daily", "Regular Basis"]
  isDisabled: boolean = false;
  ngOnInit(): void {
    this.presentYear = this.ACTCRouteData.actionYear;
    this.userData = this._localStorage.GetUserAllCredentials();
    this.sectionTwoForm = this.AddFormGroup();
    this.GetData()
  }

  AddFormGroup() {
    return this._fb.group({
      sectionOne: this._fb.array([]),
      sectionTwo: this._fb.array([]),
      sectionThree: this._fb.array([])
    });
  }

  DisableAddButton(form: FormArray) {
    return this._actcCommon.DisableWhenFormIsInvalid(form)
  }

  competitionDD$: Observable<IGetCompetitionList[]> = new Observable()
  competitionDDArr: Array<any> = []

  currencyDD$: Observable<ICurrencyDD[]> = new Observable()
  currencyArray: Array<any> = []

  coachAndSupport$: Observable<IStakeHolderDD[]> = new Observable()
  coachAndSupport: Array<any> = [];


  getCompleteSectionTwoData$: Observable<any> = new Observable()
  presentYear: any;

  flowStatusOfFinalSubmit$: Observable<any> = new Observable();
  flowStatusOfFinalSubmit: any

  @ViewChild("dateOfJoining") dateOfJoining!: ElementRef
  GetData() {
    this.competitionDD$ = this._actcCommon.GetCompetitionList(this.ACTCRouteData.actC_Id, '', '', this.presentYear);
    let Get_PlannedInitiative$ = this._partEservice.Get_PlannedInitiative(this.ACTCRouteData.actC_Id);
    this.currencyDD$ = this._actcCommon.GetCurrencyList();
    this.coachAndSupport$ = this._actcCommon.GetStakeholderDesignationDD("Coach,Support Staff");
    this.flowStatusOfFinalSubmit$ = this._actcCommon.FormSubmitFlowStatus(this.userData.user_id, this.ACTCRouteData.actC_Id, this.userData.role_id)

    this.getCompleteSectionTwoData$ = forkJoin([
      this.competitionDD$,
      Get_PlannedInitiative$,
      this.currencyDD$,
      this.coachAndSupport$,
      this.flowStatusOfFinalSubmit$
    ]).pipe(
      map(([competitionDD,
        Get_PlannedInitiative,
        currencyDD,
        coachAndSupport,
        flowStatusOfFinalSubmit
      ]) => {
        this.flowStatusOfFinalSubmit = flowStatusOfFinalSubmit
        this.competitionDDArr = [...competitionDD]
        this.currencyArray = [...currencyDD]
        this.coachAndSupport = [...coachAndSupport]
        this.CheckForCoachAndSupportStaffData(Get_PlannedInitiative.coachandsupportstafflist);
        this.CheckForRequirementAdministrativeList(Get_PlannedInitiative.RequirementAdministrativeList);
        if (this.flowStatusOfFinalSubmit.IsEditable == false) {
          this.sectionTwoForm.disable();
          this.isDisabled = true;
        }
        return true
      })
    )
  }

  CheckForCoachAndSupportStaffData(arr: Array<ICoachandsupportstafflist>) {
    let national: Array<ICoachandsupportstafflist> = [], international: Array<ICoachandsupportstafflist> = []
    for (let ele of arr) {
      if (ele.Level == "National") national.push(ele)
      if (ele.Level == "International") international.push(ele)
    }
    if (international.length == 0) this.AddNewData('stepOne')
    else {
      for (let index = 0; index < international.length; index++) {
        this.PopulateDesignationDDAndAddFields(this.FormArrayOne, international[index], "firstSection", index)
      }
    }
    if (national.length == 0) this.AddNewData('stepTwo')
    else {
      for (let index = 0; index < national.length; index++) {
        this.PopulateDesignationDDAndAddFields(this.FormArrayTwo, national[index], "secondSection", index)
      }
    }
  }

  private PopulateDesignationDDAndAddFields(formArray: FormArray, object: ICoachandsupportstafflist, section: string, index: number) {
    if (section == 'firstSection') formArray.push(this.AddForeignCoachesAndSupportStaff(object, section, index))
    if (section == 'secondSection') formArray.push(this.AddNationalCoachesAndSupportStaff(object, section, index))

    this.CompositionOptions(object.Stafftype, section, index)
    this.GetCompetitionDetail(object.tournament_Id, index, section, formArray, 'auto')
  }

  CheckForRequirementAdministrativeList(array: Array<IRequirementAdministrativeList>) {
    this.PushAdministrativeFields(this.FormArrayThree, array);
  }

  PushAdministrativeFields(
    formArrayName: FormArray,
    data: Array<IRequirementAdministrativeList>
  ) {
    if (data.length == 0) {
      formArrayName.push(this.AddAdministrative());
    } else {
      data.forEach((x) => {
        formArrayName.push(this.AddAdministrative(x));
      });
    }
  }


  unsubscribe: Subject<any> = new Subject()
  sectionOneDesignationArray: Array<any> = []
  sectionTwoDesignationArray: Array<any> = []

  NewSelectStaffType(event: any, index: number, formArrayName: any, formControleName: any) {
    formControleName.controls[index].get('Designation_Id')?.setValue('')
    this.CompositionOptions(event.target.value, formArrayName, index);
  }

  CompositionOptions(staffType: any, formArrayName: any, index: number) {
    if (formArrayName == 'firstSection') {
      if (staffType == 'Coach')
        this.sectionOneDesignationArray[index] = this.coachAndSupport.filter(element => { return (element.type == staffType) ? element : '' })
      if (staffType == 'Support Staff')
        this.sectionOneDesignationArray[index] = this.coachAndSupport.filter(element => { return (element.type == staffType) ? element : '' })
    }
    if (formArrayName == 'secondSection') {
      if (staffType == 'Coach')
        this.sectionTwoDesignationArray[index] = this.coachAndSupport.filter(element => { return (element.type == staffType) ? element : '' })
      if (staffType == 'Support Staff')
        this.sectionTwoDesignationArray[index] = this.coachAndSupport.filter(element => { return (element.type == staffType) ? element : '' })
    }
  }

  GetCompetitionDetail(competitionId: any, index: number | any, formArrayName: string | any, ArrayName: any, chnageMethod: string) {
    if (competitionId == '-1') {
      ArrayName.controls[index]?.disable();
      ArrayName.controls[index]?.get('tournament_Id')?.enable();

      let formControleArrNumber: Array<string> = ['Designation_Id', 'TenureTime', 'Salary', 'CurrencyType', 'CurrencyRate', 'Total_Expenditure']
      for (let ctrl of formControleArrNumber) {
        ArrayName.controls[index]?.get(ctrl)?.setValue(0);
      }

      let formControleArrString: Array<string> = ['Stafftype', 'team_composition', 'venue', 'Remarks', 'TenureType']
      for (let ctrl of formControleArrString) {
        ArrayName.controls[index]?.get(ctrl)?.setValue('0');
      }
    } else {
      if (competitionId != undefined) {
        ArrayName.controls[index]?.enable();
        if (chnageMethod == 'change' && formArrayName == 'firstSection') {
          let formControleArr: Array<string> = ['Stafftype', 'Designation_Id', 'team_composition', 'TenureType', 'CurrencyType']
          for (let ctrl of formControleArr) {
            ArrayName.controls[index]?.get(ctrl)?.setValue('');
          }
        }
        this._actcCommon.GetComptetionDetails(competitionId).pipe(takeUntil(this.unsubscribe)).subscribe({
          next: (response) => {
            if (response != undefined) {
              if (formArrayName == "firstSection" && index >= 0) this.SetVenue(this.FormArrayOne, index, response)
              if (formArrayName == "secondSection" && index >= 0) this.SetVenue(this.FormArrayTwo, index, response)
            }
          }
        })
      }
    }
  }

  SetVenue(formArray: FormArray, index: number, obj: any) {
    formArray.controls[index].get("venue")?.setValue(obj?.state + "," + obj?.place + "," + obj?.city + "," + (obj?.country || ''))
  }

  NextButton(editableStatus: boolean, formData: any, form: any) {
    if (editableStatus) this.dataFromChild.emit(this.formListData)
    else this.SaveForm(formData, form)
  }

  SaveForm(formData: any, form: any) {
    let rawData = form.getRawValue()
    let coachSupportStaffList = [
      ...rawData.sectionOne,
      ...rawData.sectionTwo,
    ];
    let adminList = [...rawData.sectionThree];

    if (!form.valid) {
      this.sectionTwoForm.markAllAsTouched()
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    } else {
      this.loaderMain = true
      this._partEservice.Save_PlannedInitiative(this.userData.user_id, this.userData.sportId, this.presentYear, "ki_junior", this.ACTCRouteData.actC_Id,
        coachSupportStaffList, adminList).pipe(
          concatMap(event => this._actcCommon.SaveFormStatus(this.formListData.form_Id, this.presentYear, this.userData.sportId, this.ACTCRouteData.actC_Id)),
          takeUntil(this.unsubscribe)).subscribe({
            next: (response) => {
              this.loaderMain = false;
              if (!response) {
                this._alert.ShowWarning("Form has not been submitted.An error occured")
              } else {
                this._alert.ShowSuccess("Data Saved Successfully")
                this.dataFromChild.emit(this.formListData)
              }
            },
            error: (error: HttpErrorResponse) => {
              this.loaderMain = false;
              this._alert.ShowWarning('Error', 0, error.message, true, "OK");
            }
          })
    }
  }

  SelectedDate(formArrayControls: FormArray, index: number, FromDateControl: string, ToDateControl: string) {
    FinYearDateValidation(formArrayControls, index, FromDateControl, ToDateControl);
  }

  GoToSectionOne() {
    this.dataFromChild.emit('Form_PartE_01');
  }

  AddNewData(type: any) {
    if (type == 'stepOne') this.FormArrayOne.push(this.AddForeignCoachesAndSupportStaff(undefined, "sectionOne"));
    if (type == 'stepTwo') this.FormArrayTwo.push(this.AddNationalCoachesAndSupportStaff(undefined, "sectionTwo"));
    if (type == 'stepThree') this.FormArrayThree.push(this.AddAdministrative());
  }

  RemoveField(index: number, type: any) {
    if (type == 'firstSection') this.FormArrayOne.removeAt(index);
    if (type == 'secondSection') this.FormArrayTwo.removeAt(index);
    if (type == "thirdSection") this.FormArrayThree.removeAt(index);
  }

  protected MinMaxDate(formArrayName: FormArray, formControlName: string, index: number) {
    return this._actcCommon.MinMaxDate(formArrayName, formControlName, index)
  }

  get FormArrayOne() {
    return this.sectionTwoForm.controls['sectionOne'] as FormArray;
  }

  get FormArrayTwo() {
    return this.sectionTwoForm.controls['sectionTwo'] as FormArray;
  }

  get FormArrayThree() {
    return this.sectionTwoForm.controls['sectionThree'] as FormArray;
  }

  get DatesOfCompetetionDFMin() {
    return `${this.presentYear}-04-01`
  }

  get DatesOfCompetetionDFMax() {
    return `${+this.presentYear + 1}-03-31`
  }

  get DatesOfCompetetionDTMin() {
    return `${this.presentYear}-04-01`
  }

  get DatesOfCompetetionDTMax() {
    return `${+this.presentYear + 1}-03-31`
  }

  resetEstimatedExpendure(index: number, formArrayName: any, type: any) {
    if (type == 'sectionOne') formArrayName.controls[index].get('CurrencyRate').setValue('');
    if (type == 'sectionTwo') formArrayName.controls[index].get('Salary').setValue('')
  }

  setvalidatorsAndEstimatedForFirstStep(index: number, tenure: any, salary: any, currencyConversionRate: any) {
    if (tenure == '' || salary == '') {
      this._alert.ShowWarning('Invalid data input', 0, "Please enter TENURE And SALARY First.", true, "OK");
      this.FormArrayOne.controls[index].get('Salary')?.setValue('');
      this.FormArrayOne.controls[index].get('CurrencyRate')?.setValue('');
    }
    let EstimateExpenditure = (tenure * salary * currencyConversionRate)
    this.FormArrayOne.controls[index].get("Total_Expenditure")?.setValue(EstimateExpenditure)
  }

  EstimatedExpenditureForSecondStep(index: any, tenure: any, salary: any) {
    if (tenure == '') {
      this._alert.ShowWarning('Invalid data input', 0, "Please enter TENURE First.", true, "OK");
      this.FormArrayTwo.controls[index].get('Salary')?.setValue('');
    }
    let EstimateExpenditure = (tenure * salary)
    this.FormArrayTwo.controls[index].get("Total_Expenditure")?.setValue(EstimateExpenditure)
  }

  EstimatedExpenditureForThirdSection(index: number, Date_of_Joining: any, Contract_Expiry_Date: any, Salary: any) {
    if (Date_of_Joining == '' || Contract_Expiry_Date == '') {
      this._alert.ShowWarning('Invalid data input', 0, "Please enter DATE OF JOINING And DATE OF CONTRACT EXPIRY First.", true, "OK");
      this.FormArrayThree.controls[index].get('Salary')?.setValue('');
    }
    else {
      let EstimateExpenditure = this._estimatedExpPipe.transform(Date_of_Joining, Contract_Expiry_Date, Salary);
      this.FormArrayThree.controls[index].get('Total_Expenditure')?.setValue(EstimateExpenditure)
    }
  }

  private AddForeignCoachesAndSupportStaff(data?: ICoachandsupportstafflist, section?: string, index?: number) {
    return this._fb.nonNullable.group({
      ID: [data?.ID || 0],
      Designation_Id: [data?.Designation_Id || '', Validators.compose([Validators.required])],
      Designation: [data?.Designation || ''],
      Stafftype: [data?.Stafftype || '', Validators.compose([Validators.required])],
      team_composition: [this._actcCommon.CapitalizeFirstLetterOfString(data?.team_composition) || '', Validators.compose([Validators.required])],
      tournament_Id: [data?.tournament_Id || '', Validators.required],
      tournament_name: [data?.tournament_name || ''],
      TenureType: [data?.TenureType || '', Validators.compose([Validators.required])],
      TenureTime: [data?.TenureTime, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      Salary: [data?.Salary, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,6}$/)])],
      CurrencyType: [data?.CurrencyType || '', Validators.required],
      CurrencyRate: [data?.CurrencyRate || '', Validators.compose([Validators.required, Validators.pattern(/^\d{0,6}(\.\d{1,4})?$/)])],
      Remarks: [data?.Remarks || '', Validators.compose([Validators.pattern(/^[ A-Za-z0-9_@./#&+-/s]{0,100}$/)])],
      Category: [data?.Category || 'KI_Junior'],
      Level: [data?.Level || 'International'],
      venue: [{ value: data?.venue || '', disabled: true }],
      Total_Expenditure: [data?.Total_Expenditure || ''],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    });
  }

  private AddNationalCoachesAndSupportStaff(data?: ICoachandsupportstafflist, section?: string, index?: number) {
    return this._fb.nonNullable.group({
      ID: [data?.ID || 0],
      Designation_Id: [data?.Designation_Id || '', Validators.compose([Validators.required])],
      Designation: [data?.Designation || ''],
      Stafftype: [data?.Stafftype || '', Validators.compose([Validators.required])],
      team_composition: [this._actcCommon.CapitalizeFirstLetterOfString(data?.team_composition) || '', Validators.compose([Validators.required])],
      tournament_Id: [data?.tournament_Id || '', Validators.required],
      tournament_name: [data?.tournament_name || ''],
      TenureType: [data?.TenureType || '', Validators.compose([Validators.required])],
      TenureTime: [data?.TenureTime, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      Salary: [data?.Salary, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,6}$/)])],
      CurrencyType: [data?.CurrencyType || 0],
      CurrencyRate: [data?.CurrencyRate || 0],
      Remarks: [data?.Remarks || '', Validators.compose([Validators.pattern(/^[ A-Za-z0-9_@./#&+-/s]{0,100}$/)])],
      Category: [data?.Category || 'KI_Junior'],
      Level: [data?.Level || 'National'],
      venue: [{ value: data?.venue || '', disabled: true }],
      Total_Expenditure: [data?.Total_Expenditure || ''],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    });
  }

  private AddAdministrative(data?: IRequirementAdministrativeList) {
    return this._fb.group({
      ID: [data?.ID || 0],
      Designation: [data?.Designation || "", Validators.compose([Validators.required, Validators.pattern(/^[ A-Za-z0-9_@./#&+-/s]{0,100}$/)])],
      TenureType: [data?.TenureType || "", Validators.compose([Validators.required])],
      Date_of_Joining: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Date_of_Joining) || "", Validators.compose([Validators.required])],
      Contract_Expiry_Date: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Contract_Expiry_Date) || "", Validators.compose([Validators.required])],
      Total_Days: [data?.Total_Days || 0],
      Salary: [data?.Salary, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,6}$/)])],
      Remarks: [data?.Remarks || "", Validators.compose([Validators.pattern(/^[ A-Za-z0-9_@./#&+-/s]{0,100}$/)])],
      Category: [data?.Category || "Junior"],
      Total_Expenditure: [data?.Total_Expenditure || ''],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    })
  }

  private CheckForLevelType(sectionName: string | undefined) {
    return (sectionName == "sectionTwo") ? "National" : "International"
  }
}
