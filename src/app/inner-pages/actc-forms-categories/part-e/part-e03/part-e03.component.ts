import { Component, EventEmitter, Input, OnInit, Output, SimpleChange } from '@angular/core';
import { FormArray, FormBuilder, Validators } from '@angular/forms';
import { forkJoin, map, Observable, Subject, takeUntil } from 'rxjs';
import { IFormList, IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
import { CommonFormsService } from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { PartEService } from 'src/app/_common/services/actc-forms-service/part-e.service';
import { AlertService } from 'src/app/_common/services/alert.service';
import { StorageService } from 'src/app/_common/services/storage.service';

@Component({
  selector: 'part-e03',
  templateUrl: './part-e03.component.html',
  styleUrls: ['./part-e03.component.css']
})
export class PartE03Component implements OnInit {

  userData!: IUserCredentials;
  @Output() dataFromChild: any = new EventEmitter()
  @Input() ACTCRouteData!: IRouteDataFromManageACTC;
  @Input() formListData!: IFormList;
  loaderMain: boolean = false;

  sectionThreeForm: any;
  presentYear: any
  isDisabled: boolean = false;
  constructor(private _alert: AlertService, private _fb: FormBuilder, private _actcCommon: CommonFormsService, private _localStorage: StorageService, private _partEservice: PartEService) { }

  ngOnInit(): void {
    this.presentYear = this.ACTCRouteData.actionYear;
    this.userData = this._localStorage.GetUserAllCredentials();
    this.sectionThreeForm = this.AddFormGroup();
    this.GetData()
  }

  AddFormGroup() {
    return this._fb.group({
      sectionOne: this._fb.array([]),
      sectionTwo: this._fb.array([]),
    });
  }

  DisableAddButton(form: any) {
    return this._actcCommon.DisableWhenFormIsInvalid(form)
  }

  Get_SportEquipment_KI$: Observable<any> = new Observable()
  equipList$: Observable<any> = new Observable();
  getCurrencyList$: Observable<any> = new Observable();
  completeList$: Observable<any> = new Observable();
  flowStatusOfFinalSubmit$: Observable<any> = new Observable();
  flowStatusOfFinalSubmit: any

  currency: Array<any> = []
  SportEquipment_KI: Array<any> = []
  equipmentList: Array<any> = []

  dataToBeShownFirstSection: any = []
  dataToBeShownSecondSection: any = []

  consumableArr: any = []
  nonConsumableArr: any = []
  GetData() {
    console.log(" part c section 3 this.presentYear", this.presentYear);
    this.equipList$ = this._actcCommon.GetEquipmentList(this.ACTCRouteData.actC_Id)
    this.getCurrencyList$ = this._actcCommon.GetCurrencyList()
    this.Get_SportEquipment_KI$ = this._partEservice.Get_SportEquipment_KI(this.ACTCRouteData.actC_Id, 'ki_junior')
    this.flowStatusOfFinalSubmit$ = this._actcCommon.FormSubmitFlowStatus(this.userData.user_id, this.ACTCRouteData.actC_Id, this.userData.role_id)

    this.completeList$ = forkJoin([this.Get_SportEquipment_KI$, this.getCurrencyList$, this.equipList$, this.flowStatusOfFinalSubmit$]).pipe(
      map((response) => {
        console.log(response)
        this.SportEquipment_KI = [...response[0]]
        this.currency = [...response[1]]
        this.equipmentList = [...response[2]]
        this.flowStatusOfFinalSubmit = response[3]

        this.SportEquipment_KI.map((result: any) => {
          if (result.is_consumeable) this.dataToBeShownFirstSection.push(result)
          else this.dataToBeShownSecondSection.push(result)
        })

        this.equipmentList.map((response: any) => {
          if (response.is_consumeable) this.consumableArr.push(response)
          else this.nonConsumableArr.push(response)
        })

        this.AddNewFieldsAccordingToArray()
        if (this.flowStatusOfFinalSubmit.IsEditable == false) {
          this.isDisabled = true;
          this.sectionThreeForm.disable();
        }
        return response
      })
    )
  }

  AddNewFieldsAccordingToArray() {
    if (this.dataToBeShownFirstSection.length == 0) {
      this.FormArrayOne.push(this.Consumables())
    }
    else {
      this.dataToBeShownFirstSection.forEach((x: any) => {
        this.FormArrayOne.push(this.Consumables(x))
      })
    }

    if (this.dataToBeShownSecondSection.length == 0) {
      this.FormArrayTwo.push(this.NonConsumables())
    }
    else {
      this.dataToBeShownSecondSection.forEach((x: any) => {
        this.FormArrayTwo.push(this.NonConsumables(x))
      })
    }
  }

  NextButton(editableStatus: boolean, form: any, formValid: any) {
    if (editableStatus) this.dataFromChild.emit(this.formListData)
    else this.SaveForm(form, formValid)
  }

  unsubscribe: Subject<any> = new Subject()
  SaveForm(form: any, formValid: any) {
    let formDataArr = [...form.sectionOne, ...form.sectionTwo]

    if (!formValid.valid) {
      this.sectionThreeForm.markAllAsTouched()
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    } else {
      this.loaderMain = true;
      this._partEservice.Save_SportEquipment_KI(this.userData.user_id, this.presentYear, this.userData.sportId, 'ki_junior', this.ACTCRouteData.actC_Id, formDataArr).pipe(takeUntil(this.unsubscribe)).subscribe({
        next: (response) => {
          this.loaderMain = false;
          if (response) {
            this._alert.ShowSuccess("Data Saved Successfully.")
            this.dataFromChild.emit(this.formListData)
          }
        }
      })
    }
  }

  goToSectionTwo() {
    this.dataFromChild.emit('Form_PartE_02');
  }

  get FormArrayOne() {
    return this.sectionThreeForm.controls['sectionOne'] as FormArray;
  }

  get FormArrayTwo() {
    return this.sectionThreeForm.controls['sectionTwo'] as FormArray;
  }

  AddNewData(type: any) {
    if (type == 'firstStep') {
      this.FormArrayOne.push(this.Consumables());
    }
    if (type == 'secondStep') {
      this.FormArrayTwo.push(this.NonConsumables());
    }
  }

  RemoveField(index: number, type: any) {
    if (type == 'firstDelete') {
      this.FormArrayOne.removeAt(index);
    }
    if (type == 'secondDelete') {
      this.FormArrayTwo.removeAt(index);
    }
  }


  private Consumables(data?: any, section?: any, index?: any) {
    return this._fb.nonNullable.group({
      Id: [data?.Id || 0],
      Equipment_Id: [data?.Equipment_Id || '', Validators.compose([Validators.required])],
      Equipment_Name: [data?.Equipment_Name || ""],
      is_consumeable: [true],
      SportId: [data?.SportId || this.userData?.sportId],
      Year: [this.presentYear],
      Quantity: [data?.Quantity, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,6}$/)])],
      Price: [data?.Price, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,8}$/)])],
      Currency_Id: [data?.Currency_Id || '', Validators.compose([Validators.required])],
      Currency_Name: [data?.Currency_Name || ""],
      Conversion_Rate: [data?.Conversion_Rate, Validators.compose([Validators.required, Validators.pattern(/^(0|[1-9]\d*)?(\.\d+)?(?<=\d)$/)])],
      Expected_Price: [data?.Expected_Price || '0', Validators.compose([Validators.required, Validators.pattern(/^(0|[1-9]\d*)?(\.\d+)?(?<=\d)$/)])],
      Remarks: [data?.Remarks || "", Validators.compose([Validators.pattern(/^[ A-Za-z0-9_@./#&+-/s]{0,100}$/)])],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    })
  }

  private NonConsumables(data?: any, section?: any, index?: any) {
    return this._fb.nonNullable.group({
      Id: [data?.Id || 0],
      Equipment_Id: [data?.Equipment_Id || '', Validators.compose([Validators.required])],
      Equipment_Name: [data?.Equipment_Name || ""],
      is_consumeable: [false],
      SportId: [data?.SportId || this.userData?.sportId],
      Year: [this.presentYear],
      Quantity: [data?.Quantity, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,6}$/)])],
      Price: [data?.Price, Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,6}$/)])],
      Currency_Id: [data?.Currency_Id || '', Validators.compose([Validators.required])],
      Currency_Name: [data?.Currency_Name || ""],
      Conversion_Rate: [data?.Conversion_Rate, Validators.compose([Validators.required, Validators.pattern(/^(0|[1-9]\d*)?(\.\d+)?(?<=\d)$/)])],
      Expected_Price: [data?.Expected_Price || '0', Validators.compose([Validators.required, Validators.pattern(/^(0|[1-9]\d*)?(\.\d+)?(?<=\d)$/)])],
      Remarks: [data?.Remarks || "", Validators.compose([Validators.pattern(/^[ A-Za-z0-9_@./#&+-/s]{0,100}$/)])],
      ACTC_ID: [this.ACTCRouteData.actC_Id]
    })
  }

}
