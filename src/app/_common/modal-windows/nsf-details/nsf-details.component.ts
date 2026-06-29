import { Component, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { map, Observable, Subject, takeUntil } from 'rxjs'
import { CommonFormsService } from "src/app/_common/services/actc-forms-service/common-forms.service";
import { ActcFormsService } from "src/app/_common/services/actc-forms.service";
import { AlertService } from "src/app/_common/services/alert.service";
import { StorageService } from "src/app/_common/services/storage.service";
import { EmailValidator } from "src/app/_common/validators/email.validator";
import { TournamentService } from "../../services/tournament.service";
import { getNextFinancialYear } from "src/app/_common/utilities/nsf.util";
import { INSFInfo } from "src/app/inner-pages/manage-actc/manage-actc-list/manage-actc-list.component";
import { DetailList, OfficialDetailsList } from "../../interface/actc-nsf/part-a.interface";
import { IUserCredentials } from "../../interface/common.interface";

@Component({
  selector: 'app-nsf-details',
  templateUrl: './nsf-details.component.html',
  styleUrls: ['./nsf-details.component.scss']
})
export class NsfDetailsComponent implements OnInit {

  tableHeading: Array<string> = ["NAME", "DESIGNATION", "EMAIL ID", "MOBILE NO.", "OFFICE NO.", "REMARKS", "ACTION"];
  designationDD: Array<string> = ["President", "Secretary General", "CEO"];
  sectionOneForm!: FormGroup;
  introductionData$: Observable<any> = new Observable();
  userDetail!: IUserCredentials;
  unsubscribe: Subject<any> = new Subject();
  Loader: boolean = false;
  ACTCListData!: INSFInfo
  isEditable!: boolean;

  constructor(
    private _fb: FormBuilder,
    public activeModal: NgbActiveModal,
    public _tournamentService: TournamentService,
    private _localStorage: StorageService,
    private _alert: AlertService,
    private _commonACTC: CommonFormsService,
    private _ACTCforms: ActcFormsService
  ) { }

  ngOnInit() {
    console.log(this.ACTCListData)
    this.userDetail = this._localStorage.GetUserAllCredentials()
    this.sectionOneForm = this.AddFormGroup();
    this.GetPartAIntroductionData();
  }

  GetPartAIntroductionData() {
    this.Loader = true;
    this.introductionData$ = this._ACTCforms.GetPartASectionOfficials(this.ACTCListData.actC_Id).pipe(
      map((response: DetailList) => {
        this.Loader = false;
        (response.OfficialDetailsList.length != 0) ? this.AddNewField(response.OfficialDetailsList) : this.AddNewField();
        (!this.isEditable) ? this.sectionOneForm.disable({ onlySelf: true }) : this.sectionOneForm.enable()
        return response
      })
    )
  }

  SaveForm(formData: any, form: any) {
    let completeList = [...formData.firstStepNew]
    if (!form.valid) {
      this.sectionOneForm.markAllAsTouched()
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    } else {
      this.Loader = true;
      this._ACTCforms.SavePartASectionOfficials(this.userDetail.user_id, completeList).pipe(
        takeUntil(this.unsubscribe)
      ).subscribe({
        next: (response) => {
          this.Loader = false;
          if (response) {
            this.activeModal.close();
            this._alert.ShowSuccess("Data Saved Successfully")
          }
        },
        error: (response) => {
          this._alert.ShowWarning('Error !', 0, response, true)
        }
      })
    }
  }

  AddFormGroup() {
    return this._fb.group({
      firstStepNew: this._fb.array([])
    })
  }

  AddNewField(array?: any) {
    if (array != null) {
      array.forEach((response: OfficialDetailsList) => {
        this.NewFirstStepFormArray?.push(this.AddFirstSectionInputFields(response))
      })
    } else {
      this.NewFirstStepFormArray.push(this.AddFirstSectionInputFields())
    }
  }

  RemoveField(index: number, formArrayName: FormArray) {
    if (index == 0) { return }
    else {
      formArrayName.removeAt(index)
    }
  }

  private AddFirstSectionInputFields(data?: OfficialDetailsList): FormGroup {
    return this._fb.group({
      Id: [data?.Id || 0],
      Name: [data?.Name || "", Validators.compose([Validators.required, Validators.pattern(/^[A-Za-z\s]{0,50}$/)])],
      Designation: [data?.Designation || "", Validators.compose([Validators.required])],
      EmailId: [data?.EmailId || "", Validators.compose([Validators.required, EmailValidator])],
      MobileNo: [data?.MobileNo || "", Validators.compose([Validators.required, Validators.pattern(/^[6-9]\d{9}$/)])],
      OfficeNo: [data?.OfficeNo || "", Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,11}$/)])],
      Remarks: [data?.Remarks || "", Validators.compose([Validators.pattern(/^[ A-Za-z0-9_@./#&+-/s]{0,100}$/)])],
      sportId: [this.userDetail?.sportId],
      Fin_Year: [this.ACTCListData.financialYear],
      ACTC_ID: [this.ACTCListData.actC_Id]
    })
  }

  get NewFirstStepFormArray() {
    return this.sectionOneForm?.controls['firstStepNew'] as FormArray
  }

  get FieldMandatoryMessage() {
    return "This field is mandatory"
  }

  get DisableAddButton() {
    return this._commonACTC.DisableWhenFormIsInvalid(this.NewFirstStepFormArray)
  }

  get NameErrorMessage() {
    return "Only 50 Alphabets are allowed"
  }

  get MobileErrorMessage() {
    return "Invalid Mobile Number"
  }

  get OfficeErrorMessage() {
    return "Invalid Office Number"
  }

  get RemarksErrorMessage() {
    return "Only 100 Alphabets are allowed"
  }

  get ValidEmailMessage() {
    return "Please Enter valid email"
  }

  ngOnDestroy() {
    this.unsubscribe.next(1)
    this.unsubscribe.complete()
  }
}
