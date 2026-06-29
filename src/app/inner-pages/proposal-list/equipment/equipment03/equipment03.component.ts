import { ActcFormsService } from './../../../../_common/services/actc-forms.service';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, Subject, forkJoin, map, takeUntil } from 'rxjs';
import { IUserCredentials } from 'src/app/_common/interface/common.interface';
import { equipmentSectionThreeInterface } from 'src/app/_common/interface/individuals/equipment.interface';
import { AlertService } from 'src/app/_common/services/alert.service';
import { EquipmentService } from 'src/app/_common/services/individuals/equipment.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { ProposalListState } from 'src/app/inner-pages/proposal-list/proposal-list.state';

@Component({
  selector: 'app-equipment03',
  templateUrl: './equipment03.component.html',
  styleUrls: ['./equipment03.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Equipment03Component implements OnInit {
  userDetail!: IUserCredentials;
  userData: any;
  unsubscribe: Subject<any> = new Subject();
  prefixViewPath: string = "http://192.168.23.254:72/assets/data/ACTC/any/";
  Eq03Form!: FormGroup;
  currency: Array<any> = []
  Eq03Data: Array<equipmentSectionThreeInterface> = []
  EquipmentEstimation: Array<any> = []
  EquipmentTendering: Array<any> = []
  completeList$: Observable<any> = new Observable();
  proposalRouteData: any;
  proposalEncodedRouteData: any;
  isEditable: any;

  constructor(
    private _fb: FormBuilder,
    private _localStorage: StorageService,
    public _actc: ActcFormsService,
    private _equipmentService: EquipmentService,
    private _dataSevice: ProposalListState,
    private _alert: AlertService,
    private _ref : ChangeDetectorRef,
    private _router :Router
  ) { }


  ngOnInit(): void {
    this._dataSevice.porposalRouteData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalRouteData = response);
    this._dataSevice.proposalEncodedData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalEncodedRouteData = response);
    this.userDetail = this._localStorage.GetUserAllCredentials();
    this.Eq03Form = this.Eq03FormForm()
    this.getData();
  }

  Eq03FormForm() {
    return this._fb.group({
      // beingDoneCompletely: [''],
      save_Cost_Analysis_Rate_Reasonability: this._fb.array([]),
    })
  }

  get equipment03FromArray() { return this.Eq03Form.controls['save_Cost_Analysis_Rate_Reasonability'] as FormArray }


  getData() {
    let EquipmentEstimation$ = this._equipmentService.GetEquipmentEstimation();
    let EquipmentTendering$ = this._equipmentService.GetEquipmentTendering();
    let Equipment03Data$ = this._equipmentService.GetSection03EquipmentDetails(this.proposalRouteData.Individual_Id, this.proposalRouteData.Proposal_Id, this.userDetail.role_id);
    this.completeList$ = forkJoin([Equipment03Data$, EquipmentEstimation$, EquipmentTendering$]).pipe(
      map(([Equipment03Data, EquipmentEstimation, EquipmentTendering]) => {
        this.Eq03Data = [...Equipment03Data];
        this.EquipmentEstimation = [...EquipmentEstimation ]
        this.EquipmentTendering = [...EquipmentTendering ];
        this.isEditable = this.Eq03Data[0]?.isEditable
        if (this.Eq03Data.length) {
          this.Eq03Data?.forEach(data => {
            this.equipment03FromArray?.push(this.equipmentDetailsInputFields(data));

          })
        }
        if (!this.isEditable) this.Eq03Form.disable({ onlySelf: true })
        return true;
      })
    )
  }
  saveForm(isfinalSave: number) {
    let dataToSend = this.Eq03Form.getRawValue()
    if (!this.Eq03Form.valid) {

      this.Eq03Form.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    }
    else {
      this._equipmentService.SaveEquipment03FormDetails(this.proposalRouteData.Individual_Id, this.userDetail.user_id, this.proposalRouteData.Proposal_Id, 0, this.userDetail.role_id, isfinalSave, dataToSend).subscribe({
        next: (response: any) => {
          if (response) {
            this._alert.ShowSuccess("Data Saved Successfully.");
            this._router.navigate(['/proposal-list']);
          }
          else this._alert.ShowWarning("Unable to save form.", 0, "Please try again.", true);
        }, error: (err) => {}
      })
    }
  }
   NavigateToOtherSection(section: number) { this._equipmentService.NavigateToFeSection(this.proposalEncodedRouteData, section); }

  private equipmentDetailsInputFields(data?: equipmentSectionThreeInterface): FormGroup {
    return this._fb.group({
      id: [data?.id || 0],
      proposal_Id: [data?.proposal_Id || this.proposalRouteData.Proposal_Id ],
      item_Id: [{value: data?.equipment_Id || '', disabled: true}, Validators.compose([Validators.required])],
      estimated_unit_price: [data?.estimated_unit_price || "", Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,08}$/)])],
      estimation_area_id: [data?.estimation_area_id || "", Validators.compose([Validators.required])],
      supporting_document: [data?.supporting_document || "", Validators.compose([Validators.required])],
      tendering_method_id: [data?.tendering_method_id || "", Validators.compose([Validators.required])],
      role_id: [this.userDetail.role_id]
    });
  }

   // ---------------------------------To Upload document ------------------------------------------------//
   swalFileUploadSuccess() { this._alert.swalPopSuccessTimer("File Uploaded") }
   swalFileUploadError(errMsg: any) { this._alert.swalPopErrorTimer(errMsg) }
   verifyDocumentFileExtension(files: any) {
     var fileIndex = files[0].name.lastIndexOf(".") + 1;
     var extFile = files[0].name.substr(fileIndex, files[0].name.length).toLowerCase();
     return extFile
   }
   verifyFileSize(files: any) { 
     var fileSize = files[0].size 
     return fileSize 
   }
   uploadEquipmentFile(files: any, index: number, formArrayName: FormArray, formcontrolName: string) {
     if (files.length != 0) {
       var extFile = this.verifyDocumentFileExtension(files)
       if (extFile == "pdf" || extFile == "jpg" || extFile == "jpeg") {
         var fileSize = this.verifyFileSize(files)
         if (fileSize <= 2097152) {
           const formData = new FormData();
           for (let i = 0; i < files.length; i++) {
             formData.append("file", files[i], files[i].name);
             formData.append("path", "documents\\UploadJoining")
             formData.append("uploadType", "3")
           }
           
           this._equipmentService.uploadFile(formData).subscribe({
             next: (res: any) => {
               
               if (res.isUploaded == true) {
                 this.swalFileUploadSuccess();
                 formArrayName.controls[index].get(formcontrolName)?.setValue(res.filedataList[0].filePath)
               } else {
                 var errMsg
                 res.errorMsg ? errMsg = res.errorMsg : errMsg = 'Failed Please Try Again!';
                 this.swalFileUploadError(errMsg);
               }
               
               this._ref.detectChanges();
             }
           })
         } else this._alert.ShowWarning("File Size must be Below 2mb")
       } else this._alert.ShowWarning('Only pdf, Jpg files is allowed!',0,'Please Select valid File Type')
     }
   }
   reftodocument(val: any, index: number) {return this.prefixViewPath + val}


}
