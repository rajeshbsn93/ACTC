import { ChangeDetectorRef, inject } from "@angular/core"
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms"
import { Router } from "@angular/router";
import { Subject } from "rxjs";

import { CommonFormsService } from "src/app/_common/services/actc-forms-service/common-forms.service";
import { AlertService } from "src/app/_common/services/alert.service";

import { StorageService } from "src/app/_common/services/storage.service";
import { CoachSupportStaffDD } from "src/app/_common/interface/individuals/ncc.interface";
import { IUserCredentials } from "src/app/_common/interface/common.interface";
import { RemunerationService } from "src/app/_common/services/individuals/remuneration.service";
import { NccService } from "src/app/_common/services/individuals/ncc.service";
import { FinYearDateValidation } from "src/app/_common/utilities/nsf.util";



export class remunerationFormsControls {
    protected _fb = inject(FormBuilder);
    protected _common = inject(CommonFormsService);
    protected _localStorage = inject(StorageService);
    protected _alert = inject(AlertService);
    protected _changeRef = inject(ChangeDetectorRef);

    protected _router = inject(Router);
    protected _remunerationService = inject(RemunerationService);
    protected _ReService = inject(RemunerationService);
    protected _nccService = inject(NccService); 
    rem02!: FormGroup;
    listOfCoaches: Array<CoachSupportStaffDD> = []
    listOfSupportStaff: Array<CoachSupportStaffDD> = []
    proposalId: any;
    unsubscribe: Subject<any> = new Subject();
    userDetail!: IUserCredentials;
    PlayerDetailsFormArray: any;
    rollID: number | undefined;
    Re02Form!: FormGroup;
    brochureFileUploadRes: any; 
    brochureFileUploadUrl: any;
    
    AddFeInputFields() {
        return this._fb.group(<any>{
            empaneled_Coaches_SS: this._fb.array([])
        })
    }

    get empaneled_Coaches_SSFormArr() { return this.rem02.controls['empaneled_Coaches_SS'] as FormArray };

    empaneled_Coaches_SSInputFields( data:any) {
        return this._fb.group({
            id: [data?.Id || '0'],
            role_id:  [data?.Role_id || this.userDetail.role_id],
            designation_Id: [{value: data?.Designation_Id || '', disabled: true} ,Validators.required],
            name: [data?.Name || '',Validators.compose([Validators.required, Validators.pattern(/^[ A-Za-z]{1,100}$/) ])],
            department: [data?.Department || '',Validators.compose([Validators.required, Validators.pattern(/^[ A-Za-z]{1,100}$/) ])],
            state: [data?.State || '',Validators.required],
            to_Date: [this._common.ConvertStringToCalendarDateFormat(data?.To_Date)  || '',Validators.required],
            from_Date: [this._common.ConvertStringToCalendarDateFormat(data?.From_Date)  || '',Validators.required],
            salary: [data?.Salary || '',Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,08}$/)])],
            upload_Minutes_Of_Shortlisting: [data?.Upload_Minutes_Of_Shortlisting || '' ,Validators.required]  
        });
    } 

  //---------------------------------- To Validate From_Date and To_Date ----------------------------------//
  SelectedDate(formArrayControls: FormArray, index: number, FromDateControl: string, ToDateControl: string) {
    FinYearDateValidation(formArrayControls, index, FromDateControl, ToDateControl)
  }
}
