import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { forkJoin, map, Observable, takeUntil } from 'rxjs';
import { CampDetails, CampDetailsAllData, Individual_Tournamnet_EventGroup, Ncc01FormGroup, SaveNcc01 } from 'src/app/_common/interface/individuals/ncc.interface';
import { NccService } from 'src/app/_common/services/individuals/ncc.service';
import { ConvertBooleanStringToBoolean, GetFormControlValue } from 'src/app/_common/services/manage-actc/common.service';
import { Ncc01FormControls, NccEnum } from './ncc01.formcontrol';


@Component({
  selector: 'ncc-01',
  templateUrl: './ncc01.component.html',
  styleUrls: ['./ncc01.component.scss'],
  providers: [NccService, Ncc01FormControls, DatePipe]
})
export class Ncc01Component extends Ncc01FormControls implements OnDestroy, OnInit {

  cityType: Array<string> = ["X", "Y", "Z"];
  brochureFileUploadUrl: any;
  prefixViewPath: string = 'http://192.168.23.254:72/assets/data/ACTC/any/';
  viewPathNew: any;

  constructor() {
    super();
    this.ncc01Form = this._fb.group({});
  }

  ngOnInit() {
    this.GetRouteData();
    this.GetData();
  }

  ngOnDestroy(): void {
    this.ngUnsubscribe.next(1);
    this.ngUnsubscribe.complete();
  }

  GetRouteData() {
    // this._individualState.proposalId$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.proposalId = response);
    // this._individualState.FinYear$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.FinYear = response);
    this._individualState.userId$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.userId = response);

