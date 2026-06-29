import { ChangeDetectionStrategy, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Form, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { catchError, map, Observable, Subject, takeUntil } from 'rxjs';
import { CommonFormsService } from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { AlertService } from 'src/app/_common/services/alert.service';
import { EditableStatus } from 'src/app/_common/services/manage-actc/common.service';
import { DoActcService, IFundingPattern } from 'src/app/_common/services/manage-actc/do-actc.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { INSFInfo } from '../../manage-actc-list/manage-actc-list.component';
import { exportExcel } from 'src/app/_common/utilities/actc-forms.util'
import { IUserCredentials } from 'src/app/_common/interface/common.interface';

@Component({
  selector: 'funding-pattern',
  templateUrl: './funding-pattern.component.html',
  styleUrls: ['./funding-pattern.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FundingPatternComponent implements OnInit {

  fundingPatternForm: FormGroup

  @Input() userData!: IUserCredentials
  @Input() year: any
  @Input() routeData!: INSFInfo
  isEditable!: boolean;
  showLoader: boolean = false;
  exportExcel: boolean = false;
  ToggleEditMode: boolean = true;
  @ViewChild('tableDataExporter') tableDataExporter!: ElementRef;

  constructor(private _localstorage: StorageService, private _actcCommon: CommonFormsService,
    private _actcDO: DoActcService, private _fb: FormBuilder, private _alert: AlertService) {
    this.fundingPatternForm = this.AddFormGroup()
  }

  AddFormGroup() {
    return this._fb.group({
      fundingPattern: this._fb.array([])
    })
  }

  presentYear = new Date().getFullYear()
  previousYears: Array<any> = []
  ngOnInit(): void {
    this.presentYear = this.year
    this.isEditable = EditableStatus(this.userData.role_id, this.routeData.currentUser)
    this.userData = this._localstorage.GetUserAllCredentials()
    this.previousYears = this._actcCommon.GetPreviousYears(5)
    this.GetRangeYears(this.previousYears)
    this.GetData()
  }

  get CheckEditableStatus() {
    return EditableStatus(this.userData.role_id, this.routeData.currentUser)
  }

  fundingPattern$: Observable<any> = new Observable()
  GetData() {
    // this.showLoader=true
    this.fundingPattern$ = this._actcDO.GetFundingPattern(this.year, this.routeData.actC_Id).pipe(
      map((result => {
        if (result.length != 0) {
          result.forEach((result) => {
            this.FundingPatternFormArray.push(this.AddFundingPatternInputFields(result))
          })
        }
        if (!EditableStatus(this.userData.role_id, this.routeData.currentUser) || this.userData.role_id == 47) this.fundingPatternForm.disable({ onlySelf: true })
        return result
      }))
    )
  }

  unsubscribe: Subject<any> = new Subject()
  @Output() dataFromChild: EventEmitter<any> = new EventEmitter()
  SaveData(formData: any) {
    console.log(this.fundingPatternForm)
    if (this.fundingPatternForm.valid) {
      let rawData = this.fundingPatternForm.getRawValue()
      let data = [...rawData.fundingPattern]
      this._actcDO.SaveFundingPattern(this.userData.user_id, this.routeData.actC_Id, this.presentYear, this.userData.sportId, data).pipe(
        takeUntil(this.unsubscribe)
      ).subscribe({
        next: (response) => {
          console.log(response)
          if (response) {
            this.GoToNextSection(3)
            this._alert.ShowSuccess("Data Saved Successfully.")
          } else {
            this._alert.ShowWarning('Unexpected error accured', 0, "Please contact your administrator.", true, "OK");
          }
        },
        error: (error) => {
          console.log(error)
        }
      })
    } else {
      this._alert.ShowWarning('Invalid data input', 0, "Please Fill all information.", true, "OK");
      this.fundingPatternForm.markAllAsTouched()
    }
  }

  get FundingPatternFormArray() {
    return this.fundingPatternForm?.controls['fundingPattern'] as FormArray
  }

  AddFundingPatternInputFields(data?: IFundingPattern, year?: any) {
    return this._fb.group({
      Id: [data?.Id || 0],
      Financialyear: [data?.Financialyear],
      FundAlloted: [data?.FundAlloted, Validators.required],
      ActualSpend: [data?.ActualSpend, Validators.required],
    })
  }

  private GetRangeYears(yearArray: any) {
    console.log(yearArray)
  }

  GoToNextSection(section: number) {
    this.dataFromChild.emit(section)
  }

  GoToPreviousSection(section: number) {
    this.dataFromChild.emit(section)
  }

  downloadExcel() {
    exportExcel(this.tableDataExporter.nativeElement, 'FUNDING PATTERN IN ACTC');
  }

  ToggleEditableNonEditableView() {
    this.ToggleEditMode = !this.ToggleEditMode
  }
  removeEditBtnOnSDO() {
    if (this.userData.role_id == 47) return false
    else return true
  }

}
