import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, concatMap, map, Subject, forkJoin, takeUntil, catchError } from 'rxjs';
import { IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
import { IGetProposedCalendar } from 'src/app/_common/interface/actc-nsf/part-a.interface';
import { CommonFormsService } from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { ACTCFormsPartAService } from 'src/app/_common/services/actc-forms-service/part-a.service';
import { ActcFormsService } from 'src/app/_common/services/actc-forms.service';
import { AlertService } from 'src/app/_common/services/alert.service';
import { StorageService } from 'src/app/_common/services/storage.service';

@Component({
  selector: 'part-a01',
  templateUrl: './part-a01.component.html',
  styleUrls: ['./part-a01.component.scss']
})
export class PartA01Component {
  @Input() formListData!: any
  @Input() ACTCRouteData!: IRouteDataFromManageACTC
  @Output() dataFromChild: EventEmitter<any> = new EventEmitter()
  isDisabled: boolean = false;
  userDetail!: IUserCredentials

  sectionOneForm: FormGroup;
  constructor(private _fb: FormBuilder, private _alert: AlertService, private _actc: ActcFormsService,
    private _partAservice:ACTCFormsPartAService,
    private _localStorage: StorageService, private _commonACTC: CommonFormsService) {
    this.sectionOneForm = this.AddFormGroup()
  }

  ngOnInit() {
    this.userDetail = this._localStorage.GetUserAllCredentials()
    this.GetPartAIntroductionData()
  }

  unsubscribe: Subject<any> = new Subject()
  ngOnDestroy() {
    this.unsubscribe.next(1);
    this.unsubscribe.complete();
    this.unsubscribe.unsubscribe();
  }

  AddFormGroup() {
    return this._fb.group({
      proposedCalendar: this._fb.array([])
    })
  }

  proposedCalendarData: any
  introductionData$: Observable<any> = new Observable()
  ageGroupArray: Array<any> = []
  GetPartAIntroductionData() {
    console.log('test');
    let proposedCalendar$ = this._partAservice.GetProposedCalendar(this.ACTCRouteData.actC_Id)
    // let ageGroupDD$ = this._commonACTC.GetAgeGroupDD()
    let ageGroupDD$ = this._commonACTC.getAgeDD$

    this.introductionData$ = this._commonACTC.FormSubmitFlowStatus(this.userDetail.user_id, this.ACTCRouteData.actC_Id, this.userDetail.role_id).pipe(
      concatMap(flowStatus => forkJoin([proposedCalendar$, ageGroupDD$]).pipe(
        map(([proposedCalendar, ageGroupDD]) => {
          console.log(ageGroupDD);
          this.ageGroupArray = [...ageGroupDD]
          this.proposedCalendarData = proposedCalendar
          proposedCalendar.length != 0 ? this.AddNewField(proposedCalendar) : this.AddNewField()
          !flowStatus.IsEditable ? this.sectionOneForm.disable({ onlySelf: true }) : this.sectionOneForm.enable()
          this.isDisabled = !flowStatus.IsEditable
          return true
        }),
        catchError(async (err, caught) => {
          this._alert.ShowWarning(err.statusText)
        })
      ))
    )
  }

  AddNewField(array?: IGetProposedCalendar[]) {
    if (array != null) {
      array.forEach(response => {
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

  showLoader: boolean = false
  ToggleLoader(status: boolean) {
    this.showLoader = status
  }

  NextButton(editableStatus: boolean, formData: any, form: any) {
    if (editableStatus) this.dataFromChild.emit(this.formListData)
    else this.saveProposedCalendar()
  }

  GoToNextSection(data: any): void {
    this.dataFromChild.emit(data)
  }

  GoToHome() {
    this.dataFromChild.emit('Form_PartA_home')
  }


  get NewFirstStepFormArray() {
    return this.sectionOneForm?.controls['proposedCalendar'] as FormArray
  }

  get DisableAddButton() {
    return this._commonACTC.DisableWhenFormIsInvalid(this.NewFirstStepFormArray)
  }

  private AddFirstSectionInputFields(data?: IGetProposedCalendar): FormGroup {
    return this._fb.group({
      id: [data?.id || 0],
      ageGroup_Id: [data?.ageGroup_Id || '', Validators.required],
      eventGroup: [data?.eventGroup || '', Validators.required],
      year: [data?.year || '', Validators.compose([Validators.required, Validators.pattern(/^(19|[2-9][0-9])\d{2}$/)])],//for years 1900 - 9999.
      particulars: [data?.particulars || '', Validators.required],
      venue: [data?.venue || '', Validators.required],
      basisOfSelection: [data?.basis_Of_Selection || '', Validators.required],
      financialYear: [this.ACTCRouteData.actionYear],
      sport_Id: [this.userDetail.sportId],
      actC_Id:[this.ACTCRouteData.actC_Id]
    })
  }

  saveProposedCalendar() {
    if (this.sectionOneForm.valid) {
      this._partAservice.SaveProposedCalendar(this.userDetail.user_id, this.sectionOneForm.value.proposedCalendar).pipe(takeUntil(this.unsubscribe)).subscribe({
        next: (res) => {
          if (res) {
            this._alert.ShowSuccess('Data Saved Successfully.');
            this.dataFromChild.emit(this.formListData);
          } else {
            this._alert.ShowWarning('Data not saved', 0, "Please contact to your administrative.", true, "OK");
          }
        },
        error: () => {}
      })
    } else {
      this._alert.ShowWarning('Invalid data input', 0, "Please Fill all information.", true, "OK");
      this.sectionOneForm.markAllAsTouched()
    }
  }

}
