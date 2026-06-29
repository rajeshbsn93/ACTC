import { ChangeDetectorRef, inject } from "@angular/core"
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms"
import { Router } from "@angular/router";
import { Observable, Subject, takeUntil } from "rxjs";
import { IProposalRouteData } from "src/app/_common/interface/common.interface";
import { Fe03Form, ICoachInfo, categoryDDArr, feCoachSsexpense, fePlayerExpense, feRemunerationCoachStaff, feTravelDetail } from "src/app/_common/interface/individuals/fe.interface"
import { CommonFormsService, Individual_Agency_MasterDD } from "src/app/_common/services/actc-forms-service/common-forms.service";
import { AlertService } from "src/app/_common/services/alert.service";
import { ProposalListState } from "src/app/inner-pages/proposal-list/proposal-list.state";
import { FeService } from "src/app/_common/services/individuals/fe.service";
import { NccService } from "src/app/_common/services/individuals/ncc.service";
import { FinYearDateValidation } from 'src/app/_common/utilities/nsf.util';

export class fe03FormCOntrols {
  protected _fb = inject(FormBuilder);
  protected _common = inject(CommonFormsService);
  protected _feService = inject(FeService);
  protected _dataSevice = inject(ProposalListState);
  protected _changeRef = inject(ChangeDetectorRef);
  protected _nccService = inject(NccService);
  protected _alert = inject(AlertService);
  protected _router = inject(Router)
  fe03Form!: FormGroup;
  playersForm!: FormGroup;
  coachSSForm!: FormGroup;
  unsubscribe: Subject<any> = new Subject();
  masterStakeHolder: Array<categoryDDArr> = [];
  stakeHolderDD: Array<any> = [];
  fe03MasterData$: Observable<any> = new Observable();
  currencyMaster!: Array<any>;
  PlayerBatchArr!: Array<any>
  coachBatchArr!: Array<any>;
  sponsorshipTypePlayer!: Array<any>;
  sponsorshipTypeCochSS!: Array<any>;
  GetfePlayerExpense$: Observable<any> = new Observable();
  GetfeCoachSSExpense$: Observable<any> = new Observable();
  categoryDDArr: Array<string> = ["Coach", "Support Staff"];
  agencyDDArr!: Array<Individual_Agency_MasterDD>;
  playerBatchId!: number | string;
  playerSponsorId!: number | string;
  coachSSBatchId!: number | string;
  coachSponsorId!: number | string;

  // obj:Partial<mockObj> = {}
  PlayerDisabledAccToSponsorshipId: boolean = true;
  CoachDisabledAccToSponsorshipId: boolean = true;
  userId!: number;
  roleId!: number;
  proposalRouteData!: Partial<IProposalRouteData>
  proposalEncodedRouteData!: any;
  isEditable: boolean = true;

  AddFormGroups() {
    return this._fb.group(<Fe03Form>{
      playersDefaultHeadExpen: this._fb.array([]),
      playersOtherHeadExpen: this._fb.array([]),
      coachDefaultHeadExpen: this._fb.array([]),
      coachOtherHeadExpen: this._fb.array([]),
      remunerationCoachSS: this._fb.array([]),
      travelDetails: this._fb.array([]),
    })
  }

  protected CheckCategoryNPopulateStakeHolderArr(category: string, index: number) {
    if (category === 'Coach') this.stakeHolderDD[index] = this.masterStakeHolder.filter(element => { return (element.type === "Coach") ? element : '' })
    if (category === 'Support Staff') this.stakeHolderDD[index] = this.masterStakeHolder.filter(element => { return (element.type === "Support Staff") ? element : '' })
  }

  GetDesignationDD(category: any, index: number) {
    this.RemunerationCoachSSFormArray?.controls[index]?.get('ki_Id')?.setValue('');
    this.CheckCategoryNPopulateStakeHolderArr(category, index)
  }

