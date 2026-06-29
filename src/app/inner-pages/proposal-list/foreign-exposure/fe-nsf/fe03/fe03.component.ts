import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { fe03FormCOntrols } from './fe03.formcontrols';
import { forkJoin, map, takeUntil } from 'rxjs';
import { feCoachSsexpense, fePlayerExpense, feRemunerationCoachStaff } from 'src/app/_common/interface/individuals/fe.interface';
import { NccService } from 'src/app/_common/services/individuals/ncc.service';
import { FormArray } from '@angular/forms';
import { FeService } from 'src/app/_common/services/individuals/fe.service';

@Component({
  selector: 'app-fe03',
  templateUrl: './fe03.component.html',
  styleUrls: ['./fe03.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [NccService, FeService]
})
export class Fe03Component extends fe03FormCOntrols implements OnInit {
  constructor() { super() }

  ngOnInit(): void {
    this._dataSevice.porposalRouteData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalRouteData = response);
    this._dataSevice.proposalEncodedData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalEncodedRouteData = response);
    this._dataSevice.userId$.pipe(takeUntil(this.unsubscribe)).subscribe(res => this.userId = res);
    this._dataSevice.roleId$.pipe(takeUntil(this.unsubscribe)).subscribe(res => this.roleId = res);
    this.fe03Form = this.AddFormGroups();
    this.playersForm = this.PlayersFormInput();
    this.coachSSForm = this.coachFormInput();
    this.Getfe03Data();
  }

  Getfe03Data() {
    const currencyMaster$ = this._common.GetCurrencyList();
    const GetBatchNo$ = this._feService.GetBatchNo(this.proposalRouteData.Proposal_Id!);
    const fundDetails$ = this._feService.GetExpenseDetail(this.proposalRouteData.Proposal_Id!, this.roleId, 1, 0);
    const getStakeHolder$ = this._common.GetStakeholderDesignationDD(this.categoryDDArr.join(','));
    const agencyMaster$ = this._common.getAgencyMaster$;
    this.fe03MasterData$ = forkJoin([currencyMaster$, GetBatchNo$, fundDetails$, getStakeHolder$, agencyMaster$]).pipe(
      map(([currencyMaster, GetBatchNo, fundDetails, getStakeHolder, agencyMaster]) => {

        if (GetBatchNo.length == 0) {
          this.NavigateToOtherSection(2);
          this._alert.ShowWarning('Final submit!', 0, 'Section-02 was not final submitted. Please final submit section-02.', true, 'OK')
        }
        this.currencyMaster = currencyMaster;
        this.PlayerBatchArr = GetBatchNo.filter((ele: any) => ele.batchType == 'Player');
        this.coachBatchArr = GetBatchNo.filter((ele: any) => ele.batchType == 'Coach');
        this.masterStakeHolder = [...getStakeHolder];
        this.agencyDDArr = agencyMaster;
        // this.obj = {}
        // fundDetails.playerExpenses.find( ele => {
        //   this.obj = {
        //     prop1: ele.isEditable,
        //   }
        // })
        this.isEditable = fundDetails.playerExpenses[0]?.isEditable
        this.playerBatchId = fundDetails.playerExpenses[0].batch_Id;
        this.playerSponsorId = fundDetails.playerExpenses[0].sponsorshipId;
        this.coachSSBatchId = fundDetails.coachSSExpenses[0].batch_Id;
        this.coachSponsorId = fundDetails.coachSSExpenses[0].sponsorshipId;
        this.GetSponserType(this.playerBatchId, 'player', 'auto');
        this.GetSponserType(this.coachSSBatchId, 'coachSS', 'auto');
        this.playersForm.controls['batchIdPlayer'].patchValue(this.playerBatchId);
        this.playersForm.controls['sponsorshipIdPlayer'].patchValue(this.playerSponsorId);
        this.coachSSForm.controls['batchIdCoach'].patchValue(this.coachSSBatchId);
        this.coachSSForm.controls['sponsorshipIdCoach'].patchValue(this.coachSponsorId);
        this.GetFePlayerExpense(this.playerBatchId, this.playerSponsorId);
        this.GetCoachSSExpense(this.coachSSBatchId, this.coachSponsorId)
        if (fundDetails?.remuneration_CoachStaff?.length == 0 || fundDetails?.remuneration_CoachStaff == null) this.addNewInputField('remunerationCoachSS');
        else fundDetails?.remuneration_CoachStaff.forEach((data: feRemunerationCoachStaff, index: any) => this.RemunerationCoachSSFormArray.push(this.RemunerationCoachSSFormControls(data, index)));
        if (fundDetails?.playerExpenses?.length == 0 || fundDetails.playerExpenses == null) this.addNewInputField('playersOtherHeadExpen');
        else fundDetails?.playerExpenses.forEach((data: fePlayerExpense) => this.DefaultPlayerExpndFormArray.push(this.PlayerExpenditureHeadsFormControls(data)));
        if (fundDetails?.coachSSExpenses?.length == 0 || fundDetails.playerExpenses == null) this.addNewInputField('coachOtherHeadExpen');
        else fundDetails?.coachSSExpenses.forEach((data: feCoachSsexpense) => this.DefaultCoachExpndFormArray.push(this.CoachExpenditureHeadsFormControls(data)));
        fundDetails?.travel_Details.forEach(data => this.TravelDetailFormArray.push(this.TravelDetailFormControls(data)));
        return true;
      })
    )
  }

  GetSponserType(batch_Id: number | string, type: string, changeMode: string) {
    this._feService.GetSponserType(this.proposalRouteData.Proposal_Id!, batch_Id).pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (response: any) => {
        if (type == 'player') {
          if (changeMode == 'manual') this.playersForm?.controls['sponsorshipIdPlayer'].patchValue('')
          this.playerBatchId = batch_Id;
          this.sponsorshipTypePlayer = response.filter((data: any) => data.sponserType == 'Player');
        }
        if (type == 'coachSS') {
          if (changeMode == 'manual') this.coachSSForm?.controls['sponsorshipIdCoach'].patchValue('')
          this.coachSSBatchId = batch_Id;
          this.sponsorshipTypeCochSS = response.filter((data: any) => data.sponserType == 'Coach');
        }
        this._changeRef.detectChanges();
      }, error: (err: any) => { }
    })
  }

  GetFePlayerExpense(batch_Id: string | number, SponserType: any) {
    this.playerBatchId = +batch_Id;
    this.playerSponsorId = +SponserType;
    if (this.playerSponsorId == 2) this.PlayerDisabledAccToSponsorshipId = false;
    else this.PlayerDisabledAccToSponsorshipId = true;

    this._feService.GetfePlayerExpense(this.proposalRouteData.Proposal_Id!, batch_Id, SponserType, this.roleId).pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (response) => {

        this.DefaultPlayerExpndFormArray.clear();
        this.OtherPlayerExpndFormArray.clear();
        if (response?.length == 0 || response == null) this.addNewInputField('playersOtherHeadExpen');
        else response?.forEach((data: fePlayerExpense) => this.DefaultPlayerExpndFormArray.push(this.PlayerExpenditureHeadsFormControls(data)));
        if (!this.isEditable) this.fe03Form.disable({ onlySelf: true })
        this._changeRef.detectChanges();
      }, error: (err) => { }
    })
  }

  GetCoachSSExpense(batch_Id: string | number, SponserType: any) {
    this.coachSSBatchId = +batch_Id;
    this.coachSponsorId = +SponserType;
    if (this.coachSponsorId == 2) this.CoachDisabledAccToSponsorshipId = false;
    else this.CoachDisabledAccToSponsorshipId = true;

    this._feService.GetCoachSSExpense(this.proposalRouteData.Proposal_Id!, batch_Id, SponserType, this.roleId).pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (response) => {

        this.DefaultCoachExpndFormArray.clear();
        this.OtherCoachExpndFormArray.clear();
        if (response.length == 0 || response == null) this.addNewInputField('coachOtherHeadExpen');
        else response.forEach((data: feCoachSsexpense) => this.DefaultCoachExpndFormArray.push(this.CoachExpenditureHeadsFormControls(data)));
        if (!this.isEditable) this.fe03Form.disable({ onlySelf: true })
        this._changeRef.detectChanges();
      }, error: (err) => { }
    })
  }

  saveForm(isFinalSave: number) {
    let formData = this.fe03Form.getRawValue();
    let formDataToSend = {
      individual_FE_Player_Expenditure_Detail: [...formData.playersDefaultHeadExpen, ...formData.playersOtherHeadExpen],
      individual_FE_Coach_Expenditure_Detail: [...formData.coachDefaultHeadExpen, ...formData.coachOtherHeadExpen],
      individual_FE_Remuneration_Coach_Staff: [...formData.remunerationCoachSS],
      individual_FE_Travel_Detail: [...formData.travelDetails]
    }
    formDataToSend.individual_FE_Remuneration_Coach_Staff.map((data: any) => delete data['ki_Id']);
    formDataToSend.individual_FE_Travel_Detail.map((data: any) => delete data['player_Name']);
    formDataToSend.individual_FE_Player_Expenditure_Detail.map((data: any) => {
      data.sponsered_players = Number(data.sponsered_players);
      data.non_Sponsered_Player = Number(data.non_Sponsered_Player);
      data.currencyId = Number(data.currencyId);
      data.currency_convRate = Number(data.currency_convRate);
      data.rate = Number(data.rate);
    });
    formDataToSend.individual_FE_Coach_Expenditure_Detail.map((data: any) => {
      data.sponsered_Coach = Number(data.sponsered_Coach);
      data.non_Sponsered_Coach = Number(data.non_Sponsered_Coach);
      data.currencyId = Number(data.currencyId);
      data.currency_convRate = Number(data.currency_convRate);
      data.rate = Number(data.rate);
    });
    if (!this.fe03Form.valid || !this.playersForm.valid || !this.coachSSForm.valid) {

      this.fe03Form.markAllAsTouched();
      this.playersForm.markAllAsTouched();
      this.coachSSForm.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    }
    else {
      this._feService.SaveExpenditureData(this.userId, this.roleId, this.proposalRouteData.Proposal_Id!, 0, isFinalSave, formDataToSend).subscribe({
        next: (response: any) => {

          if (response) {
            this._alert.ShowSuccess("Data Saved Successfully.");
            this._router.navigate(['/proposal-list']);
          }
          else this._alert.ShowWarning("Unable to save form.", 0, "Please try again.", true);
        }, error: (err) => { }
      })
    }
  }

  totalPlayersCoachSSValidation(sponsered: number | string, non_Sponsered: number | string, index: number, formArray: FormArray, type: string) {
    if (type == 'players') {
      let totalPlayers = Number(formArray.controls[index]?.get('total_players')?.value);
      let playersSum = Number(sponsered) + Number(non_Sponsered);
      if (playersSum > totalPlayers) {
        this._alert.ShowWarning('invalid Input', 0, 'Sum of Sponsored Unit and Effective Unit Costs To Govt  Should not be Greater Than Total No. of Player', true, 'OK');
        formArray.controls[index]?.get('sponsered_players')?.setValue('')
        formArray.controls[index]?.get('non_Sponsered_Player')?.setValue('')
      }
    }
    if (type == 'coachSS') {
      let totalCoachSS = Number(formArray.controls[index]?.get('total_Coach')?.value);
      let coachSSSum = Number(sponsered) + Number(non_Sponsered);
      if (coachSSSum > totalCoachSS) {
        this._alert.ShowWarning('invalid Input', 0, 'Sum of Sponsored Unit and Effective Unit Costs To Govt  Should not be Greater Than Total No. of Player', true, 'OK');
        formArray.controls[index]?.get('sponsered_Coach')?.setValue('')
        formArray.controls[index]?.get('non_Sponsered_Coach')?.setValue('')
      }
    }
  }

  setAmountPlayersCoachSS(index: number, rate: string | number, currency_convRate: string | number, formArray: FormArray, type?: string) {
    if (type === 'players') {
      let totalPlayer = formArray.controls[index]?.get('total_players')?.value;
      let totalDays = formArray.controls[index]?.get('no_days')?.value;
      const totalExpen = (totalPlayer * totalDays * Number(rate) * Number(currency_convRate)).toFixed(2)
      formArray?.controls[index]?.get('expenditure_amt')?.patchValue(totalExpen);
    }
    if (type === 'coachSS') {
      let totalCoach = formArray.controls[index]?.get('total_Coach')?.value
      let totalDays = formArray.controls[index]?.get('no_days')?.value
      const totalExpen = (totalCoach * totalDays * Number(rate) * Number(currency_convRate)).toFixed(2)
      formArray.controls[index]?.get('expenditure_amt')?.patchValue(totalExpen)
    }
  }

  setAmountRemCoachSS(no_Days: number | string, rate: number | string, index: number, formArray: FormArray) {
    let total_Amount = (Number(no_Days) * Number(rate)).toFixed(2);
    formArray.controls[index]?.get('total_Amount')?.patchValue(total_Amount);
  }

  resetValueInput(formArrayName: FormArray, index: number, formControlName: string) { formArrayName.controls[index]?.get(formControlName)?.patchValue(''); }

  addNewInputField(type: string) {
    if (type == 'playersOtherHeadExpen') {
      this.OtherPlayerExpndFormArray.push(this.PlayerExpenditureHeadsFormControls(undefined));
      const no_days = this.DefaultPlayerExpndFormArray.controls[0].get("no_days")?.value
      const priceMaxRange = this.DefaultPlayerExpndFormArray.controls[0].get("priceMaxRange")?.value
      const sponseredPlayers = this.DefaultPlayerExpndFormArray.controls[0]?.get('sponsered_players')?.value;
      const nonSponseredPlayer = this.DefaultPlayerExpndFormArray.controls[0]?.get('non_Sponsered_Player')?.value;
      const totalPlayers = this.DefaultPlayerExpndFormArray.controls[0]?.get('total_players')?.value;
      this.OtherPlayerExpndFormArray.controls.forEach(ele => {
        ele.get('no_days')?.patchValue(no_days);
        ele.get('priceMaxRange')?.patchValue(priceMaxRange);
        ele.get('sponsered_players')?.patchValue(sponseredPlayers);
        ele.get('non_Sponsered_Player')?.patchValue(nonSponseredPlayer);
        ele.get('total_players')?.patchValue(totalPlayers);
      })
    }
    if (type == 'remunerationCoachSS') this.RemunerationCoachSSFormArray.push(this.RemunerationCoachSSFormControls());
    if (type == 'coachOtherHeadExpen') {
      this.OtherCoachExpndFormArray.push(this.CoachExpenditureHeadsFormControls(undefined));
      const totalCoach = this.DefaultCoachExpndFormArray.controls[0]?.get("total_Coach")?.value
      const no_daysCoachSS = this.DefaultCoachExpndFormArray.controls[0]?.get("no_days")?.value
      const priceMaxRangeCoachSS = this.DefaultCoachExpndFormArray.controls[0]?.get("priceMaxRange")?.value
      const sponseredUnit = this.DefaultCoachExpndFormArray.controls[0]?.get('sponsered_Coach')?.value
      const nonsponseredUnit = this.DefaultCoachExpndFormArray.controls[0]?.get('non_Sponsered_Coach')?.value
      this.OtherCoachExpndFormArray.controls.forEach(ele => {
        ele.get('total_Coach')?.patchValue(totalCoach);
        ele.get('no_days')?.patchValue(no_daysCoachSS);
        ele.get('priceMaxRange')?.patchValue(priceMaxRangeCoachSS);
        ele.get('sponsered_Coach')?.patchValue(sponseredUnit);
        ele.get('non_Sponsered_Coach')?.patchValue(nonsponseredUnit);
      })
    }
  }

  deleteRow(formArrayName: FormArray, index: number) { formArrayName.removeAt(index) }

  DisableAddButton(form: any) { return this._common.DisableWhenFormIsInvalid(form) }
  get mandatoryMsz() { return 'This field is mandatory' }
  get validYear() { return 'Please Enter A Valid Year' }
  get twoDigitsValidation() { return 'Numerical Upto 2 Digits Only' }
  get alphanumerical100() { return 'Alphanumerical Upto 100 charactors' }
  get fourDigitsValidation() { return 'Numerical Upto 4 Digits Only' }
  get threedigit2decimal() { return 'Numeric input upto 3 digits and 2 decimals' }
}
