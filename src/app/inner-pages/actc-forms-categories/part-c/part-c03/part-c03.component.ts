import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { FormArray, FormBuilder, Validators } from '@angular/forms';
import {
  BehaviorSubject,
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
import { IGetPartBSectionThreeData } from 'src/app/_common/services/actc-forms-service/part-b.services';
import { PartCService } from 'src/app/_common/services/actc-forms-service/part-c.service';
import { AlertService } from 'src/app/_common/services/alert.service';

@Component({
  selector: 'part-c03',
  templateUrl: './part-c03.component.html',
  styleUrls: ['./part-c03.component.scss'],
})
export class PartC03Component implements OnInit {
  @Output() dataFromChild: any = new EventEmitter();
  @Input() ACTCRouteData!: IRouteDataFromManageACTC;
  @Input() formListData!: IFormList;
  @Input() userDetail!: IUserCredentials;

  sectionThreeForm: any;
  partBThreeData: any;
  kid: any;
  unsubscribe: Subject<any> = new Subject();
  category: string = 'junior';
  isDisabled: boolean = false;
  Loader: boolean = false;
  presentYear:any;

  constructor(
    private fb: FormBuilder,
    private _alert: AlertService,
    private _commonApi: CommonFormsService,
    private _partCservice: PartCService
  ) {
    this.sectionThreeForm = this.AddFormGroup();
  }
  ngOnInit() {
    this.presentYear = this.ACTCRouteData.actionYear;
    this.SectionThree();
  }
  State: any;
  AgeGroup: any;
  Event: any;
  getPartCData$: Observable<any> = new Observable();
  getState$: Observable<any> = new Observable();
  getCity$: Observable<any> = new Observable();
  EventData: any;
  getEvent$: Observable<any> = new Observable();
  getEventData$: Observable<any> = new Observable();
  getAgeGroup$: Observable<any> = new Observable();
  completeData$: Observable<any> = new Observable();
  cmptId: any;

  SectionThree() {
    this.GetFlowStatus();
    this.getPartCData$ = this._partCservice.Get_NationalChampionship_Report_Junior(
      this.ACTCRouteData.actC_Id,
      this.category
    );
    this.getState$ = this._commonApi.getStateDD$;
    // this.getAgeGroup$ = this._commonApi.GetAgeGroupDD();
    this.getAgeGroup$ = this._commonApi.getAgeDD$;
    this.getEvent$ = this._commonApi.GetComptetionByFilterLast2Year(
      this.ACTCRouteData.actC_Id,
      this.presentYear,
      'junior',
      'national'
    );
    this.completeData$ = forkJoin([
      this.getPartCData$,
      this.getState$,
      this.getAgeGroup$,
      this.getEvent$,
    ]).pipe(
      map((response: any) => {
        this.partBThreeData = [...response[0]];
        this.State = [...response[1]];
        this.AgeGroup = [...response[2]];
        this.Event = [...response[3]];
        this.AddNewData(this.partBThreeData);
        if (this.isDisabled) this.sectionThreeForm.disable({ onlySelf: true });
        return true;
      })
    );
  }

  GetFlowStatus() {
    this.Loader=true
    this._commonApi
      .FormSubmitFlowStatus(
        this.userDetail?.user_id,
        this.ACTCRouteData.actC_Id,
        this.userDetail?.role_id
      )
      .subscribe({
        next:(flowStatus:any)=>{
          this.Loader=false
          this.isDisabled = !flowStatus.IsEditable;
        },
        error:()=>{
          this.Loader=false
        }
      })
  }

  setVanueDetailsOnComptetionSelection(
    TournamentId: any,
    index: number,
    formArray: any
  ) {
    if (TournamentId != undefined) {
      this.Loader = true;
      this._commonApi
        .GetComptetionDetails(TournamentId)
        .pipe(takeUntil(this.unsubscribe))
        .subscribe({
          next: (res) => {
            this.Loader = false;
            console.log(res);
            formArray.controls[index].get('Center_Name').patchValue(res.place);
            formArray.controls[index].get('State_Id').patchValue(res.state_id);
            formArray.controls[index].get('State').patchValue(res.state);
            formArray.controls[index].get('City_Id').patchValue(res.city_id);
            formArray.controls[index].get('City').patchValue(res.city);
            formArray.controls[index]
              .get('From_Date')
              .patchValue(
                this._commonApi.ConvertStringToCalendarDateFormat(res.from_date)
              );
            formArray.controls[index]
              .get('To_Date')
              .patchValue(
                this._commonApi.ConvertStringToCalendarDateFormat(res.to_date)
              );

            // formArray.controls[index].get('From_Date').patchValue(res.from_date);
            // formArray.controls[index].get('To_Date').patchValue(res.to_date);
          },
          error:()=>
          this.Loader=false
        });
    }
  }

  status$ = new BehaviorSubject<any>(null);
  statusId$ = this.status$.pipe(
    map((statusId: string) => JSON.parse(statusId) as number)
  );

  get FormArray() {
    return this.sectionThreeForm.controls['Section'] as FormArray;
  }
  AddFormGroup() {
    return this.fb.group({
      Section: this.fb.array([]),
    });
  }
  RemoveField(index: number) {
    this.FormArray.removeAt(index);
  }
  AddNewData(response: any) {
    if (this.partBThreeData.length == 0) this.AddNewField();
    response.forEach((response: any, index: number) => {
      this.FormArray.push(this.AddInputFields(response, index));
    });
  }

  AddNewField() {
    this.FormArray.push(this.AddInputFields());
  }

  NextButton(editableStatus: boolean, formData: any, form: any) {
    if (editableStatus) this.dataFromChild.emit(this.formListData);
    else this.SaveForm(formData, form);
  }

  SaveForm(formData?: any, form?: any) {
    let Competitions_organized: Array<any> = formData.Section.map(
      (element: any, index: any) => {
        element.Best5 = element.Best5.toString();
        return element;
      }
    );

    if (!form.valid) {
      this.sectionThreeForm.markAllAsTouched();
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
        .Save_NationalChampionship_Report_Junior(
          this.userDetail.user_id,
          this.presentYear,
          this.userDetail.sportId,
          this.ACTCRouteData.actC_Id,
          Competitions_organized
        )
        .pipe(takeUntil(this.unsubscribe))
        .subscribe({
          next: (response) => {
            this.Loader = false;
            if (response) {
              this.dataFromChild.emit(this.formListData);
              this._alert.ShowSuccess('Data Saved Successfully.');
            }
          },
          error:()=>{
            this.Loader=false
          }
        });
    }
  }

  GoToSectionFour() {
    this.dataFromChild.emit('Form_PartB_04');
  }
  GoToPreviousPage() {
    this.dataFromChild.emit('Form_PartC_02');
  }

  DisableAddButton(form: any) {
    return this._commonApi.DisableWhenFormIsInvalid(form);
  }

  minDate: any;
  SetFromDate(event: any) {
    this.minDate = event.target.value;
  }

  maxDate: any;
  SetToDate(event: any) {
    this.maxDate = event.target.value;
  }

  get FinancialYearDFMin() {
    return `${this.presentYear}-04-01`;
  }

  get FinancialYearDFMax() {
    return `${+this.presentYear + 1}-03-31`;
  }

  get FinancialYearDTMin() {
    return `${this.presentYear}-04-01`;
  }

  get FinancialYearDTMax() {
    return `${+this.presentYear + 1}-03-31`;
  }

  private AddInputFields(data?: IGetPartBSectionThreeData, index?: any) {
    return this.fb.group({
      ID: [data?.ID || 0],
      TournamentId: [
        data?.TournamentId || '',
        Validators.compose([Validators.required]),
      ],
      TournamentName: [data?.TournamentName || ''],
      Category: [data?.Category || 'junior'],
      Level: [data?.Level || 'national'],
      year: [data?.year || this.presentYear],
      SportId: [this.userDetail?.sportId || 0],
      State_participate: [
        data?.State_participate ,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,2}$/),
        ]),
      ],
      Athlete_participate: [
        data?.Athlete_participate ,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{1,3}$/),
        ]),
      ],
      Best5: [this.ConverttoInt(data?.Best5), Validators.required],
      Remarks: [data?.Remarks || ''],
      Age_Category: [
        data?.Age_Category || '',
        Validators.compose([Validators.required]),
      ],
      Center_Name: [data?.Center_Name || ''],
      State_Id: [{ value: data?.State_Id || '', disabled: true }],
      City_Id: [{ value: data?.City_Id || '', disabled: true }],
      From_Date: [data?.From_Date || ''],
      To_Date: [data?.To_Date || ''],
      State: [data?.State],
      City: [data?.City],
      ACTC_ID:[this.ACTCRouteData.actC_Id]
    });
  }

  protected MinMaxDate(
    formArrayName: FormArray,
    formControlName: string,
    index: number
  ) {
    return this._commonApi.MinMaxDate(formArrayName, formControlName, index);
  }

  private ConverttoInt(data: any) {
    return data != undefined ? data?.split(',').map(Number) : [];
  }
}