  InputKITDCoachSupp(kitdId: any, formArrayname: FormArray, index: number, category: any, inputType: string) {
    if (kitdId != undefined) {
      
      if (category == '' && inputType == 'change') {
        
        this._alert.ShowWarning('Invalid data input', 0, "Please select coach category first.", true, "OK");
        formArrayname?.controls[index]?.patchValue({
          'ki_Id': '',
          'name': '',
          'coach_Detail_Id': ''
        })
      }
      else if (inputType == 'autoFilled') {
        
        return
      }
      else {
        this._common.GetCoachSupportStaffInfo(this.userId, kitdId, category).pipe(takeUntil(this.unsubscribe)).subscribe({
          next: (response: any) => {
            
            let coachDetails: ICoachInfo = response[0];
            if (response.length == 0) {
              this._alert.ShowWarning("No user Found", 0, "Please Enter A Valid NSRS ID", true, "OK");
              formArrayname?.controls[index]?.patchValue({
                'ki_Id': '',
                'name': '',
                'coach_Detail_Id': ''
              })
            }
            else {
              formArrayname?.controls[index]?.patchValue({
                'name': coachDetails.name,
                'coach_Detail_Id': coachDetails.official_detail_id
              })
            }
            this._changeRef.detectChanges();
          }, error: (err) =>{}
        })
      }
    }
  }

  protected get DefaultPlayerExpndFormArray() { return <FormArray>this.fe03Form.controls['playersDefaultHeadExpen']; }
  protected get OtherPlayerExpndFormArray() { return <FormArray>this.fe03Form.controls['playersOtherHeadExpen']; }
  protected get DefaultCoachExpndFormArray() { return <FormArray>this.fe03Form.controls['coachDefaultHeadExpen']; }
  protected get OtherCoachExpndFormArray() { return <FormArray>this.fe03Form.controls['coachOtherHeadExpen']; }
  protected get RemunerationCoachSSFormArray() { return <FormArray>this.fe03Form.controls['remunerationCoachSS'] }
  protected get TravelDetailFormArray() { return <FormArray>this.fe03Form.controls['travelDetails'] }

  SelectedDate(formArrayControls: FormArray, index: number, FromDateControl: string, ToDateControl: string) { FinYearDateValidation(formArrayControls, index, FromDateControl, ToDateControl) }
  NavigateToOtherSection(section: number) { this._feService.NavigateToFeSection(this.proposalEncodedRouteData, section); }

  get DatesOfCompetetionDFMin() { return `${this.proposalRouteData.year}-04-01` }
  get DatesOfCompetetionDFMax() { return `${+this.proposalRouteData.year! + 1}-03-31` }
  get DatesOfCompetetionDTMin() { return `${this.proposalRouteData.year}-04-01` }
  get DatesOfCompetetionDTMax() { return `${+this.proposalRouteData.year! + 1}-03-31` }

  PlayerExpenditureHeadsFormControls(data?: Partial<fePlayerExpense>) {
    return this._fb.group({
      id: [data?.id || 0],
      proposal_Id: [data?.proposal_Id || this.proposalRouteData.Proposal_Id],
      expenditure_head_id: [data?.expenditure_id || 0],
      expenditure_head_name: [data?.expenditure_name || '', Validators.required],
      batch_id: [this.playerBatchId],
      total_players: [data?.total_Player],
      no_days: [data?.total_Days],
      rate: [data?.rate, Validators.compose([Validators.required, Validators.pattern(/^[\d]{0,4}$/)])],
      expenditure_amt: [data?.expenditure_Amount],
      remarks: [data?.remarks || ''],
      priceMaxRange: [data?.priceMaxRange],
      sponsered_players: [{ value: data?.sponseredPlayer, disabled: this.PlayerDisabledAccToSponsorshipId }, Validators.compose([Validators.required, Validators.pattern(/^[\d]{0,2}$/)])],
      non_Sponsered_Player: [{ value: data?.nonSponseredPlayer, disabled: this.PlayerDisabledAccToSponsorshipId }, Validators.compose([Validators.required, Validators.pattern(/^[\d]{0,2}$/)])],
      role_id: [data?.role_Id || this.roleId],
      currencyId: [data?.currencyId || '', Validators.required],
      currency_convRate: [data?.currency_convRate, Validators.compose([Validators.required, Validators.pattern(/^\d{0,3}(\.\d{1,2})?$/)])],
      modified_date: ["2023-04-23T00:00:00"],
      sponsorship: [this.playerSponsorId]
    })
  }

