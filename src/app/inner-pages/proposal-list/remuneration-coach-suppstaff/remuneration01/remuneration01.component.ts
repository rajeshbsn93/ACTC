import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, Subject, forkJoin, map, takeUntil } from 'rxjs';
import { HiringEmpanelmentProcess, IRemunerationDesignation, RemunerationForeignCoachSupportStaff } from 'src/app/_common/interface/individuals/remuneration.interface';
import { IUserCredentials } from 'src/app/_common/interface/common.interface';
import { AlertService } from 'src/app/_common/services/alert.service';
import { ProposalListState } from 'src/app/inner-pages/proposal-list/proposal-list.state';
import { RemunerationService } from 'src/app/_common/services/individuals/remuneration.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { NccService } from 'src/app/_common/services/individuals/ncc.service';
import { CommonFormsService } from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { ConvertBooleanToBooleanString } from 'src/app/_common/services/manage-actc/common.service';
import { FinYearDateValidation } from 'src/app/_common/utilities/nsf.util';


@Component({
  selector: 'app-remuneration01',
  templateUrl: './remuneration01.component.html',
  styleUrls: ['./remuneration01.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [NccService]
})

export class Remuneration01Component implements OnInit {
  proposalId: any;
  Re01Data!: Array<RemunerationForeignCoachSupportStaff>;
  Fetch01Data!: Array<HiringEmpanelmentProcess>;
  unsubscribe: Subject<any> = new Subject();
  designatioanArr: IRemunerationDesignation[] = [];
  Re01Form!: FormGroup;
  userDetail!: IUserCredentials;
  prefixViewPath: string = "http://192.168.23.254:72/assets/data/ACTC/any/";
  addIssuedOrNotDDArr: Array<any> = [{ 'id': true, 'value': 'Yes' }, { 'id': false, 'value': 'No' }]
  ReData$: Observable<any> = new Observable();
  Re01Data$: Observable<any> = new Observable();
  Fetch01Data$: Observable<any> = new Observable();
  proposalRouteData: any;
  proposalEncodedRouteData: any;
  isEditable: any;

  constructor(
    private _fb: FormBuilder,
    private _alert: AlertService,
    private _ReService: RemunerationService,
    private _dataSevice: ProposalListState,
    private _localStorage: StorageService,
    private _ref: ChangeDetectorRef,
    private _common: CommonFormsService,

  ) { }
 
  ngOnInit() {
   
        this._dataSevice.porposalRouteData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalRouteData = response);
        this._dataSevice.proposalEncodedData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalEncodedRouteData = response); 
        console.log(this.proposalRouteData)
        this.userDetail = this._localStorage.GetUserAllCredentials();
        console.log(this.userDetail)
        this.Re01Form = this.Re01FormControl();
        this.getRe01Data();
  }
  
  Re01FormControl() {
    return this._fb.group({
      hiring_Empanelment_Process: this._fb.array([]),
    })
  }
  get hiringEmpanelmentProcessFromArray() { return this.Re01Form.controls['hiring_Empanelment_Process'] as FormArray}

  populateDesignation(val: any) {
    val.forEach((ele: IRemunerationDesignation) => {
      this.designatioanArr.push({
        Designation: ele.Designation,
        Designation_Id: ele.Designation_Id
      });
    });
    this.designatioanArr = this.designatioanArr.filter((obj, index, self) => index === self.findIndex((t) => t.Designation_Id === obj.Designation_Id && t.Designation === obj.Designation));
  }


  getRe01Data() {
   
    this.Re01Data$ = this._ReService.GetReForeignCoachSSDetails(this.proposalRouteData.Individual_Id);
    this.Fetch01Data$ = this._ReService.GetReHiringEmpanelmentProcessDetails(this.proposalRouteData.Proposal_Id, this.proposalRouteData.Individual_Id, this.userDetail.role_id, this.userDetail.user_id);
    this.ReData$ = forkJoin([this.Re01Data$, this.Fetch01Data$]).pipe(
      map(([Re01Data, Fetch01Data]) => {
        
        this.Re01Data = Re01Data;
        this.Fetch01Data = Fetch01Data;
        this.isEditable = Fetch01Data[0]?.isEditable
        this.populateDesignation(this.Re01Data);
        if (this.Fetch01Data.length != 0) {
          this.Fetch01Data.forEach((data: any, index: any) => {
            this.hiringEmpanelmentProcessFromArray.push(this.hiringEmpanelmentProcessInputFields(data));
            this.hiringEmpanelmentProcessFromArray.controls[index].get('designation_Id')?.patchValue(data.Designation_Id);
          });
        }else{
          this.designatioanArr.forEach((data: any, index: any) => {
            this.hiringEmpanelmentProcessFromArray.push(this.hiringEmpanelmentProcessInputFields(data));
            this.hiringEmpanelmentProcessFromArray.controls[index].get('designation_Id')?.patchValue(this.designatioanArr[index]?.Designation_Id);
          });
        }
        if (!this.isEditable) this.Re01Form.disable({ onlySelf: true });
        
        return true;
      }))
  }

  saveForm(form: any) {
    
    let dataToSend = this.Re01Form.getRawValue()
    if (!form.valid) {
      
      this.Re01Form.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    }
    else {
      this._ReService.PostHiringEmpanelmentProcess(this.proposalRouteData.Individual_Id, this.userDetail.user_id, dataToSend).subscribe({
          next: (response: any) => {
            
            if (response) {
              this._alert.ShowSuccess("Data Saved Successfully.");
               this.NavigateToOtherSection(2);
              // this._router.navigate(['proposal-list/remuneration', this.proposalEncodedRouteData,'section-2'])
            }
            else this._alert.ShowWarning("Unable to save form.", 0, "Please try again.", true);
          }, 
          error: (err) => {}
        })
    }
  }
  NavigateToOtherSection(section: number) { this._ReService.NavigateToFeSection(this.proposalEncodedRouteData, section); }

  private hiringEmpanelmentProcessInputFields(data: any) {
    return this._fb.group({
      id: [data?.id || 0],
      designation_Id: [{ value: data?.Designation_Id || '', disabled: true }, Validators.compose([Validators.required])],
      whether_Advertisement_Issued_Not: [ConvertBooleanToBooleanString?.(data?.Whether_Advertisement_Issued_Not) || '', Validators.compose([Validators.required])],
      advertise_Upload_Date: [this._common.ConvertStringToCalendarDateFormat(data?.Advertise_Upload_Date) || '', Validators.compose([Validators.required])],
      last_Date: [this._common.ConvertStringToCalendarDateFormat(data?.Last_Date) || '', Validators.compose([Validators.required])],
      applications_Received: [data?.Applications_Received || '', Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,08}$/)])],
      applications_Upload: [data.Applications_Upload, Validators.compose([Validators.required])],
      shortlisted_Application: [data?.Shortlisted_Application || '', Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,08}$/)])],
      scoring_Upload: [data?.Scoring_Upload || '', Validators.compose([Validators.required])],
      role_id: [this.userDetail.role_id]
    });
  }

  //---------------------------------- To Validate From_Date and To_Date ----------------------------------//
  SelectedDate(formArrayControls: FormArray, index: number, FromDateControl: string, ToDateControl: string) {
    FinYearDateValidation(formArrayControls, index, FromDateControl, ToDateControl)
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
  uploadRe1File(files: any, index: number, formArrayName: FormArray, formcontrolName: string) {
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
          
          this._ReService.uploadFile(formData).subscribe({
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