    this._individualState.porposalRouteData$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.proposalRouteData = response);
    this._individualState.proposalEncodedData$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.proposalEncodedRouteData = response);

  }

  getData$: Observable<CampDetailsAllData> = new Observable();
  eventGroupArray: Array<Individual_Tournamnet_EventGroup> = [];

  GetData() {
    
    const campDetails$: Observable<CampDetails> = this._ncc.GetCampDetails(this.proposalRouteData.Proposal_Id, this.userId);
    const individualEventGroup$ = this._ncc.Individual_Tournamnet_EventGroup_by_Id(this.proposalRouteData.Proposal_Id);
    const stateDD$ = this._common.getStateDD$;
    this.getData$ = forkJoin([campDetails$, individualEventGroup$, stateDD$]).pipe(
      map(([campDetails, individualEventGroup, stateDD]) => {
        
        const responseObj: CampDetailsAllData = {
          campDetail: campDetails,
          individualEventGroup: individualEventGroup,
          stateDD: stateDD,
        };
        this.eventGroupArray = [...individualEventGroup];

        if (!this._common.IsNullOrEmpty(campDetails.IndividualModificationDetails, campDetails.IndividualNCCForignVisit)) {

          campDetails.IndividualModificationDetails.forEach(ele => {
            this.ncc01Form.addControl(NccEnum.competitionDetails, this.GetCompetitionDetail(ele));
            this.ncc01Form.addControl(NccEnum.eventModification, this.GetEventModification(ele));
            this.ncc01Form.addControl(NccEnum.justifications, this.GetJustifications(ele));
            if (ele.Revised_State_Id != 0) this.CheckForStateId(ele.Revised_State_Id);
            this.viewPathNew = this.prefixViewPath + ele.Document;
          });

          campDetails.IndividualNCCForignVisit.forEach(ele => {
            this.ncc01Form.addControl(NccEnum.foreignVisits, this.GetForeignVisits(ele));
          });
        } else {
          this.ncc01Form.addControl(NccEnum.foreignVisits, this.GetForeignVisits());
          this.ncc01Form.addControl(NccEnum.competitionDetails, this.GetCompetitionDetail());
          this.ncc01Form.addControl(NccEnum.eventModification, this.GetEventModification());
          this.ncc01Form.addControl(NccEnum.justifications, this.GetJustifications());
        }

        this.CheckforModifiedVenue(GetFormControlValue(this.ncc01Form, `${NccEnum.competitionDetails}.Is_Venue_Modified`));
        this.CheckForModifiedDate(GetFormControlValue(this.ncc01Form, `${NccEnum.eventModification}.Is_Date_Modified`));
        this.CheckModifiedTeam(GetFormControlValue(this.ncc01Form, `${NccEnum.eventModification}.Is_Team_Modified`));
        return responseObj;
      })
    )
  }

  SaveForm(formData: Ncc01FormGroup) {
    console.log(this.ncc01Form)
    if (this.ncc01Form.valid) {
      // 

      formData.competitionDetails.Is_Venue_Modified = ConvertBooleanStringToBoolean(formData.competitionDetails.Is_Venue_Modified);
      formData.eventModification.Is_Date_Modified = ConvertBooleanStringToBoolean(formData.eventModification.Is_Date_Modified);
      formData.eventModification.Is_Team_Modified = ConvertBooleanStringToBoolean(formData.eventModification.Is_Team_Modified);

      const NccForm: Partial<SaveNcc01> = {
        IndividualModification: [Object.assign({}, formData.competitionDetails, formData.eventModification, formData.justifications)],
        IndividualNCCForignVisit: [formData.foreignVisits]
      };

      this._ncc.Save_Camp_Modification_Details(this.userId, NccForm).pipe(takeUntil(this.ngUnsubscribe)).subscribe({
        next: (response) => {
          
          if (response) {
            this._alert.ShowSuccess('Data Saved Successfully.');
            this.NavigateToOtherSection();
          }
          else this._alert.ShowWarning("Error", 0, "Data can not be saved", true);
        }, error: (error) => {
          
          this._alert.ShowWarning("Error!", 0, "An unexpected error occurred. Please contact your admin", true);
        }
      })
    } else {
      this.ncc01Form.markAllAsTouched();
      this._alert.ShowWarning('Invalid form', 0, 'Please fill all required fields', true);
    }
  }

  CheckForStateId(stateId: unknown) {
    this._common.GetCityByStateId(stateId).pipe(map(response => {
      return response;
    }), takeUntil(this.ngUnsubscribe)).subscribe((response) => {
      this.cityDDArr = [...response];
    })
  }



  verifyDocumentFileExtension(files: any) {
    var fileIndex = files[0].name.lastIndexOf(".") + 1;
    var extFile = files[0].name.substr(fileIndex, files[0].name.length).toLowerCase();
    return extFile
  }
  verifyFileSize(files: any) {
    var fileSize = files[0].size
    return fileSize
  }

  brochureFileUploadRes: any
  uploadBrochureFile(files: any) {
    if (files.length === 0) {
      return;
    } else {
      var extFile = this.verifyDocumentFileExtension(files)
      if (extFile == "jpg" || extFile == "jpeg" || extFile == "png" || extFile == "pdf" || extFile == "doc" || extFile == "docx" || extFile == "xls" || extFile == "xlsx") {
        var fileSize = this.verifyFileSize(files)
        if (fileSize <= 2097152) {
          const formData = new FormData();
          for (let i = 0; i < files.length; i++) {
            formData.append("file", files[i], files[i].name);
            formData.append("path", "documents\\UploadJoining") //fedocument
            formData.append("uploadType", "3")
          }
          
          this._ncc.uploadFile(formData).subscribe({
            next: (res) => {
              console.log(res);
              this.brochureFileUploadRes = res;
              if (this.brochureFileUploadRes.isUploaded == true) {
                this._alert.swalPopSuccessTimer("File Uploaded");
                this.ncc01Form.get(`${NccEnum.eventModification}.Document`)
                this.brochureFileUploadUrl = this.brochureFileUploadRes.filedataList[0].filePath
                // this.prefixViewPath='http://192.168.23.254:72/assets/data/ACTC/any/';
                console.log(this.prefixViewPath);

                this.viewPathNew = this.prefixViewPath + this.brochureFileUploadUrl;
                // this._ref.detectChanges();
                console.log(this.brochureFileUploadUrl);
              } else {
                var errMsg
                if (this.brochureFileUploadRes.errorMsg) {
                  errMsg = this.brochureFileUploadRes.errorMsg
                } else {
                  errMsg = 'Failed Please Try Again!'
                }
                this._alert.swalPopErrorTimer(errMsg)
              }
            }
          })
          
        } else {
          this._alert.ShowWarning("File Size must be Below 2mb")
        }
      }
      else {
        this._alert.ShowWarning('Only jpg, jpeg, png, pdf, doc, docx, xls, xlsx  files is allowed!')
      }
    }
  }


}
