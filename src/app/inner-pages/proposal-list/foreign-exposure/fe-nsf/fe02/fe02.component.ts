import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { fe02FormsControls } from './fe02.formcontrols';
import { forkJoin, map, takeUntil } from 'rxjs';
import { NccService } from 'src/app/_common/services/individuals/ncc.service';
import { FeService } from 'src/app/_common/services/individuals/fe.service';

@Component({
  selector: 'app-fe02',
  templateUrl: './fe02.component.html',
  styleUrls: ['./fe02.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [NccService, FeService]
})
export class Fe02Component extends fe02FormsControls implements OnInit {
  constructor() { super() }
  ngOnInit() {
    this.fe02Form = this.AddFeInputFields();
    this._dataSevice.porposalRouteData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalRouteData = response);
    console.log(this.proposalRouteData)
    this._dataSevice.proposalEncodedData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalEncodedRouteData = response);
    this._dataSevice.userId$.pipe(takeUntil(this.unsubscribe)).subscribe(res => this.userId = res);
    this._dataSevice.roleId$.pipe(takeUntil(this.unsubscribe)).subscribe(res => this.roleId = res);
    this.Getfe02Data();
  }

  Getfe02Data() {
    const coachAndSupport$ = this._common.GetStakeholderDesignationDD("Coach,Support Staff");
    const teamDetails$ = this._feService.GetFeTeamDetails(this.proposalRouteData.Proposal_Id!, this.userId);
    const agencyMaster$ = this._common.getAgencyMaster$;
    const sponsoeshipMaster$ = this._common.Individual_Sponsorship_Master();
    this.Fe02Data$ = forkJoin([teamDetails$, agencyMaster$, sponsoeshipMaster$, coachAndSupport$]).pipe(
      map(([teamDetails, agencyMaster, sponsoeshipMaster, coachAndSupport]) => {
        this.agencyDDArr = agencyMaster;
        this.sponsorshipDDArr = sponsoeshipMaster;
        this.coachAndSupport = coachAndSupport;

        if (teamDetails.Individial_FE_Player_Details?.length == 0 || teamDetails.Individial_FE_Player_Details == null) this.addNewInputField('playerDetail');
        else teamDetails.Individial_FE_Player_Details.forEach((data: any, index: any) => this.PlayerDetailsFormArray.push(this.AddFEPlayerDetails(data, index)));

        if (teamDetails.Individual_FE_High_Ranking_Player?.length == 0 || teamDetails.Individual_FE_High_Ranking_Player == null) this.addNewInputField('HighRankingPlayer');
        else teamDetails.Individual_FE_High_Ranking_Player.forEach((data: any, number: any) => this.HighRankingPlayerFormArray.push(this.AddFEHighRankingPlayer(data, number)));

        if (teamDetails.Individual_FE_Coach_And_Support_Staff?.length == 0 || teamDetails.Individual_FE_Coach_And_Support_Staff == null) this.addNewInputField('CoachAndSupportStaff');
        else teamDetails.Individual_FE_Coach_And_Support_Staff.forEach((data: any, index: any) => this.CoachAndSupportStaffFormArray.push(this.AddFECoachAndSupportStaff(data, index)));

        if (teamDetails.Individual_FE_Team_Mapping?.length == 0 || teamDetails.Individual_FE_Team_Mapping != null) teamDetails.Individual_FE_Team_Mapping.forEach((data: any) => this.TeamMappingFormArray.push(this.AddFETeamMapping(this.userId, this.roleId, data)));
        this.finalSubmit = teamDetails?.Individial_FE_Player_Details[0]?.isFinalSubmit;
        this.finalSubmit ? this.fe02Form.disable() : this.fe02Form.enable();
        return true;
      }))
  }

  removeFormCtrlOnSave(data: Array<any>, formControlArr: Array<string>) { data.map(data => formControlArr.forEach(formControl => delete data[formControl])) }

  saveForm(formVal: any, isFinalSave: boolean) {
    formVal.individual_FE_Team_Mapping.map((element: any) => {
      element.support_Staff_Id = element.support_Staff_Id?.toString();
      element.coach_Detail_Id = element.coach_Detail_Id?.toString();
      return element;
    });
    const commonControlArr = ['kitd_unique_id', 'first_name', 'gender', 'aadhar_number', 'present_Age'];
    const teamMappingColtrolArr = ['player_name', 'coach_name', 'ss_name', 'submitted_By', 'role_Id'];
    this.removeFormCtrlOnSave(formVal.individial_FE_Player_Details, commonControlArr);
    this.removeFormCtrlOnSave(formVal.individual_FE_High_Ranking_Player, commonControlArr);
    this.removeFormCtrlOnSave(formVal.individual_FE_Coach_And_Support_Staff, commonControlArr);
    this.removeFormCtrlOnSave(formVal.individual_FE_Team_Mapping, teamMappingColtrolArr);
    if (!this.fe02Form.valid) {
      this.fe02Form.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    }
    else {
      this._feService.SaveTeamDetails(this.userId, isFinalSave, formVal).subscribe({
        next: (response: any) => {
          if (response) {
            this._alert.ShowSuccess("Data Saved Successfully.");
            this.NavigateToOtherSection(3);
          }
          else this._alert.ShowWarning("Unable to save form.", 0, "Please try again.", true);
        }, error: (err) => { console.log(err) }
      })
    }
  }

  addNewInputField(type: string) {
    if (type == 'playerDetail') {
      this.PlayerDetailsFormArray.push(this.AddFEPlayerDetails());
      this.TeamMappingFormArray.push(this.AddFETeamMapping(this.userId, this.roleId));
    }
    if (type == 'HighRankingPlayer') this.HighRankingPlayerFormArray.push(this.AddFEHighRankingPlayer())
    if (type == 'CoachAndSupportStaff') this.CoachAndSupportStaffFormArray.push(this.AddFECoachAndSupportStaff())
    if (type == 'eventMapping') this.TeamMappingFormArray.push(this.AddFETeamMapping(this.userId, this.roleId))
  }

  deleteRow(section: string, index: number, form?: any) {
    if (section == 'PlayerDetails') {
      this.PlayerDetailsFormArray.removeAt(index)
      this.TeamMappingFormArray.removeAt(index)
    }
    if (section == 'HighRankingPlayer') this.HighRankingPlayerFormArray.removeAt(index)
    if (section == 'CoachAndSupportStaff') {
      this.CoachAndSupportStaffFormArray.removeAt(index)
      this.CheckCategoryAndRemoveElement(form.value)
    }
  }

  DisableAddButton(form: any) { return this._common.DisableWhenFormIsInvalid(form) }
  get mandatoryMsz() { return 'This field is mandatory' }
  get validYear() { return 'Please Enter A Valid Year' }
  get twoDigitsValidation() { return 'Numerical Upto 2 Digits Only' }
  get alphanumerical100() { return 'Alphanumerical Upto 100 charactors' }
  get fourDigitsValidation() { return 'Numerical Upto 4 Digits Only' }
  get threeDigitsValidation() { return 'Numerical Upto 3 Digits Only' }

  ngOnDestroy(): void {
    this.unsubscribe.next(1);
    this.unsubscribe.complete();
  }
}