  CoachExpenditureHeadsFormControls(data?: Partial<feCoachSsexpense>) {
    return this._fb.group({
      id: [data?.id || 0],
      proposal_Id: [data?.proposal_Id || this.proposalRouteData.Proposal_Id],
      expenditure_head_id: [data?.expenditure_id || 0],
      expenditure_head_name: [data?.expenditure_name || '', Validators.required],
      batch_id: [this.coachSSBatchId || ''],
      no_days: [data?.total_Days],
      rate: [data?.rate, Validators.compose([Validators.required, Validators.pattern(/^[\d]{0,4}$/)])],
      expenditure_amt: [data?.expenditure_Amount],
      remarks: [data?.remarks || ''],
      priceMaxRange: [data?.priceMaxRange || '0'],
      sponsered_Coach: [{ value: data?.sponseredCoach, disabled: this.CoachDisabledAccToSponsorshipId }, Validators.compose([Validators.required, Validators.pattern(/^[\d]{0,2}$/)])],
      non_Sponsered_Coach: [{ value: data?.nonSponseredCoach, disabled: this.CoachDisabledAccToSponsorshipId }, Validators.compose([Validators.required, Validators.pattern(/^[\d]{0,2}$/)])],
      currencyId: [data?.currencyId || '', Validators.required],
      currency_convRate: [data?.currency_convRate, Validators.compose([Validators.required, Validators.pattern(/^\d{0,3}(\.\d{1,2})?$/)])],
      sponserId: [this.coachSponsorId],
      total_Coach: [data?.total_Coach],
    })
  }

  RemunerationCoachSSFormControls(data?: Partial<feRemunerationCoachStaff>, index?: any) {
    this.GetDesignationDD(data?.category, index);
    this.InputKITDCoachSupp(data?.ki_Id, this.RemunerationCoachSSFormArray, index, data?.category, 'autoFilled');
    return this._fb.group({
      remuneration_Id: [data?.id || 0],
      proposal_Id: [data?.proposal_Id || this.proposalRouteData.Proposal_Id],
      category: [data?.category || ''],
      designation: [data?.designation || ''],
      employment_Type: [data?.employment_Type || '0'],
      coach_Detail_Id: [data?.coach_Detail_Id || 0],
      ki_Id: [data?.ki_Id || ''],
      name: [data?.name || ''],
      no_Days: [data?.no_Days || '', Validators.pattern(/^[\d]{0,2}$/)],
      rate: [data?.rate || '', Validators.pattern(/^[\d]{0,4}$/)],
      total_Amount: [data?.total_Amount || ''],
      remark: [data?.remark || '']
    })
  }

  TravelDetailFormControls(data?: Partial<feTravelDetail>) {
    return this._fb.group({
      id: [data?.id],
      proposal_Id: [data?.proposal_Id || this.proposalRouteData.Proposal_Id],
      player_Detail_id: [data?.player_Detail_id],
      player_Name: [data?.player_Name],
      agency_Id: [data?.agency_Id || '', Validators.required],
      sector: [data?.sector || '', Validators.required],
      player_role_id: [data?.player_role_id],
      from_Date: [this._common.ConvertStringToCalendarDateFormat(data?.from_Date) || '', Validators.required],
      to_Date: [this._common.ConvertStringToCalendarDateFormat(data?.to_Date) || '', Validators.required]
    })
  }

  PlayersFormInput() {
    return this._fb.group({
      batchIdPlayer: ['', Validators.required],
      sponsorshipIdPlayer: ['', Validators.required]
    })
  }
  coachFormInput() {
    return this._fb.group({
      batchIdCoach: ['', Validators.required],
      sponsorshipIdCoach: ['', Validators.required]
    })
  }
}


type mockObj = {
  prop1:string|number| unknown,
  prop2:string|number| unknown,
  prop3:string|number| unknown,
  prop4:string|number| unknown,
  prop5:string|number| unknown,
}