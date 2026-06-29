import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import {FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, Subject, map, takeUntil } from 'rxjs';
import { IProposalRouteData } from 'src/app/_common/interface/common.interface';
import { FeDoSdoService } from 'src/app/_common/services/individuals/fe-do-sdo.service';
import { FeService } from 'src/app/_common/services/individuals/fe.service';

@Component({
  selector: 'app-view-budget',
  templateUrl: './view-budget.component.html',
  styleUrls: ['./view-budget.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [FeDoSdoService, FeService]
})
export class ViewBudgetComponent {

  constructor(
    private _fb : FormBuilder,
    private _feService : FeService,
    private _feDoSdo : FeDoSdoService,
    private _changeRef : ChangeDetectorRef,
    ){}

    unsubscribe: Subject<any> = new Subject();
    proposalRouteData!: Partial<IProposalRouteData>;
    roleId!: number;
    finSummaryForm!: FormGroup;
    PlayerSponsorshipType!: Array<any>;
    CoachSSSponsorshipType!: Array<any>;
    PlayerBatchArr!: Array<any>;
    coachSSBatchArr!: Array<any>;
    FinSummaryData$: Observable<any> = new Observable();
    expenseBudgetData:any


  ngOnInit() {
    this.getFinalSummaryData();
    this.finSummaryForm = this.finSummaryFormGroup();
  }

  getFinalSummaryData() {
    this.FinSummaryData$ = this._feService.GetBatchNo(this.proposalRouteData.Proposal_Id!).pipe(map(GetBatchNo => {
      this.PlayerBatchArr = GetBatchNo.filter((ele: any) => ele.batchType == 'Player');
      this.coachSSBatchArr = GetBatchNo.filter((ele: any) => ele.batchType == 'Coach');
      let radioBtnVal = this.finSummaryForm.controls['PlayerCoachSS']?.value;
      this.radioBtnSwitch(radioBtnVal);
      return [GetBatchNo];
    }))
  }

  radioBtnSwitch(radioBtnVal: any) {
    let batchId = '1'
    this.GetSponserType(batchId, 'auto', radioBtnVal);
  }
    GetSponserType(batch_Id: number | string, changeMode: string, type: string) {
    this._feService.GetSponserType(this.proposalRouteData.Proposal_Id!, batch_Id).pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (response: any) => {
        if (type == '1') {
          this.finSummaryForm?.controls['batchId'].patchValue(batch_Id);
          this.PlayerSponsorshipType = response.filter((data: any) => data.sponserType == 'Player');
          this.finSummaryForm?.controls['sponsorshipId']?.patchValue(this.PlayerSponsorshipType[0]?.sponsorship_Id)
          if (changeMode === 'manual') this.finSummaryForm?.controls['sponsorshipId'].patchValue('')
          if (changeMode === 'auto') this.getExpenses(this.finSummaryForm?.controls['sponsorshipId']?.value, type)
        }
        if (type == '2') {
          this.finSummaryForm?.controls['batchId'].patchValue(batch_Id);
          this.CoachSSSponsorshipType = response.filter((data: any) => data.sponserType == 'Coach');
          this.finSummaryForm?.controls['sponsorshipId'].patchValue(this.CoachSSSponsorshipType[0].sponsorship_Id)
          if (changeMode === 'manual') this.finSummaryForm?.controls['sponsorshipId'].patchValue('')
          if (changeMode === 'auto') this.getExpenses(this.finSummaryForm?.controls['sponsorshipId']?.value, type)
        }
        this._changeRef.detectChanges();
      }, error: (err: any) => { console.log(err) }
    })
  }

  getExpenses(sponsorshipId: any, radioBtnVal: string) {
    let batchID = this.finSummaryForm?.controls['batchId'].value;
    this._feDoSdo.GetFinancialSummary(this.roleId, this.proposalRouteData.Proposal_Id, batchID, sponsorshipId, radioBtnVal, 'fs').pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (response) => {
        this.expenseBudgetData = response.financialSummaries
        this._changeRef.detectChanges();
      }
    })
  }

  get mandatoryMsz() { return 'This field is mandatory' };
  get fourDigitsValidation() { return 'Numerical Upto 4 Digits Only' };

  finSummaryFormGroup() {
      return this._fb.group({
          PlayerCoachSS: ['1'],
          batchId: ['1'],
          sponsorshipId: ['', Validators.required],
      })
  }
}
