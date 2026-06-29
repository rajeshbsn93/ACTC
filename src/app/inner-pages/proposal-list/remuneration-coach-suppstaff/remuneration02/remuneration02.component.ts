import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, } from '@angular/core';
import { remunerationFormsControls } from './remuneration02.formcontrols';
import { RemunerationService } from 'src/app/_common/services/individuals/remuneration.service';
import { CommonFormsService } from "src/app/_common/services/actc-forms-service/common-forms.service";
import { Observable, forkJoin, map, takeUntil } from 'rxjs';
import { IRemunerationDesignation } from 'src/app/_common/interface/individuals/remuneration.interface';
import {  ProposalListState } from 'src/app/inner-pages/proposal-list/proposal-list.state';
import { NccService } from 'src/app/_common/services/individuals/ncc.service';

@Component({
  selector: 'app-remuneration02',
  templateUrl: './remuneration02.component.html',
  styleUrls: ['./remuneration02.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [RemunerationService,NccService],
  
})
export class Remuneration02Component extends remunerationFormsControls implements OnInit, OnDestroy {
  isEditable:any
  state: any;
  level: string = "national";
  alldata: any;
  designationArr: IRemunerationDesignation[]=[];
  formtwodata: any;
  roleId: any;
  Data2: any;
  FormTwoData:any;
  prefixViewPath: string = "http://192.168.23.254:72/assets/data/ACTC/any/";
  Re02Data! : Array<any>
  Fetch02Data! : Array<any>
  Re02Data$: Observable<any> = new Observable();
  Fetch02Data$: Observable<any> = new Observable();
  ReData$: Observable<any> = new Observable();
  proposalRouteData: any;
  proposalEncodedRouteData: any;
  constructor(
    private _service:CommonFormsService,
    private _dataSevice:ProposalListState,
    private _ref :ChangeDetectorRef
  ){
    super();
  }

  
  remunerationLevel:any;
  ngOnInit(): void {
    this._dataSevice.porposalRouteData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalRouteData = response);
    this._dataSevice.proposalEncodedData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalEncodedRouteData = response); 
    this.userDetail = this._localStorage.GetUserAllCredentials();
    this.rem02 = this.AddFeInputFields(); 
    this.GetStateList();
    this.getRe02Data();
     
  }

  GetStateList(){
    this._service.getStateDD$.subscribe((response:any) =>{
      this.state = response;
      });
  }
  populateDesignation(Val:any){
    Val.forEach((element : IRemunerationDesignation)=> {
      this.designationArr.push({
        Designation: element.Designation,
        Designation_Id: element.Designation_Id
      });
    });
   this.designationArr= this.designationArr.filter((obj,index,self)=> index === self.findIndex((t) => t.Designation_Id === obj.Designation_Id && t.Designation === obj.Designation) );
  }

  getRe02Data(){
    
        this.Re02Data$ = this._ReService.GetReForeignCoachSSDetails(this.proposalRouteData.Individual_Id);
        this.Fetch02Data$ =this._ReService.GetFormDataTwo(this.proposalRouteData.Proposal_Id, this.proposalRouteData.Individual_Id,this.userDetail.user_id, this.userDetail.role_id);
        this.ReData$ = forkJoin ([this.Re02Data$, this.Fetch02Data$]).pipe(map(([Re02Data , Fetch02Data])=> {
        
        this.Re02Data = Re02Data;
        this.Fetch02Data = Fetch02Data;
        this.isEditable = Fetch02Data[0]?.isEditable
        this.populateDesignation(this.Re02Data);
        if (this.Fetch02Data.length != 0) {
        this.Fetch02Data.forEach((data: any, index: any) => {
           this.empaneled_Coaches_SSFormArr.push(this.empaneled_Coaches_SSInputFields(data));
           this.empaneled_Coaches_SSFormArr.controls[index].get('designation_Id')?.patchValue(data?.Designation_Id);
         });
       }
       else{
        this.designationArr.forEach((data: any, index: any) => {
           this.empaneled_Coaches_SSFormArr.push(this.empaneled_Coaches_SSInputFields(data));
           this.empaneled_Coaches_SSFormArr.controls[index].get('designation_Id')?.patchValue(this.designationArr[index]?.Designation_Id);
         });
       }
          if (!this.isEditable) this.rem02.disable({ onlySelf: true })
          
      return true;
    }))
  }



SaveData(isFinalSave: number){
	 
  let rawData = this.rem02.getRawValue()
  if(!this.rem02.valid){
    
    this.rem02.markAllAsTouched();
  this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
  }else{
			this._remunerationService.SaveReFormTwoDetails(this.proposalRouteData.Proposal_Id,this.proposalRouteData.Individual_Id, this.userDetail.user_id,  this.userDetail.role_id, 0 , isFinalSave, rawData).subscribe({
        next: (response: any) => {
          
          if (response) {
            this._alert.ShowSuccess("Data Saved Successfully.");
           this.NavigateToOtherSection(2)
          }
          else this._alert.ShowWarning("Unable to save form.", 0, "Please try again.", true);
        }, error: (err) => {}
      })
  }
}
NavigateToOtherSection(section: number) { this._ReService.NavigateToFeSection(this.proposalEncodedRouteData, section); }


//Upload File Starts Here ----------------

swalFileUploadSuccess() {this._alert.swalPopSuccessTimer("File Uploaded")}
swalFileUploadError(errMsg: any) {this._alert.swalPopErrorTimer(errMsg)}
verifyDocumentFileExtension(files: any) {
  var fileIndex = files[0].name.lastIndexOf(".") + 1;
  var extFile = files[0].name.substr(fileIndex, files[0].name.length).toLowerCase();
  return extFile
}
verifyFileSize(files: any) {
  var fileSize = files[0].size
  return fileSize
}

uploadRe02File(files: any, index: number) {
  if (files.length === 0) {
    return;
  } else {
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
        
        this._remunerationService.uploadFile(formData).subscribe({ 
          next: (res) => {
            
            this.brochureFileUploadRes = res;
            if (this.brochureFileUploadRes.isUploaded == true) {
              this.swalFileUploadSuccess()
              this.empaneled_Coaches_SSFormArr.controls[index].get('upload_Minutes_Of_Shortlisting')?.setValue(this.brochureFileUploadRes.filedataList[0].filePath)
            } else {
              var errMsg
              if (this.brochureFileUploadRes.errorMsg) {
                errMsg = this.brochureFileUploadRes.errorMsg
              } else {
                errMsg = 'Failed Please Try Again!'
              }
              this.swalFileUploadError(errMsg)
            }
            this._ref.detectChanges();
          }
        })
      } else {
        this._alert.ShowWarning("File Size must be Below 2mb")
      }
    }
    else {
      this._alert.ShowWarning('Only pdf, Jpg files is allowed!',0,'Please Select valid File Type')
    }
  }
}

reftodocument(val:any, index:number){ return this.prefixViewPath + val}
ngOnDestroy(): void {
    this.unsubscribe.next(1);
    this.unsubscribe.complete();
  }
}
type RemuS02FormGroup = "empaneled_Coaches_SS"  
export const ncc01FormControl:Record<RemuS02FormGroup,string> = {
  empaneled_Coaches_SS: "empaneled_Coaches_SS",
}

