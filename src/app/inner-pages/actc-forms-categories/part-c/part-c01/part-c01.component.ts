import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  Input,
} from '@angular/core';
import { FormArray, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { concatMap, Observable, Subject, takeUntil, map } from 'rxjs';
import { IFormList, IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
import {
  CommonFormsService,
} from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { PartCService } from 'src/app/_common/services/actc-forms-service/part-c.service';
import { ActcFormsService } from 'src/app/_common/services/actc-forms.service';
import { AlertService } from 'src/app/_common/services/alert.service';

@Component({
  selector: 'part-c01',
  templateUrl: './part-c01.component.html',
  styleUrls: ['./part-c01.component.scss'],
})
export class PartC01Component implements OnInit {
  @Output() dataFromChild: EventEmitter<any> = new EventEmitter<any>();
  @Input() ACTCRouteData!: IRouteDataFromManageACTC;
  @Input() formListData!: IFormList;
  @Input() userDetail!: IUserCredentials;

  competitionDD: any = [];
  CompetionListList: any = [];
  SectionOneForm: FormGroup;
  TwoAndThreeData: any = [];
  isDisabled: boolean = false;
  unsubscribe: Subject<any> = new Subject();
  category: string = 'junior';
  Is_AgOgCg: boolean = false;
  hideFirstDeleteBtn: boolean = false;
  showLoader: Boolean = false;

  constructor(
    private fb: FormBuilder,
    private _alert: AlertService,
    private _commonApi: CommonFormsService,
    private _ACTCforms: ActcFormsService,
    private _partCservice: PartCService
  ) {
    this.SectionOneForm = this.AddFormGroup();
  }
  ngOnInit() {
    this.formListData;
    this.Get_SportBriefIntroduction_Junior();
    this.GetComptetionByFilter();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next(1);
    this.unsubscribe.complete();
  }

  Get_SportBriefIntroduction_Junior$: Observable<any> = new Observable();
  sporthistorydata: any;
  newCompetitionDD: Array<any> = [];
  Get_SportBriefIntroduction_Junior() {
    this.showLoader = true;
    this.Get_SportBriefIntroduction_Junior$ = this._commonApi.FormSubmitFlowStatus(this.userDetail?.user_id, this.ACTCRouteData.actC_Id, this.userDetail?.role_id).pipe(
      concatMap((flowStatus) =>
        this._partCservice.Get_SportBriefIntroduction_Junior(this.ACTCRouteData.actC_Id).pipe(
          map((response: any) => {
            this.showLoader = false;
            this.sporthistorydata = response.sporthistorydata;
            this.isDisabled = !flowStatus.IsEditable;
            if (this.sporthistorydata != null) {
              this.SectionOneForm.controls['isOG'].patchValue(
                response.sporthistorydata.isOG
              );
              this.SectionOneForm.controls['isAG'].patchValue(
                response.sporthistorydata.isAG
              );
              this.SectionOneForm.controls['isCWG'].patchValue(
                response.sporthistorydata.isCWG
              );
              this.SectionOneForm.controls['OGYear'].patchValue(
                response.sporthistorydata.OGYear
              );
              this.SectionOneForm.controls['AGYear'].patchValue(
                response.sporthistorydata.AGYear
              );
              this.SectionOneForm.controls['CWGYear'].patchValue(
                response.sporthistorydata.CWGYear
              );
              this.SectionOneForm.controls['agegroup'].patchValue(
                response.sporthistorydata.agegroup
              );

              let ogVal = this.SectionOneForm.controls['isOG'].value;
              if (ogVal) this.SectionOneForm.controls['OGYear'].enable();
              else this.SectionOneForm.controls['OGYear'].disable();

              let agVal = this.SectionOneForm.controls['isAG'].value;
              if (agVal) this.SectionOneForm.controls['AGYear'].enable();
              else this.SectionOneForm.controls['AGYear'].disable();

              let cwg = this.SectionOneForm.controls['isCWG'].value;
              if (cwg) this.SectionOneForm.controls['CWGYear'].enable();
              else this.SectionOneForm.controls['CWGYear'].disable();
            }
            this.CompetionListList = response.CompetionListList;
            this.competitionDD = response.DDCompetion;
            // let international = response.CompetionListList.filter((response: any) => { return response ? response.sport_id == 0 : '' })
            let national = response.CompetionListList.filter(
              (response: any) => {
                return response ? response.sport_id != 0 : '';
              }
            );

            // this.newCompetitionDD = [
            //   ...this.DifferentCompetitionInNextFormArray(this.competitionDD, national),
            //   ...this.DifferentCompetitionInNextFormArray(national, this.competitionDD)
            // ];
            this.AddNewData(response);
            if (this.isDisabled) this.SectionOneForm.disable({ onlySelf: true });
            return response;
          })
        )
      )
    );
  }

  GetComptetionByFilter() {
    this.showLoader = true;
    this._commonApi
      .GetComptetionDDByFilter(
        this.ACTCRouteData.actC_Id,
        this.ACTCRouteData.actionYear,
        this.category,
        '',
        this.Is_AgOgCg
      )
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (response: any) => {
          this.showLoader = false;
          this.newCompetitionDD = response;
          console.log(this.newCompetitionDD);
        },
        error: () => {
          this.showLoader = false;
        },
      });
  }

  DifferentCompetitionInNextFormArray(array1: any, array2: any) {
    return array1.filter((object1: any) => {
      return !array2.some((object2: any) => {
        return object1.CompetitionId === object2.CompetitionId;
      });
    });
  }

  pdata: any;
  selectedData(event: any) {
    let apiData = this.competitionDD;
    this.pdata = event.target.value;
    console.log(this.pdata);
    this.competitionDD = this.competitionDD.filter(
      (f: any) => f.CompetitionId !== this.pdata
    );
  }

  CheckForIsEditable(formDataValue?: any) {
    if (this.isDisabled) this.dataFromChild.emit(this.formListData);
    else this.SaveForm(formDataValue);
  }

  SaveForm(formData: any) {
    console.log(formData);
    let sporthistorydata = {
      AGYear: formData.AGYear,
      OGYear: formData.OGYear,
      CWGYear: formData.CWGYear,
      isAG: formData.isAG,
      isOG: formData.isOG,
      isCWG: formData.isCWG,
      agegroup: formData.agegroup,
    };
    let CompetionListList = [
      ...formData.sectionTwo,
      ...formData.sectionThreeNew,
    ];
    if (!this.SectionOneForm.valid) {
      this.SectionOneForm.markAllAsTouched();
      this._alert.ShowWarning(
        'Invalid data input',
        0,
        'Please enter valid information.',
        true,
        'OK'
      );
    } else {
      this.showLoader = true;
      this._partCservice
        .Save_SportBriefIntroduction_Junior(
          this.userDetail.user_id,
          this.ACTCRouteData.actionYear,
          sporthistorydata,
          CompetionListList
        )
        .pipe(takeUntil(this.unsubscribe))
        .subscribe({
          next: (response) => {
            this.showLoader = false;
            if (response) {
              this._alert.ShowSuccess('Data Saved Successfully ');
              this.dataFromChild.emit(this.formListData);
            } else {
              this._alert.ShowWarning('Form is not saved !! Please try again');
            }
          },
          error: () => {
            this.showLoader = false;
          },
        });
    }
  }
  get FormArrayOne() {
    return this.SectionOneForm.controls['sectionOne'] as FormArray;
  }
  get FormArrayTwo() {
    return this.SectionOneForm.controls['sectionTwo'] as FormArray;
  }
  // get FormArrayThree() {
  //   return this.SectionOneForm.controls['sectionThree'] as FormArray;
  // }
  get FormArrayThreeNew() {
    return this.SectionOneForm.controls['sectionThreeNew'] as FormArray;
  }

  AddFormGroup() {
    return this.fb.group({
      isOG: [false],
      OGYear: [{ value: 0, disabled: true }, [Validators.required]],
      isAG: [false],
      AGYear: [{ value: 0, disabled: true }, Validators.required],
      isCWG: [false],
      CWGYear: [{ value: 0, disabled: true }, Validators.required],
      agegroup: ['', Validators.required],
      sectionTwo: this.fb.array([]),
      // sectionThree: this.fb.array([]),
      sectionThreeNew: this.fb.array([]),
    });
  }

  AddNewData(response?: any) {
    if (response.CompetionListList.length <= 3) {
      this.AddNewField();
      this.hideFirstDeleteBtn = true;
    }
    response.CompetionListList.forEach((response: any) => {
      if (response.sport_id === 0) this.FormArrayTwo.push(this.AddSecondSectionFields(response));
      else this.FormArrayThreeNew.push(this.AddThirdSectionFields(response));
    });
  }
  AddNewField() {
    this.FormArrayThreeNew.push(this.AddThirdSectionFields());
  }

  RemoveField(index: number, type: any) {
    // if (type == 'sectionThree') {
    //   this.FormArrayThree.removeAt(index);
    // }
    if (type == 'sectionThreeNew') {
      this.FormArrayThreeNew.removeAt(index);
    }
  }

  IsOGToggle(id: any, FormControlName: any, value: any) {
    if (id == 'isOG') this.EnableDisableOGAGInput('isOG', 'OGYear');
    if (id == 'isAG') this.EnableDisableOGAGInput('isAG', 'AGYear');
    if (id == 'isCWG') this.EnableDisableOGAGInput('isCWG', 'CWGYear');
    if (value) {
      this.SectionOneForm.controls[FormControlName]?.setValidators([
        Validators.required,
        Validators.pattern(/^[12][0-9]{3}$/),
      ]);
      this.SectionOneForm.controls[FormControlName]?.setValue('0');
      this.SectionOneForm.controls[FormControlName]?.markAllAsTouched();
    }
  }

  EnableDisableOGAGInput(DDcontrolName: string, inputControlName: string) {
    let valDD = this.SectionOneForm.controls[DDcontrolName].value;
    let input = this.SectionOneForm.controls[inputControlName];
    if (valDD == 'false') {
      input.disable({ onlySelf: true });
      input.reset();
    } else {
      input.enable({ onlySelf: true });
      input.reset();
    }
  }

  DisableAddButton(form: any) {
    return this._commonApi.DisableWhenFormIsInvalid(form);
  }

  GoToSectionTwo() {
    console.log('save btn is');
    this.dataFromChild.emit('Form_PartB_02');
  }
  GoToSummery() {
    this.dataFromChild.emit('Form_PartC_home');
  }

  private AddSecondSectionFields(data?: any) {
    return this.fb.group({
      Competition: [{ value: data?.Competition || '', disabled: true }],
      Event: [
        data?.Event || 0,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{0,4}$/),
        ]),
      ],
      Medal: [
        data?.Medal || 0,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{0,4}$/),
        ]),
      ],
      Remarks: [data?.Remarks || ''],
      sport_name: [data?.sport_name || '0'],
      sport_id: [this.userDetail?.sportId || 0],
      CompetitionId: [data?.CompetitionId || '', [Validators.required]],
      Id: [data?.Id || 0],
      Category: [data?.Category || 'Junior'],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    });
  }

  private AddThirdSectionFields(data?: any) {
    return this.fb.group({
      Competition: [
        { value: data?.Competition || '', disabled: true },
        [Validators.required],
      ],
      Event: [
        data?.Event,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{0,4}$/),
        ]),
      ],
      Medal: [
        data?.Medal,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[0-9]{0,4}$/),
        ]),
      ],
      Remarks: [data?.Remarks || ''],
      sport_name: [data?.sport_name || ''],
      sport_id: [this.userDetail?.sportId || 0],
      CompetitionId: [data?.CompetitionId || '', [Validators.required]],
      Id: [data?.Id || 0],
      Category: [data?.Category || 'Junior'],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    });
  }
}
