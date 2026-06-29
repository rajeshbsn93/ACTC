import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormBuilder, FormArray, Validators } from '@angular/forms';
import { forkJoin, map, Observable, Subject, takeUntil } from 'rxjs';
import { IUserCredentials } from 'src/app/_common/interface/common.interface';
import { equipmentSectionOneInterface } from 'src/app/_common/interface/individuals/equipment.interface';
import { ActcFormsService } from 'src/app/_common/services/actc-forms.service';
import { AlertService } from 'src/app/_common/services/alert.service';
import { EquipmentService } from 'src/app/_common/services/individuals/equipment.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { ProposalListState } from 'src/app/inner-pages/proposal-list/proposal-list.state';


@Component({
  selector: 'app-equipment01',
  templateUrl: './equipment01.component.html',
  styleUrls: ['./equipment01.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Equipment01Component implements OnInit {
  userDetail!: IUserCredentials;
  unsubscribe: Subject<any> = new Subject();
  equipmentForm!: any;
  currency: Array<any> = []
  data: Array<equipmentSectionOneInterface> = [];
  proposalRouteData: any;
  proposalEncodedRouteData: any
  completeList$: Observable<any> = new Observable();
  isEditable!: boolean;
  resultValue!: number;

  constructor(
    private _fb: FormBuilder,
    private _alert: AlertService,
    private _localStorage: StorageService,
    private _dataSevice: ProposalListState,
    public _actc: ActcFormsService, 
    private _equipmentService: EquipmentService)
     { }
   
    

  ngOnInit(): void {
    this._dataSevice.porposalRouteData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalRouteData = response);
    this._dataSevice.proposalEncodedData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalEncodedRouteData = response); 
    this.equipmentForm = this._fb.group({
      beingDoneCompletely: [''],
      saveIndividualEquipmentDetails: this._fb.array([]),
    });
    this.userDetail = this._localStorage.GetUserAllCredentials();
    this.getData();
  }

  

  getData() {
    let getCurrencyList$ = this._actc.GetCurrencyList();
    let Equipment01Data$ = this._equipmentService.GetEquipmentDetails(this.proposalRouteData.Individual_Id,this.proposalRouteData.Proposal_Id,this.userDetail.role_id );
    this.completeList$ = forkJoin([getCurrencyList$, Equipment01Data$]).pipe(
      map(([getCurrencyList, Equipment01Data]) => {
        this.currency = [...getCurrencyList];
        this.data = [...Equipment01Data];
        this.isEditable=this.data[0]?.isEditable
        if (this.data.length) {
          this.data.forEach(element => {
            this.equipments.push(this.equipmentDetailsInputFields(element));
          })
        }
        if (!this.isEditable) this.equipmentForm.disable({ onlySelf: true })
        return true
      })
    )
  }

  private equipmentDetailsInputFields(data?: equipmentSectionOneInterface) {
    return this._fb.group({
      id: [data?.id || 0],
      proposal_Id: [data?.proposal_Id || this.proposalRouteData.Proposal_Id],
      item_Id: [{ value: data?.equipment_Id || "", disabled: true }, Validators.required],
      specifications: [data?.specifications || "", Validators.compose([Validators.required, Validators.pattern(/^[ a-zA-Z0-9]{1,100}$/)])],
      brands_available: [data?.brands_available || "", Validators.compose([Validators.required, Validators.pattern(/^[ a-zA-Z0-9]{1,100}$/)])],
      brands_Desired: [data?.brands_Desired || "", Validators.compose([Validators.required, Validators.pattern(/^[ a-zA-Z0-9]{1,100}$/)])],
      qty: [data?.quantity || "", Validators.compose([Validators.required, Validators.pattern(/^\d{1,5}$/)])],
      estimated_unit_price: [data?.estimated_unit_price || '', Validators.compose([Validators.required, Validators.pattern(/^\d{1,9}$/)])],
      currency_id: [data?.currency_Id || "", Validators.required],
      currency_conversion_rate: [data?.currency_conversion_rate || '', Validators.compose([Validators.required, Validators.pattern(/^\d{1,3}$|(?=^.{1,6}$)^\d+\.\d{0,2}$(\.\d{1,2})?/)])],
      tax: [data?.tax || '', Validators.compose([Validators.required, Validators.pattern(/^\d{1,2}$/)])],
      total_cost: [{ value: data?.total_cost || '', disabled: true }, Validators.compose([Validators.required, Validators.pattern(/[+-]?([0-9]*[.])?[0-9]+/)])],
      role_id: this.userDetail.role_id
    });
  }

  get equipments(): FormArray {return this.equipmentForm.get("saveIndividualEquipmentDetails") as FormArray}

  onSubmit(form: any) {
    let formData = this.equipmentForm.getRawValue()
    delete formData['beingDoneCompletely'];
    if (!form.valid) {
      this.equipmentForm.markAllAsTouched()
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    } else {
      formData.saveIndividualEquipmentDetails.map((data: any, index: number) => {
        formData.saveIndividualEquipmentDetails[index].currency_conversion_rate = parseInt(formData?.saveIndividualEquipmentDetails[index]?.currency_conversion_rate);
        formData.saveIndividualEquipmentDetails[index].estimated_unit_price = parseInt(formData?.saveIndividualEquipmentDetails[index]?.estimated_unit_price);
        formData.saveIndividualEquipmentDetails[index].tax = parseInt(formData?.saveIndividualEquipmentDetails[index]?.tax);
        formData.saveIndividualEquipmentDetails[index].currency_id = parseInt(formData?.saveIndividualEquipmentDetails[index]?.currency_id);
      })
      this._equipmentService.SaveEquipmentDetails(this.userDetail.user_id,this.proposalRouteData.Individual_Id, formData).pipe(takeUntil(this.unsubscribe)).subscribe((response: any) => {
        if (response) {
          this._alert.ShowSuccess("Data Saved Successfully.");
          this.NavigateToOtherSection(2)
        }
        else this._alert.ShowWarning("Unable to save form.", 0, "Please try again.", true)
      })
    }
  }

  NavigateToOtherSection(section: number) { this._equipmentService.NavigateToFeSection(this.proposalEncodedRouteData, section); }

  inputChange(index: number) {
    let total = (((this.equipmentForm.controls.saveIndividualEquipmentDetails.value[index]?.qty * 1) * (this.equipmentForm.controls.saveIndividualEquipmentDetails.value[index]?.estimated_unit_price * 1) * (this.equipmentForm.controls.saveIndividualEquipmentDetails.value[index]?.currency_conversion_rate * 1)) * (100 + (this.equipmentForm.controls.saveIndividualEquipmentDetails.value[index]?.tax * 1)) / 100);
    if (total) {
      this.equipmentForm.controls.saveIndividualEquipmentDetails.controls[index].get('total_cost').patchValue(total);
    } else {
      this.equipmentForm.controls.saveIndividualEquipmentDetails.controls[index].get('total_cost').patchValue(0);
    }


  }

}
