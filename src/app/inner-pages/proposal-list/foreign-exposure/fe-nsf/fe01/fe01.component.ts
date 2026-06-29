import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FinYearDateValidation } from 'src/app/_common/utilities/nsf.util';
import { AlertService } from 'src/app/_common/services/alert.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { FeService } from 'src/app/_common/services/individuals/fe.service';
import { ProposalListState } from 'src/app/inner-pages/proposal-list/proposal-list.state';
import { CommonFormsService } from "src/app/_common/services/actc-forms-service/common-forms.service";
import { IProposalRouteData, IUserCredentials } from 'src/app/_common/interface/common.interface';
import { IFEHistory_Of_Previous_Event, IFEIndividial_Fe_Camp_Details, IFEIndividual_Fe_Event_Modification, IFESectionOneDetail } from 'src/app/_common/interface/individuals/fe.interface';
import { ConvertBooleanStringToBoolean } from 'src/app/_common/services/manage-actc/common.service';
import { NccService } from 'src/app/_common/services/individuals/ncc.service';
import { Observable, Subject, map, takeUntil } from 'rxjs';

@Component({
  selector: 'app-fe01',
  templateUrl: './fe01.component.html',
  styleUrls: ['./fe01.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [NccService, FeService]
})
export class Fe01Component {
  userDetail!: IUserCredentials;
  unsubscribe: Subject<any> = new Subject();
  EventCategory: Array<any> = ['senior', 'junior', 'sub-junior', 'para'];
  locationDetails: any;
  GetCountryDD: any;
  GetStateByCountryDD: any;
  GetCityByStateId: any;
  allEventData: any;
  brochureFileUploadRes: any;
  brochureFileUploadUrl: any;
  prefixViewPath: string = 'http://192.168.23.254:72/assets/data/ACTC/any/'
  viewPathNew: any
  proposalRouteData!: Partial<IProposalRouteData>
  proposalEncodedRouteData!: any
  fe01Form!: FormGroup;
  isEditable: boolean = true;

  constructor(private _fb: FormBuilder, private _alert: AlertService, private _localStorage: StorageService, private _feService: FeService, private _dataSevice: ProposalListState, public _nccService: NccService, private _common: CommonFormsService, private _ref: ChangeDetectorRef) { }

  ngOnInit() {
    this._dataSevice.porposalRouteData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalRouteData = response);
    this._dataSevice.proposalEncodedData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalEncodedRouteData = response);
    this.userDetail = this._localStorage.GetUserAllCredentials();
    this.fe01Form = this.fe01FormControl()
    this.getCountry()
    this.Getfe01Data()
  }

  // -------------------------------------To Get Country -----------------------------------------------//
  getCountry() {
    this._common.GetCountryDD('International').pipe(takeUntil(this.unsubscribe)).subscribe((res: any) => {
      if (res) {
        this.GetCountryDD = res;
      }

    })
  }
  // --------------------------------------To Get State by Country ------------------------------------//
  OnChangeCountryGetState(index: number, data: any) {
    this.eventModificationFromArray.controls[index]?.get('revised_State_Id')?.setValue('');
    this.eventModificationFromArray.controls[index]?.get('revised_City_Id')?.setValue('');
    this._common.GetStateByCountryDD(data).pipe(takeUntil(this.unsubscribe)).subscribe((res: any) => {
      this.GetStateByCountryDD = res;
      this._ref.detectChanges();
    })
  }
  // --------------------------------------To Get State by City -------------------------------------//
  OnChangeStateGetCity(index: number, data: any) {
    this.eventModificationFromArray.controls[index]?.get('revised_City_Id')?.setValue('');
    this._common.GetCityByStateId(data).pipe(takeUntil(this.unsubscribe)).subscribe((res: any) => {
      this.GetCityByStateId = res;
      this._ref.detectChanges();
    })
  }

  Fe01Data$: Observable<IFESectionOneDetail> = new Observable();
  Getfe01Data() {
    this.Fe01Data$ = this._feService.GetFeCampDetails(this.proposalRouteData.Proposal_Id!, this.userDetail.user_id, this.userDetail.role_id).pipe(map((response: any) => {
      console.log(response);
      if (response.Individial_FE_History_Of_Previous_Event?.length == 0 || response.Individial_FE_History_Of_Previous_Event == null) this.addNewInputField('individial_FE_History_Of_Previous_Event');
      else response.Individial_FE_History_Of_Previous_Event.forEach((data: IFEHistory_Of_Previous_Event) => this.immediateHistoryFromArray.push(this.immediateHistoryInputFields(data)))

      if (response.Individual_Fe_Event_Modification?.length == 0 || response.Individual_Fe_Event_Modification == null) this.addNewInputField('individual_Fe_Event_Modification');
      else response.Individual_Fe_Event_Modification.forEach((data: IFEIndividual_Fe_Event_Modification, index: number) => {
        this.allEventData = data;
        this.OnChangeCountryGetState(index, data.Revised_Country_Id);
        this.OnChangeStateGetCity(index, data.Revised_State_Id);
        this.eventModificationFromArray.push(this.eventModificationInputFields(data));
        this.IsVenueModify(data.Is_Venue_Modified, this.eventModificationFromArray, index);
        this.IsDateModify(data.Is_Date_Modified, this.eventModificationFromArray, index)
        this.IsParticipantModify(data.Is_Participants_Modified, this.eventModificationFromArray, index)
      })

      if (response.Individial_Fe_Camp_Details?.length == 0 || response.Individial_Fe_Camp_Details == null) this.addNewInputField('individial_Fe_Camp_Details');
      else response.Individial_Fe_Camp_Details.forEach((data: IFEIndividial_Fe_Camp_Details, index: number) => {
        this.viewPathNew = this.prefixViewPath + data.Brochure;
        this.comptetionDetailsFormArray.push(this.comptetionDetailsInputFields(data));
        this.IsSPONSORED(data?.Is_Event_Sponsored, this.comptetionDetailsFormArray, index);
        this.isEditable = response.Individial_Fe_Camp_Details[0]?.isEditable;
      })
      if (!this.isEditable) this.fe01Form.disable({ onlySelf: true })
      return response;
    }))
  }


  addNewInputField(type: string) {
    if (type == 'individial_Fe_Camp_Details') { this.comptetionDetailsFormArray.push(this.comptetionDetailsInputFields()); }
    if (type == 'individual_Fe_Event_Modification') { this.eventModificationFromArray.push(this.eventModificationInputFields()); }
    if (type == 'individial_FE_History_Of_Previous_Event') { this.immediateHistoryFromArray.push(this.immediateHistoryInputFields()); }
  }

  fe01FormControl() {
    return this._fb.group({
      individial_Fe_Camp_Details: this._fb.array([]),
      individual_Fe_Event_Modification: this._fb.array([]),
      individial_FE_History_Of_Previous_Event: this._fb.array([])
    })
  }

  SaveForm(formData: any, form: any) {
    let rawData: any = form.getRawValue();
    let deleteFormControlArr: Array<string> = ['EM_VenueDetails_Venue', 'EM_VenueDetails_State', 'EM_VenueDetails_Location', 'EM_VenueDetails_City', 'EM_Proposed_PCountry', 'EM_Proposed_PPlayer', 'EM_ProposedDate_From', 'EM_ProposedDate_To']
    rawData.individual_Fe_Event_Modification.map((data: any) => {
      deleteFormControlArr.forEach(ele => delete data[ele])
    })

    //-------------------------- convert String to boolean --------------------------//
    rawData.individial_Fe_Camp_Details.map((data: any, index: number) => {
      rawData.individial_Fe_Camp_Details[index].is_Event_Sponsored = ConvertBooleanStringToBoolean(rawData?.individial_Fe_Camp_Details[index]?.is_Event_Sponsored);
    })
    rawData.individual_Fe_Event_Modification.map((data: any, index: number) => {
      rawData.individual_Fe_Event_Modification[index].is_Venue_Modified = ConvertBooleanStringToBoolean(rawData.individual_Fe_Event_Modification[index]?.is_Venue_Modified);
      rawData.individual_Fe_Event_Modification[index].is_Date_Modified = ConvertBooleanStringToBoolean(rawData.individual_Fe_Event_Modification[index]?.is_Date_Modified);
      rawData.individual_Fe_Event_Modification[index].is_Participants_Modified = ConvertBooleanStringToBoolean(rawData.individual_Fe_Event_Modification[index]?.is_Participants_Modified);
    })

    if (!form.valid) {
      this.fe01Form.markAllAsTouched()
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    } else {
      this._feService.SaveFeCampDetails(this.userDetail.user_id, rawData).subscribe((response: any) => {
        if (response) {
          this._alert.ShowSuccess("Data Saved Successfully.");
          this.NavigateToOtherSection(2)
        }
        else this._alert.ShowWarning("Unable to save form.", 0, "Please try again.", true)
      })
    }
  }

  NavigateToOtherSection(section: number) { this._feService.NavigateToFeSection(this.proposalEncodedRouteData, section); }

  get comptetionDetailsFormArray() { return this.fe01Form.controls['individial_Fe_Camp_Details'] as FormArray }
  get eventModificationFromArray() { return this.fe01Form.controls['individual_Fe_Event_Modification'] as FormArray }
  get immediateHistoryFromArray() { return this.fe01Form.controls['individial_FE_History_Of_Previous_Event'] as FormArray }

  private comptetionDetailsInputFields(data?: IFEIndividial_Fe_Camp_Details) {
    return this._fb.group({
      id: [data?.id || 0],
      role_id: [this.userDetail.role_id],
      proposal_Id: [this.proposalRouteData.Proposal_Id],
      event_Group: [data?.Event_Group || "", Validators.compose([Validators.required, Validators.pattern(/^[ a-zA-Z0-9]{1,100}$/)])],
      event_Category: [data?.Event_Category || "", Validators.compose([Validators.required])],
      event_Name: [data?.Event_Name || "", Validators.compose([Validators.required, Validators.pattern(/^[ a-zA-Z0-9]{1,100}$/)])],
      tournament_Organizer: [data?.Tournament_Organizer || "", Validators.compose([Validators.required, Validators.pattern(/^[ a-zA-Z0-9]{1,100}$/)])],
      importance_Of_Event: [data?.Importance_Of_Event || "", Validators.compose([Validators.required])],
      is_Event_Sponsored: [data?.Is_Event_Sponsored || false, Validators.required],
      name_of_Sponsor: [{ value: data?.Name_of_Sponsor || '', disabled: true }],
      brochure: [data?.Brochure || '', Validators.compose([Validators.required])]
    });
  }

  private eventModificationInputFields(data?: IFEIndividual_Fe_Event_Modification) {
    return this._fb.group({
      id: [data?.id || 0],
      role_id: [this.userDetail.role_id],
      proposal_Id: [this.proposalRouteData.Proposal_Id],
      is_Venue_Modified: [data?.Is_Venue_Modified || false, Validators.required],
      EM_VenueDetails_Venue: [data?.Proposed_Location || ''],
      EM_VenueDetails_State: [data?.Proposed_Country_name || ''],
      EM_VenueDetails_Location: [data?.Proposed_State_name || ''],
      EM_VenueDetails_City: [data?.Proposed_City_name || ''],

      revised_Location: [{ value: data?.Revised_Location || '', disabled: true }],
      revised_Country_Id: [{ value: data?.Revised_Country_Id || '', disabled: true }],
      revised_State_Id: [{ value: data?.Revised_State_Id || '', disabled: true }],
      revised_City_Id: [{ value: data?.Revised_City_Id || '', disabled: true }],

      is_Date_Modified: [data?.Is_Date_Modified || false, Validators.required],
      EM_ProposedDate_From: [{ value: this._common.ConvertStringToCalendarDateFormat(data?.Proposed_From_Date) || '', disabled: true }],
      EM_ProposedDate_To: [{ value: this._common.ConvertStringToCalendarDateFormat(data?.Proposed_To_Date) || '', disabled: true }],
      revised_From_Date: [{ value: this._common.ConvertStringToCalendarDateFormat(data?.Revised_From_Date) || '', disabled: true }],
      revised_To_Date: [{ value: this._common.ConvertStringToCalendarDateFormat(data?.Revised_To_Date) || '', disabled: true }],

      EM_Proposed_PCountry: [{ value: data?.Proposed_Countries_Participants || '', disabled: true }],
      EM_Proposed_PPlayer: [{ value: data?.Proposed_Players_Participants || '', disabled: true }],

      is_Participants_Modified: [data?.Is_Participants_Modified || false, Validators.required],
      revised_Countries_Composition: [{ value: data?.Revised_Countries_Composition || '', disabled: true }],
      revised_Players_Composition: [{ value: data?.Revised_Players_Composition || '', disabled: true }],
    })
  }

  private immediateHistoryInputFields(data?: IFEHistory_Of_Previous_Event) {
    return this._fb.group({
      id: [data?.id || 0],
      role_id: [this.userDetail.role_id],
      proposal_Id: [this.proposalRouteData.Proposal_Id],
      held_At_Place_Country: [data?.Held_At_Place_Country || "", Validators.compose([Validators.required, Validators.pattern(/^[ a-zA-Z0-9]{1,100}$/)])],
      month_Year: [this._common.ConvertStringToCalendarDateFormat(data?.Month_Year) || "", Validators.compose([Validators.required])],
      male_Participants: [data?.Male_Participants || "", Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      female_Participants: [data?.Female_Participants || "", Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,3}$/)])],
      bronze_Medals_Won: [data?.Bronze_Medals_Won || "", Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,2}$/)])],
      silver_Medals_won: [data?.Silver_Medals_won || "", Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,2}$/)])],
      gold_Medals_won: [data?.Gold_Medals_won || "", Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,2}$/)])],
    })
  }

  IsSPONSORED(value: any, formArrayName: any, index: number) {
    if (!value || value == "false") {
      formArrayName.controls[index]?.get('name_of_Sponsor')?.setValue(this.allEventData?.Name_of_Sponsor);
      formArrayName.controls[index]?.get('name_of_Sponsor')?.disable();
      formArrayName.controls[index]?.get('name_of_Sponsor')?.clearValidators();
      formArrayName.controls[index]?.get('name_of_Sponsor')?.markAllAsTouched()
    }
    else {
      formArrayName.controls[index]?.get('name_of_Sponsor')?.setValidators([Validators.required, Validators.pattern(/^[ a-zA-Z0-9]{1,100}$/)]);
      formArrayName.controls[index]?.get('name_of_Sponsor')?.enable();
      formArrayName.controls[index]?.get('name_of_Sponsor')?.markAllAsTouched()
    }
  }

  IsVenueModify(value: any, formArrayName: any, index: number) {
    if (!value || value == "false") {
      formArrayName.controls[index]?.get('revised_Location')?.setValue(this.allEventData?.Revised_Location);
      formArrayName.controls[index]?.get('revised_Location')?.disable();
      formArrayName.controls[index]?.get('revised_Location')?.clearValidators();
      formArrayName.controls[index]?.get('revised_Location')?.markAllAsTouched()

      formArrayName.controls[index]?.get('revised_Country_Id')?.setValue(this.allEventData?.Revised_Country_Id);
      formArrayName.controls[index]?.get('revised_Country_Id')?.disable();
      formArrayName.controls[index]?.get('revised_Country_Id')?.clearValidators();
      formArrayName.controls[index]?.get('revised_Country_Id')?.markAllAsTouched()

      formArrayName.controls[index]?.get('revised_State_Id')?.setValue(this.allEventData?.Revised_State_Id);
      formArrayName.controls[index]?.get('revised_State_Id')?.disable();
      formArrayName.controls[index]?.get('revised_State_Id')?.clearValidators();
      formArrayName.controls[index]?.get('revised_State_Id')?.markAllAsTouched()

      formArrayName.controls[index]?.get('revised_City_Id')?.setValue(this.allEventData?.Revised_City_Id);
      formArrayName.controls[index]?.get('revised_City_Id')?.disable();
      formArrayName.controls[index]?.get('revised_City_Id')?.clearValidators();
      formArrayName.controls[index]?.get('revised_City_Id')?.markAllAsTouched()
    }
    else {
      formArrayName.controls[index]?.get('revised_Location')?.setValidators(Validators.required);
      formArrayName.controls[index]?.get('revised_Location')?.enable();
      formArrayName.controls[index]?.get('revised_Location')?.markAllAsTouched()

      formArrayName.controls[index]?.get('revised_Country_Id')?.setValidators(Validators.required);
      formArrayName.controls[index]?.get('revised_Country_Id')?.enable();
      formArrayName.controls[index]?.get('revised_Country_Id')?.markAllAsTouched()

      formArrayName.controls[index]?.get('revised_State_Id')?.setValidators(Validators.required);
      formArrayName.controls[index]?.get('revised_State_Id')?.enable();
      formArrayName.controls[index]?.get('revised_State_Id')?.markAllAsTouched()

      formArrayName.controls[index]?.get('revised_City_Id')?.setValidators(Validators.required);
      formArrayName.controls[index]?.get('revised_City_Id')?.enable();
      formArrayName.controls[index]?.get('revised_City_Id')?.markAllAsTouched()
    }
  }

  IsDateModify(value: any, formArrayName: any, index: number) {
    if (!value || value == "false") {
      formArrayName.controls[index]?.get('revised_From_Date')?.setValue(this._common.ConvertStringToCalendarDateFormat(this.allEventData?.Proposed_From_Date));
      formArrayName.controls[index]?.get('revised_To_Date')?.setValue(this._common.ConvertStringToCalendarDateFormat(this.allEventData?.Proposed_To_Date));
      formArrayName.controls[index]?.get('revised_From_Date')?.disable();
      formArrayName.controls[index]?.get('revised_To_Date')?.disable();
      formArrayName.controls[index]?.get('revised_From_Date')?.clearValidators();
      formArrayName.controls[index]?.get('revised_To_Date')?.clearValidators();
      formArrayName.controls[index]?.get('revised_From_Date')?.markAllAsTouched()
      formArrayName.controls[index]?.get('revised_To_Date')?.markAllAsTouched()
    }
    else {
      formArrayName.controls[index]?.get('revised_From_Date')?.setValidators(Validators.required);
      formArrayName.controls[index]?.get('revised_From_Date')?.enable();
      formArrayName.controls[index]?.get('revised_From_Date')?.markAllAsTouched()
      formArrayName.controls[index]?.get('revised_To_Date')?.setValidators(Validators.required);
      formArrayName.controls[index]?.get('revised_To_Date')?.enable();
      formArrayName.controls[index]?.get('revised_To_Date')?.markAllAsTouched()
    }
  }

  IsParticipantModify(value: any, formArrayName: any, index: number) {
    if (!value || value == "false") {
      formArrayName.controls[index]?.get('revised_Countries_Composition')?.setValue(this.allEventData?.Proposed_Countries_Participants);
      formArrayName.controls[index]?.get('revised_Players_Composition')?.setValue(this.allEventData?.Proposed_Players_Participants);
      formArrayName.controls[index]?.get('revised_Countries_Composition')?.disable();
      formArrayName.controls[index]?.get('revised_Players_Composition')?.disable();
      formArrayName.controls[index]?.get('revised_Countries_Composition')?.clearValidators();
      formArrayName.controls[index]?.get('revised_Players_Composition')?.clearValidators();
      formArrayName.controls[index]?.get('revised_Countries_Composition')?.markAllAsTouched()
      formArrayName.controls[index]?.get('revised_Players_Composition')?.markAllAsTouched()
    }
    else {
      formArrayName.controls[index]?.get('revised_Countries_Composition')?.setValidators(Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,03}$/)]));
      formArrayName.controls[index]?.get('revised_Countries_Composition')?.enable();
      formArrayName.controls[index]?.get('revised_Countries_Composition')?.markAllAsTouched()
      formArrayName.controls[index]?.get('revised_Players_Composition')?.setValidators(Validators.compose([Validators.required, Validators.pattern(/^[0-9]{1,03}$/)]));
      formArrayName.controls[index]?.get('revised_Players_Composition')?.enable();
      formArrayName.controls[index]?.get('revised_Players_Composition')?.markAllAsTouched()
    }
  }

  //---------------------------------- To Validate From_Date and To_Date ----------------------------------//
  SelectedDate(formArrayControls: FormArray, index: number, FromDateControl: string, ToDateControl: string) {
    FinYearDateValidation(formArrayControls, index, FromDateControl, ToDateControl)
  }


  // ---------------------------------To Upload Brochure ------------------------------------------------//
  swalFileUploadSuccess() {
    this._alert.swalPopSuccessTimer("File Uploaded")
  }

  swalFileUploadError(errMsg: any) {
    this._alert.swalPopErrorTimer(errMsg)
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


  uploadBrochureFile(files: any, index: number) {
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
          this._feService.uploadFile(formData).subscribe({
            next: (res) => {
              console.log(res);
              this.brochureFileUploadRes = res;
              if (this.brochureFileUploadRes.isUploaded == true) {
                this.swalFileUploadSuccess()
                this.comptetionDetailsFormArray.controls[index].get('brochure')?.setValue(this.brochureFileUploadRes.filedataList[0].filePath)
                this.brochureFileUploadUrl = this.brochureFileUploadRes.filedataList[0].filePath
                // this.prefixViewPath='http://192.168.23.254:72/assets/data/ACTC/any/';
                console.log(this.prefixViewPath);

                this.viewPathNew = this.prefixViewPath + this.brochureFileUploadUrl;
                this._ref.detectChanges();
                console.log(this.brochureFileUploadUrl);
              } else {
                var errMsg
                if (this.brochureFileUploadRes.errorMsg) {
                  errMsg = this.brochureFileUploadRes.errorMsg
                } else {
                  errMsg = 'Failed Please Try Again!'
                }
                this.swalFileUploadError(errMsg)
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

  get DatesOfCompetetionDFMin() { return `${this.proposalRouteData.year}-04-01` };
  get DatesOfCompetetionDFMax() { return `${+this.proposalRouteData.year! + 1}-03-31` };
  get DatesOfCompetetionDTMin() { return `${this.proposalRouteData.year}-04-01` };
  get DatesOfCompetetionDTMax() { return `${+this.proposalRouteData.year! + 1}-03-31` };

  ngOnDestroy(): void {
    this.unsubscribe.next(1);
    this.unsubscribe.complete();
  }
}