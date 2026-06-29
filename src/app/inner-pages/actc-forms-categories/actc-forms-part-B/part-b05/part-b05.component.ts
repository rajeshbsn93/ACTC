import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { concatMap, forkJoin, map, Observable, Subject, takeUntil } from 'rxjs';
import { IFormList, IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
import { EstimateExpenditurePipe } from 'src/app/_common/pipes/estimated-expenditure.pipe';
import { CommonFormsService, ICurrencyDD } from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { Coachandsupportstafflist, IGetPartASectionSix, RequirementAdministrativeList } from 'src/app/_common/services/actc-forms-service/part-a.service';
import { PartBService } from 'src/app/_common/services/actc-forms-service/part-b.services';
import { ActcFormsService } from 'src/app/_common/services/actc-forms.service';
import { AlertService } from 'src/app/_common/services/alert.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { FinYearDateValidation } from 'src/app/_common/utilities/nsf.util'
import { CustomAlphanumericValidator, CustomNumericValidator } from 'src/app/_common/validators/basic.validators';
@Component({
  selector: 'part-b05',
  templateUrl: './part-b05.component.html',
  styleUrls: ['./part-b05.component.scss'],
})
export class PartB05Component {
  @Output() dataFromChild: EventEmitter<any> = new EventEmitter<any>();
  @Input() formListData!: IFormList
  @Input() ACTCRouteData!: IRouteDataFromManageACTC;
  @Input() userDetail!: IUserCredentials
  sectionSixForm: FormGroup;

  unsubscribe: Subject<any> = new Subject();
  constructor(private _fb: FormBuilder, private _actcCommon: CommonFormsService,
    private _alert: AlertService, private _localStorage: StorageService, 
    private _estimatedExpPipe: EstimateExpenditurePipe, private _ACTCforms:ActcFormsService,
    private _partBservice:PartBService
  ) {
    this.sectionSixForm = this.AddFormGroup();
  }

  AddFormGroup() {
    return this._fb.group({
      firstSection: this._fb.array([]),
      secondSection: this._fb.array([]),
      thirdSection: this._fb.array([]),
    });
  }

  CheckForIsEditable(formDataValue?: any, formData?: any) {
    if (this.isDisabled) this.dataFromChild.emit(this.formListData)
    else this.SaveForm(formDataValue, formData)
  }

  DisableAddButton(formArrayName: FormArray) {
    return this._actcCommon.DisableWhenFormIsInvalid(formArrayName);
  }

  staffType: Array<any> = ['Coach', 'Support Staff'];
  teamComposition: Array<any> = ['Male', 'Female', 'Mixed'];
  tenureType: Array<any> = ['Monthly', 'Daily', 'Regular Basis'];
  userData!: IUserCredentials;
  ngOnInit() {
    console.log(this.formListData)
    this.userData = this.GetUserDetail();
    this.GetData();
  }

  getSectionSixData$: Observable<IGetPartASectionSix> = new Observable();
  competitionDDArr: Array<any> = [];
  competitionDDArrNational: Array<any> = [];
  competitionDDArrInternational: Array<any> = [];

  currencyDD$: Observable<ICurrencyDD[]> = new Observable();
  currencyArr: Array<any> = [];

  coachAndSupport$: Observable<any> = new Observable();
  coachAndSupport: Array<any> = [];
  completeData$: Observable<any> = new Observable();

  flowStatusOfFinalSubmit$: Observable<any> = new Observable();
  flowStatusOfFinalSubmit: any;
  isDisabled: boolean = false
  GetData() {
    this.getSectionSixData$ = this._partBservice.Get_CoachSupportStaff_Senior(this.ACTCRouteData.actC_Id);
    let competitionDD$ = this._actcCommon.GetCompetitionList(this.ACTCRouteData.actC_Id , '', '',this.ACTCRouteData.actionYear)
    this.currencyDD$ = this._actcCommon.GetCurrencyList();
    this.coachAndSupport$ = this._actcCommon.GetStakeholderDesignationDD("Coach,Support Staff");
    this.flowStatusOfFinalSubmit$ = this._actcCommon.FormSubmitFlowStatus(this.userData.user_id, this.ACTCRouteData.actC_Id, this.userData.role_id);

    this.completeData$ = forkJoin([competitionDD$, this.currencyDD$,
      this.getSectionSixData$, this.coachAndSupport$, this.flowStatusOfFinalSubmit$]).pipe(
        map(
          ([competionDD, currencyDD, sectionSixData, coachAndSupport, flowStatusOfFinalSubmit], index) => {
            console.log(competionDD);
            
            this.flowStatusOfFinalSubmit = flowStatusOfFinalSubmit
            if (this.flowStatusOfFinalSubmit.IsEditable == false) this.isDisabled = true;
            this.competitionDDArr = [...competionDD];
            this.competitionDDArrNational = this.competitionDDArr.filter(x => { return x.tournament_level == 'National' })
            this.competitionDDArrInternational = this.competitionDDArr.filter(x => { return x.tournament_level == 'International' })
            this.currencyArr = [...currencyDD];
            this.coachAndSupport = [...coachAndSupport];
            this.CheckForCoachAndSupportStaffData(sectionSixData.coachandsupportstafflist);
            this.CheckForRequirementAdministrativeList(sectionSixData.RequirementAdministrativeList);
            if (this.isDisabled) this.sectionSixForm.disable();
            return true;
          }
        )
      );
  }

  SaveForm(formData: any, form: any) {
    let rawData = form.getRawValue()
    let coachSupportStaffList = [
      ...rawData.firstSection,
      ...rawData.secondSection,
    ];
    let adminList = [...rawData.thirdSection];
    if (!form.valid) {
      this.sectionSixForm.markAllAsTouched()
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    } else {
      this._partBservice
        .Save_CoachSupportStaff_Senior(this.userData.user_id, this.userData.sportId,
          this.ACTCRouteData.actionYear, 'Senior', this.ACTCRouteData.actC_Id ,coachSupportStaffList, adminList
        )
        .pipe(
          concatMap(formStatus => this._actcCommon.SaveFormStatus(this.formListData.form_Id, this.ACTCRouteData.actionYear, this.userData.sportId,this.ACTCRouteData.actC_Id)),
          takeUntil(this.unsubscribe)
        )
        .subscribe({
          next: (response) => {
            this.dataFromChild.emit(this.formListData)
            this._alert.ShowSuccess("Data Saved Successfully")
          },
        })
    }
  }
  SelectedDate(formArrayControls: FormArray, index: number, FromDateControl: string, ToDateControl: string) {
    FinYearDateValidation(formArrayControls, index, FromDateControl, ToDateControl);
    this.ThirdFormArray.controls[index].get('Salary')?.setValue('');
  }

  changeComptetion(tournament_Id: any, index: any, section: string, ArrayName: any, changeMethod: string) {
    if (tournament_Id == '-1') {
      this.FirstFormArray.controls[index]?.disable();
      this.FirstFormArray.controls[index]?.get('tournament_Id')?.enable();
      let formControleArr: Array<string> = ['Stafftype', 'Designation_Id', 'team_composition', 'venue', 'TenureType', 'TenureTime', 'Salary', 'CurrencyType', 'CurrencyRate', 'Remarks']
      for (let ctrl of formControleArr) {
        this.FirstFormArray.controls[index]?.get(ctrl)?.setValue(0);
      }
    }
    else {
      if (tournament_Id != undefined) {
        if (changeMethod == 'change' && section=='firstSection') {
          ArrayName.controls[index]?.enable();
          let formControleArr: Array<string> = ['Stafftype', 'Designation_Id', 'team_composition', 'TenureType', 'CurrencyType', 'CurrencyRate', 'Remarks']
          for (let ctrl of formControleArr) {
            ArrayName.controls[index]?.get(ctrl)?.setValue('');
          }
        }
        this._actcCommon.GetComptetionDetails(tournament_Id).pipe(takeUntil(this.unsubscribe)).subscribe({
          next: (response) => {
            if (section == "firstSection" && index >= 0) {
              ArrayName.controls[index].get("venue")?.setValue(response.place + ', ' + response.city + ', ' + response.state + ', ' + response.country)
            }
            if (section == "secondSection" && index >= 0) {
              ArrayName.controls[index].get("venue")?.setValue(response.place + ', ' + response.city + ', ' + response.state + ', ' + response.country)
            }
          }
        })
      }
    }
  }

  CheckForCoachAndSupportStaffData(arr: Array<Coachandsupportstafflist>) {
    let national: Array<Coachandsupportstafflist> = [], international: Array<Coachandsupportstafflist> = []

    if (arr.length >= 1) {
      for (let ele of arr) {
        if (ele.Level == "National") national.push(ele);
        if (ele.Level == "International") international.push(ele);
      }

      for (let index = 0; index < international.length; index++) {
        this.PopulateDesignationDDAndAddFields(this.FirstFormArray, international[index], "firstSection", index);
      }

      for (let index = 0; index < national.length; index++) {
        this.PopulateDesignationDDAndAddFields(this.SecondFormArray, national[index], "secondSection", index);
      }

    } else {
      this.PushForeignCoachAndSupportStaff(this.FirstFormArray, [], 'firstSection');
      this.PushNationalCoachAndSupportStaff(this.SecondFormArray, [], "secondSection");
    }
  }

  private PopulateDesignationDDAndAddFields(formArray: FormArray, object: Coachandsupportstafflist, section: string, index: number) {
    if (section == 'firstSection') formArray.push(this.ForeignCoachesAndSupportStaff(object, section));
    if (section == 'secondSection') formArray.push(this.NationalCoachesAndSupportStaff(object, section));
    this.changeComptetion(object.tournament_Id, index, section, formArray, 'auto');
    this.CompositionOptions(object.Stafftype, section, index);
  }

  CheckForRequirementAdministrativeList(array: Array<RequirementAdministrativeList>) {
    this.PushAdministrativeFields(this.ThirdFormArray, array);
  }

  designationArrFirstSection: Array<any> = [];
  designationArrSecondSection: Array<any> = [];

  NewSelectDropDown(event: any, index: number, formArrayName: any, formControleName: any) {
    formControleName.controls[index].get('Designation_Id')?.setValue('')
    this.CompositionOptions(event.target.value, formArrayName, index);
  }

  CompositionOptions(staffType: any, formArray: any, index: number) {
    if (formArray == 'firstSection') {
      if (staffType == 'Coach')
        this.designationArrFirstSection[index] = this.coachAndSupport.filter(element => { return (element.type == staffType) ? element : '' })
      if (staffType == 'Support Staff')
        this.designationArrFirstSection[index] = this.coachAndSupport.filter(element => { return (element.type == staffType) ? element : '' })
    }
    if (formArray == 'secondSection') {
      if (staffType == 'Coach')
        this.designationArrSecondSection[index] = this.coachAndSupport.filter(element => { return (element.type == staffType) ? element : '' })
      if (staffType == 'Support Staff')
        this.designationArrSecondSection[index] = this.coachAndSupport.filter(element => { return (element.type == staffType) ? element : '' })
    }
  }

  AddNewData(type?: any) {
    if (type == 'firstStep') this.PushForeignCoachAndSupportStaff(this.FirstFormArray, [], "firstSection");
    if (type == 'secondStep') this.PushNationalCoachAndSupportStaff(this.SecondFormArray, [], "secondSection");
    if (type == 'thirdStep') this.PushAdministrativeFields(this.ThirdFormArray, []);
  }

  private PushForeignCoachAndSupportStaff(formArrayName: FormArray, data: Array<any>, section?: any) {
    if (data.length == 0) {
      formArrayName.push(this.ForeignCoachesAndSupportStaff(undefined, section));
    } else {
      data.forEach((x, index) => {
        formArrayName.push(this.ForeignCoachesAndSupportStaff(x, section, index));
        this.changeComptetion(x.tournament_Id, index, section, formArrayName, 'auto')
      });
    }
  }

  private PushNationalCoachAndSupportStaff(formArrayName: FormArray, data: Array<any>, section?: any) {
    if (data.length == 0) {
      formArrayName.push(this.NationalCoachesAndSupportStaff(undefined, section));
    } else {
      data.forEach((x, index) => {
        formArrayName.push(this.NationalCoachesAndSupportStaff(x, section, index));
        this.changeComptetion(x.tournament_Id, index, section, formArrayName, 'auto')
      });
    }
  }

  // private PushCoachesAndSupportStaffFields(formArrayName: FormArray, data: Array<any>, section?: any) {
  //   if (section == 'firstSection') {
  //     if (data.length == 0) {
  //       formArrayName.push(this.ForeignCoachesAndSupportStaff(undefined, section));
  //     } else {
  //       data.forEach((x, index) => {
  //         formArrayName.push(this.ForeignCoachesAndSupportStaff(x, section, index));
  //         this.changeComptetion(x.tournament_Id, index, section, formArrayName, 'auto')
  //       });
  //     }
  //   }
  // }

  PushAdministrativeFields(
    formArrayName: FormArray,
    data: Array<RequirementAdministrativeList>
  ) {
    if (data.length == 0) {
      formArrayName.push(this.RequirementAdministrativeList());
    } else {
      data.forEach((x) => {
        formArrayName.push(this.RequirementAdministrativeList(x));
      });
    }
  }
  resetEstimatedExpendure(index: number, formArrayName: any, type: any) {
    if (type == 'firstSection') formArrayName.controls[index].get('CurrencyRate').setValue('');
    if (type == 'secondSection') formArrayName.controls[index].get('Salary').setValue('')
  }

  setvalidatorsAndEstimatedForFirstStep(index: number, tenure: any, salary: any, currencyConversionRate: any) {
    if (tenure == '' || salary == '') {
      this._alert.ShowWarning('Invalid data input', 0, "Please enter TENURE And SALARY First.", true, "OK");
      this.FirstFormArray.controls[index].get('CurrencyRate')?.setValue('');
    }
    let EstimateExpenditure = (tenure * salary * currencyConversionRate)
    this.FirstFormArray.controls[index].get("Total_Expenditure")?.setValue(EstimateExpenditure)
  }

  EstimatedExpenditureForSecondStep(index: any, tenure: any, salary: any) {
    if (tenure == '') {
      this._alert.ShowWarning('Invalid data input', 0, "Please enter TENURE First.", true, "OK");
      this.SecondFormArray.controls[index].get('Salary')?.setValue('');
    }
    let EstimateExpenditure = (tenure * salary)
    this.SecondFormArray.controls[index].get("Total_Expenditure")?.setValue(EstimateExpenditure)
  }
  EstimatedExpenditureForThirdSection(index: number, Date_of_Joining: any, Contract_Expiry_Date: any, Salary: any) {
    if (Date_of_Joining == '' || Contract_Expiry_Date == '') {
      this._alert.ShowWarning('Invalid data input', 0, "Please enter DATE OF JOINING And DATE OF CONTRACT EXPIRY First.", true, "OK");
      this.ThirdFormArray.controls[index].get('Salary')?.setValue('');
    }
    else {
      let EstimateExpenditure = this._estimatedExpPipe.transform(Date_of_Joining, Contract_Expiry_Date, Salary);
      this.ThirdFormArray.controls[index].get('Total_Expenditure')?.setValue(EstimateExpenditure)
    }
  }

  RemoveField(index: number, type?: string) {
    if (type == 'firstSection') this.DeleteFormArrayAndDesignationArr(this.FirstFormArray, this.designationArrFirstSection, index);
    if (type == 'secondSection') this.DeleteFormArrayAndDesignationArr(this.SecondFormArray, this.designationArrFirstSection, index);
    if (type == 'thirdSection') this.ThirdFormArray.removeAt(index);
  }


  DeleteFormArrayAndDesignationArr(formArray: any, designationArray: any, index: number) {
    formArray.removeAt(index);
    designationArray.splice(index, 1);
  }

  GetUserDetail() { return this._localStorage.GetUserAllCredentials(); }

  GoToPreviousForm() { this.dataFromChild.emit('Form_PartB_04'); }

  GoToNextForm() { this.dataFromChild.emit('Form_PartB_06'); }

  ngOnDestroy(): void {
    this.unsubscribe.next(1);
    this.unsubscribe.complete();
  }

  get DateOfJoiningMin() { return `${this.ACTCRouteData.actionYear}-04-01`}
  get DateOfJoiningMax() { return `${this.ACTCRouteData.actionYear + 1}-03-31` }
  get ContractExpiryDateMin() { return `${this.ACTCRouteData.actionYear}-04-01` }
  get ContractExpiryDateMax() { return `${this.ACTCRouteData.actionYear + 1}-03-31` }
  
  get FirstFormArray() { return this.sectionSixForm.controls['firstSection'] as FormArray; }
  get SecondFormArray() { return this.sectionSixForm.controls['secondSection'] as FormArray; }
  get ThirdFormArray() { return this.sectionSixForm.controls['thirdSection'] as FormArray; }
  get RemarksErrorMessage() { return "Only 100 Alphabets are allowed" }

  private ForeignCoachesAndSupportStaff(data?: Coachandsupportstafflist, section?: string, index?: number) {
    return this._fb.nonNullable.group({
      ID: [data?.ID || 0],
      Designation_Id: [data?.Designation_Id || '', Validators.compose([Validators.required])],
      Stafftype: [data?.Stafftype || '', Validators.compose([Validators.required])],
      Designation: [data?.Designation || '0'],
      team_composition: [data?.team_composition || '', Validators.compose([Validators.required])],
      tournament_Id: [data?.tournament_Id || '', Validators.compose([Validators.required])],
      tournament_name: [data?.tournament_name || '0'],
      TenureType: [data?.TenureType || '', Validators.required],
      TenureTime: [data?.TenureTime || '', Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      Salary: [data?.Salary || '', Validators.compose([Validators.required, Validators.pattern(/^\d{0,5}(\.\d{1,4})?$/)])],
      CurrencyType: [data?.CurrencyType || '', Validators.required],
      CurrencyRate: [data?.CurrencyRate || '', Validators.compose([Validators.required, Validators.pattern(/^\d{0,6}(\.\d{1,4})?$/)])],
      Remarks: [data?.Remarks || '', Validators.compose([Validators.pattern(/^[ A-Za-z0-9_@./#&+-/s]{0,100}$/)])],
      Category: [data?.Category || 'Senior'],
      Level: [data?.Level || this.CheckSection(section)],
      venue: [{ value: data?.venue || "", disabled: true }],
      Total_Expenditure: [data?.Total_Expenditure || 0],
      ACTC_ID:[this.ACTCRouteData.actC_Id]
    });
  }

  private NationalCoachesAndSupportStaff(data?: Coachandsupportstafflist, section?: string, index?: number) {
    return this._fb.nonNullable.group({
      ID: [data?.ID || 0],
      Designation_Id: [data?.Designation_Id || '', Validators.compose([Validators.required])],
      Stafftype: [data?.Stafftype || '', Validators.compose([Validators.required])],
      Designation: [data?.Designation || '0'],
      team_composition: [data?.team_composition || '', Validators.compose([Validators.required])],
      tournament_Id: [data?.tournament_Id || '', Validators.compose([Validators.required])],
      tournament_name: [data?.tournament_name || '0'],
      TenureType: [data?.TenureType || '', Validators.required],
      TenureTime: [data?.TenureTime || '', Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      Salary: [data?.Salary || '', Validators.compose([Validators.required, CustomNumericValidator(10) ])],
      CurrencyType: [data?.CurrencyType || 0],
      CurrencyRate: [data?.CurrencyRate || 0],
      Remarks: [data?.Remarks || '', Validators.compose([Validators.pattern(/^[ A-Za-z0-9_@./#&+-/s]{0,100}$/)])],
      Category: [data?.Category || 'Senior'],
      Level: [data?.Level || this.CheckSection(section)],
      venue: [{ value: data?.venue || "", disabled: true }],
      Total_Expenditure: [data?.Total_Expenditure || 0],
      ACTC_ID:[this.ACTCRouteData.actC_Id]
    });
  }

  private RequirementAdministrativeList(data?: RequirementAdministrativeList) {
    return this._fb.nonNullable.group({
      ID: [data?.ID || 0],
      Designation: [data?.Designation || '', Validators.compose([Validators.required, Validators.pattern(/^(.{1,100})$/)])],
      TenureType: [data?.TenureType || '', Validators.compose([Validators.required])],
      Date_of_Joining: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Date_of_Joining) || '', Validators.compose([Validators.required])],
      Contract_Expiry_Date: [this._actcCommon.ConvertStringToCalendarDateFormat(data?.Contract_Expiry_Date) || '', Validators.compose([Validators.required])],
      Total_Days: [data?.Total_Days || '0'],
      Salary: [data?.Salary, Validators.compose([Validators.required, Validators.pattern(/^\d{0,6}(\.\d{1,4})?$/)])],
      Remarks: [data?.Remarks || '', Validators.compose([Validators.pattern(/^[ A-Za-z0-9_@./#&+-/s]{0,100}$/)])],
      Category: [data?.Category || 'Senior'],
      Total_Expenditure: [data?.Total_Expenditure || ''],
      ACTC_ID:[this.ACTCRouteData.actC_Id]
    });
  }

  /**
   * Helper Methods 
   */
  private CheckSection(sectionName: string | undefined) {
    return (sectionName == "secondSection") ? "National" : "International"
  }

  protected MinMaxDate(formArrayName: FormArray, formControlName: string, index: number) {
    return this._actcCommon.MinMaxDate(formArrayName, formControlName, index)
  }

}
