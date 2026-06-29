import { Component, Output, EventEmitter, Input } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators, } from '@angular/forms';
import { concatMap, forkJoin, map, Observable, Subject, takeUntil, tap, } from 'rxjs';
import { AlertService } from 'src/app/_common/services/alert.service';
import { CommonFormsService } from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { ICompetionListList, PartBService } from 'src/app/_common/services/actc-forms-service/part-b.services';
import { IFormList, IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';

@Component({
  selector: 'part-b01',
  templateUrl: './part-b01.component.html',
  styleUrls: ['./part-b01.component.scss']
})
export class PartB01Component {

  sectionOneForm!: FormGroup;
  category: string = "senior"
  Is_AgOgCg: boolean = false;
  hideFirstDeleteBtn: boolean = false;

  @Input() ACTCRouteData!: IRouteDataFromManageACTC;
  @Input() userDetail!: IUserCredentials;
  @Input() formListData!: IFormList;

  constructor(
    private _fb: FormBuilder,
    private _alert: AlertService,
    private _actcCommon: CommonFormsService,
    private _partBservice:PartBService
  ) {
    this.sectionOneForm = this.AddFormGroup();
  }

  ngOnInit() {
    this.GetData();
  }

  AddFormGroup() {
    return this._fb.group({
      isOG: [false, Validators.required],
      OGYear: [{ value: '', disabled: true }],
      isAG: [false, Validators.required],
      AGYear: [{ value: '', disabled: true }],
      international: this._fb.array([]),
      national: this._fb.array([]),
      nationalNew: this._fb.array([]),
    });
  }

  completeData$: Observable<any> = new Observable();
  competitionDD: Array<any> = [];
  newCompetitionDD: Array<any> = [];
  sporthistorydata: any;
  unsubscribe: Subject<any> = new Subject();
  isDisabled: boolean = false;
  toggle: boolean = true;

  GetData() {
    let formStatus$ = this._actcCommon.FormSubmitFlowStatus(this.userDetail.user_id, this.ACTCRouteData.actC_Id, this.userDetail.role_id);
    let Get_Sports_BrifIntroduction_Senior$ = this._partBservice.Get_Sports_BrifIntroduction_Senior(this.ACTCRouteData.actC_Id);
    let getComptetionDD$ = this._actcCommon.GetComptetionDDByFilter(this.ACTCRouteData.actC_Id, this.ACTCRouteData.actionYear, this.category, '', this.Is_AgOgCg).pipe(takeUntil(this.unsubscribe)) 

    this.completeData$ = formStatus$.pipe(
      tap((response) => (this.isDisabled = !response.IsEditable)),
      concatMap(() => forkJoin([Get_Sports_BrifIntroduction_Senior$,getComptetionDD$]).pipe(
          map(([Get_Sports_BrifIntroduction_Senior,getComptetionDD],index) => {
            this.sporthistorydata = Get_Sports_BrifIntroduction_Senior.sporthistorydata;
            this.newCompetitionDD = [...getComptetionDD]

            let international = Get_Sports_BrifIntroduction_Senior.CompetionListList.filter((response: any) => response ? response.sport_id == 0 : '');
            let national = Get_Sports_BrifIntroduction_Senior.CompetionListList.filter((response: any) => response ? response.sport_id != 0 : '');
            this.AddNewInputFieldsAccordingToArray(international, 'international');
            this.AddNewInputFieldsAccordingToArray(national, 'national');

            if (this.sporthistorydata != null) {
              this.sectionOneForm.controls['isOG'].patchValue(
                Get_Sports_BrifIntroduction_Senior.sporthistorydata.isOG
              );
              this.sectionOneForm.controls['isAG'].patchValue(
                Get_Sports_BrifIntroduction_Senior.sporthistorydata.isAG
              );
              this.sectionOneForm.controls['OGYear'].patchValue(
                Get_Sports_BrifIntroduction_Senior.sporthistorydata.OGYear
              );
              this.sectionOneForm.controls['AGYear'].patchValue(
                Get_Sports_BrifIntroduction_Senior.sporthistorydata.AGYear
              );

              let ogVal = this.sectionOneForm.controls['isOG'].value;
              if (ogVal) this.sectionOneForm.controls['OGYear'].enable();
              else this.sectionOneForm.controls['OGYear'].disable();

              let agVal = this.sectionOneForm.controls['isAG'].value;
              if (agVal) this.sectionOneForm.controls['AGYear'].enable();
              else this.sectionOneForm.controls['AGYear'].disable();
            }
            if (this.isDisabled) this.sectionOneForm.disable({ onlySelf: true });

            return true;
          })
        )
      )
    );
  }


  DifferentCompetitionInNextFormArray(array1: any, array2: any) {
    return array1.filter((object1: any) => {
      return !array2.some((object2: any) => {
        return object1.CompetitionId === object2.CompetitionId;
      });
    });
  }

  AddNewInputFieldsAccordingToArray(array: Array<any>, formArrayName: string) {
    if (formArrayName == 'international')
      array.forEach((x) =>
        this.InternationalFormArray.push(
          this.AddNationalAndInternationalInputFields(x, undefined)
        )
      );
    if (formArrayName == 'national') {
      if (array.length == 0) {
        this.AddMoreField();
        this.hideFirstDeleteBtn = true;
      } else {
        array.forEach((x) =>
          this.NationalFormArrayNew.push(
            this.AddNationalAndInternationalInputFields(x, undefined)
          )
        );
      }
    }
  }

  AddMoreField() {
    this.NationalFormArrayNew.push(
      this.AddNationalAndInternationalInputFields(undefined, 'nationalNew')
    );
    
  }

  RemoveOrClearRow(index: number, type: any) {
    if (type == 'nationalNew') {
      this.NationalFormArrayNew.removeAt(index);
    }
    // if (type == 'nationalOld') {
    //   this.NationalFormArray.removeAt(index);
    // }
  }

  DisableAddButton(form: any) {
    return this._actcCommon.DisableWhenFormIsInvalid(form);
  }

  NextButton(editableStatus: boolean, formData: any, form: any) {
    if (editableStatus) this.dataFromChild.emit(this.formListData);
    else this.SaveForm(formData, form);
  }

  SaveForm(formData: any, form: any) {
    let sporthistorydata = {
      AGYear: formData.AGYear,
      OGYear: formData.OGYear,
      isAG: formData.isAG,
      isOG: formData.isOG,
    };

    let CompetionListList = [
      ...formData.international,
      // ...formData.national,
      ...formData.nationalNew,
    ];

    if (!form.valid) {
      this.sectionOneForm.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, 'Please enter valid information.', true, 'OK');
    } else {
      this._partBservice
        .Save_Sports_BrifIntroduction_Senior(
          this.ACTCRouteData.actionYear,
          this.userDetail.user_id,
          sporthistorydata,
          CompetionListList
        )
        .pipe(takeUntil(this.unsubscribe))
        .subscribe({
          next: (response) => {
            console.log(response);
            this._alert.ShowSuccess('Data Saved Successfully');
            this.dataFromChild.emit(this.formListData);
          },
          error: (error) => {
            this._alert.ShowWarning('Error', 0, error, true);
          },
        });
    }
  }

  @Output() dataFromChild: EventEmitter<any> = new EventEmitter<any>();
  IsOGToggle(id: any, FormControlName: any, value: any) {
    if (id == 'isOG') this.EnableDisableOGAGInput('isOG', 'OGYear');
    if (id == 'isAG') this.EnableDisableOGAGInput('isAG', 'AGYear');
    if (value) {
      this.sectionOneForm.controls[FormControlName]?.setValidators([
        Validators.required,
        Validators.pattern(/^[12][0-9]{3}$/),
      ]);
      this.sectionOneForm.controls[FormControlName]?.setValue('0');
      this.sectionOneForm.controls[FormControlName]?.markAllAsTouched();
    }
  }

  EnableDisableOGAGInput(DDcontrolName: string, inputControlName: string) {
    let valDD = this.sectionOneForm.controls[DDcontrolName].value;
    let input = this.sectionOneForm.controls[inputControlName];
    if (valDD == 'false') {
      input.disable({ onlySelf: true });
      input.reset();
    } else {
      input.enable({ onlySelf: true });
      input.reset();
    }
  }

  GoToPreviousForm() {
    this.dataFromChild.emit('Form_PartB_home');
  }

  get SectionOneFormControls() {
    return this.sectionOneForm.controls;
  }

  get InternationalFormArray() {
    return this.sectionOneForm.controls['international'] as FormArray;
  }

  get NationalFormArrayNew() {
    return this.sectionOneForm.controls['nationalNew'] as FormArray;
  }

  private AddNationalAndInternationalInputFields(data?: ICompetionListList, section?: string) {
    return this._fb.nonNullable.group({
      Id: [data?.Id || 0],
      CompetitionId: [data?.CompetitionId || '', Validators.compose([Validators.required])],
      Competition: [data?.Competition || ''],
      sport_id: [this.userDetail.sportId],
      sport_name: [data?.sport_name || this.userDetail.sport_Name],
      Event: [data?.Event, Validators.compose([Validators.required, Validators.pattern(/^[\d]{0,2}$/)])],
      Medal: [data?.Medal,Validators.compose([  Validators.required,  Validators.pattern(/^[0-9]{0,2}$/)])],
      Remarks: [data?.Remarks || '',Validators.compose([  Validators.pattern(/^[ A-Za-z0-9_@./#&+-/s]{0,100}$/)])],
      Category: [data?.Category || 'Senior'],
      ACTC_ID:[this.ACTCRouteData.actC_Id]
    });
  }

  ngOnDestroy() {
    this.unsubscribe.next(1);
    this.unsubscribe.complete();
  }

}
