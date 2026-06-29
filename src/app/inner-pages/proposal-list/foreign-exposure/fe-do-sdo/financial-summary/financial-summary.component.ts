import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeDoSdoService } from 'src/app/_common/services/individuals/fe-do-sdo.service';
import { forkJoin, map, takeUntil } from 'rxjs';
import { FinancialSummaryFormControls } from './financial-summart.formcontrols';
import { FeService } from 'src/app/_common/services/individuals/fe.service';
import { ProposalFinalSubmitComponent } from 'src/app/_common/modal-windows/proposal-final-submit/proposal-final-submit.component';

@Component({
  selector: 'app-financial-summary',
  templateUrl: './financial-summary.component.html',
  styleUrls: ['./financial-summary.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [FeDoSdoService, FeService]
})
export class FinancialSummaryComponent extends FinancialSummaryFormControls {

  constructor() { super() }

  ngOnInit() {
    this._dataService.porposalRouteData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalRouteData = response);
    this._dataService.proposalEncodedData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalEncodedRouteData = response);
    this._dataService.userId$.pipe(takeUntil(this.unsubscribe)).subscribe(res => this.userId = res);
    this._dataService.roleId$.pipe(takeUntil(this.unsubscribe)).subscribe(res => this.roleId = res);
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
    this.playerCoachSSExpenseFormArray.clear();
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
    this.playerCoachSSExpenseFormArray.clear();
    let batchID = this.finSummaryForm?.controls['batchId'].value;
    this._feDoSdo.GetFinancialSummary(this.roleId, this.proposalRouteData.Proposal_Id, batchID, sponsorshipId, radioBtnVal, 'fs').pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (response) => {
        this.isEditable = response.getageProposalRolewiseComments[0].isEditable;
        if (radioBtnVal == '1') {
          this.PlayerExpanseData = response.financialSummaries;
          if (this.PlayerExpanseData.length != 0 || this.PlayerExpanseData != null) this.PlayerExpanseData.forEach(data => this.playerCoachSSExpenseFormArray.push(this.expanseDataFormData(data)));
        }
        if (radioBtnVal == '2') {
          this.CoachSSExpanseData = response.financialSummaries;
          if (this.CoachSSExpanseData.length != 0 || this.CoachSSExpanseData != null) this.CoachSSExpanseData.forEach(data => this.playerCoachSSExpenseFormArray.push(this.expanseDataFormData(data)));
        }
        if (response.getageProposalRolewiseComments.length != 0) response.getageProposalRolewiseComments.forEach(element => {
          if (element.role_id == 106) this.patchValueOnGet('DO_comment', 'DO_id', element.comments, element.id)
          if (element.role_id == 47) this.patchValueOnGet('SDO_comment', 'SDO_id', element.comments, element.id)
          if (element.role_id == 14) this.patchValueOnGet('CEO_comment', 'CEO_id', element.comments, element.id)
          if (element.role_id == 108) this.patchValueOnGet('DG_comment', 'DG_id', element.comments, element.id)
          if (element.role_id == 123) this.patchValueOnGet('Secretary_comment', 'Secretary_id', element.comments, element.id)
        });
        if (!this.isEditable) {
          let formControlArr: Array<string> = ['DO_comment', 'SDO_comment', 'CEO_comment', 'DG_comment', 'Secretary_comment']
          formControlArr.forEach(data => this.finSummaryForm.controls[data].disable({ onlySelf: true }))
        };
        this._changeRef.detectChanges();
      }
    })
  }

  patchValueOnGet(commentCtrlName: string, idCtrlName: string, commentVal: any, idVal: any) {
    this.finSummaryForm.controls[commentCtrlName].patchValue(commentVal);
    this.finSummaryForm.controls[idCtrlName].patchValue(idVal);
  }

  SetAmount(totalUnit: number, totalDays: number, currencyConRate: number, rate: number | string, index: number, formControlName: string) {
    let totalAmount = (+totalUnit * +totalDays * +currencyConRate * +rate).toFixed(2);
    this.playerCoachSSExpenseFormArray.controls[index].get(formControlName)?.patchValue(totalAmount)
  }

  saveFinSummary() {
    let OptType = this.finSummaryForm.controls["PlayerCoachSS"].value;
    let dataToSend = this._feDoSdo.GetFinSummarySaveObj(this.finSummaryForm.value.playerCoachSSExpanse, this.roleId)
    let commentData = this._feDoSdo.GetCommentSaveObj(this.finSummaryForm, this.roleId)

    if (!this.finSummaryForm.valid) {
      this.finSummaryForm.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    }
    else {
      let saveFinSummary$ = this._feDoSdo.saveFinancialSummary(this.userId, this.roleId, OptType, dataToSend);
      let saveComments$ = this._feDoSdo.saveComments(this.proposalRouteData.Proposal_Id, this.roleId, this.sectionName, this.userId, commentData[1], commentData[0]);

      forkJoin([saveFinSummary$, saveComments$]).pipe(takeUntil(this.unsubscribe)).subscribe({
        next: (response) => {
          console.log(response);
          if (response[0] && response[1]) {
            this._alert.ShowSuccess("Data Saved Successfully.");
            this._router.navigate(['/proposal-list']);
          }
          else this._alert.ShowWarning("Unable to save form.", 0, "Please try again.", true);
        }, error: (err) => console.log(err)
      })
    }
  }

  FinalSaveFinSummary() {
    const modalRef = this._modalService.open(ProposalFinalSubmitComponent, { size: 'lg', centered: true });
    modalRef.componentInstance.proposalRouteData = this.proposalRouteData;
    modalRef.componentInstance.roleId = this.roleId;
    modalRef.componentInstance.userId = this.userId;
  }
}
