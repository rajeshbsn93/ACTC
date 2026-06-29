import { Component, OnInit } from '@angular/core';
import { map, Observable, takeUntil } from 'rxjs';
import { IndividualNccTeamMapping, TeamDetails } from 'src/app/_common/interface/individuals/ncc.interface';
import { NccService } from 'src/app/_common/services/individuals/ncc.service';
import { CoachSsDD, DataResponse, KI_Response, Ncc02FormControls } from './ncc02.formcontrols';
import { FormArray } from '@angular/forms';

@Component({
  selector: 'app-ncc02',
  templateUrl: './ncc02.component.html',
  styleUrls: ['./ncc02.component.scss'],
  providers: [NccService]
})
export class Ncc02Component extends Ncc02FormControls implements OnInit {

  categoryArray: Array<string> = ["Coach", "Support Staff"]

  constructor() {
    super()
    this.ncc02Form = this.AddInputFields();
  }

  ngOnInit(): void {
    this.GetRouteData();
    this.GetData();
  }


  GetRouteData() {
    // this._individualState.proposalId$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.proposalId = response);
    this._individualState.porposalRouteData$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.proposalRouteData = response);
    this._individualState.proposalEncodedData$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.proposalEncodedRouteData = response);
    this._individualState.userId$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.userId = response);
    this._individualState.roleId$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.roleId = response);
  }

  getData$: Observable<TeamDetails> = new Observable();
  GetData() {
    let finalSubStatus: any
    
    this.getData$ = this._ncc.Get_Team_Details(this.proposalRouteData.Proposal_Id, this.userId).pipe(map(response => {
      console.log(response)
      

      if (!this._common.IsNullOrEmpty(response.Individial_NCC_Player_Details,
        response.Individual_NCC_Coach_And_Support_Staff, response.Individual_NCC_High_Ranking_Player,
        response.Individual_NCC_Team_Mapping)) {

        response.Individial_NCC_Player_Details.forEach(ele => {
          this.PlayerDetailsFormArray.push(this.GetIndividialNCCPlayerDetails(ele)),
            finalSubStatus = ele.isFinalSubmit
        })
        response.Individual_NCC_High_Ranking_Player.forEach(ele => this.HighRankingPlayerFormArray.push(this.GetIndividualNCCHighRankingPlayer(ele)))
        response.Individual_NCC_Coach_And_Support_Staff.forEach(ele => {
          this.CoachAndSupportStaffFormArray.push(this.GetIndividualNCCCoachAndSupportStaff(ele))
          this.CheckCategoryAndPopulateArr(ele.Category, ele.first_name, ele.official_detail_id)
        })
        response.Individual_NCC_Team_Mapping.forEach(ele => this.GetIndividualNCCTeamMappingFormArray.push(this.GetIndividualNCCTeamMapping(ele)))
      } else {
        this.AddNewEmptyField(this.PlayerDetailsFormArray, this.GetIndividialNCCPlayerDetails())
        this.AddNewEmptyField(this.HighRankingPlayerFormArray, this.GetIndividualNCCHighRankingPlayer())
        this.AddNewEmptyField(this.CoachAndSupportStaffFormArray, this.GetIndividualNCCCoachAndSupportStaff())
        this.AddNewEmptyField(this.GetIndividualNCCTeamMappingFormArray, this.GetIndividualNCCTeamMapping())
      }

      this.NsrsIdforPlayerInputField(this.PlayerDetailsFormArray, 'kitd_unique_id');
      this.NsrsIdforPlayerInputField(this.HighRankingPlayerFormArray, 'kitd_unique_id');
      this.NsrsIdForCoachInputField(this.CoachAndSupportStaffFormArray, 'kitd_unique_id');

      this.CheckForFinalSubmit(finalSubStatus);
      return response
    }))
  }

  SaveData(saveStatus: boolean | number) {
    if (!this.ncc02Form.valid) {
      this._alert.ShowWarning('Invalid form', 0, 'Please fill all required fields', true);
      this.ncc02Form.markAllAsTouched();
    } else {
      
      const formData: Partial<TeamDetails> = {
        Individial_NCC_Player_Details: this.ncc02Form.value.playerDetails,
        Individual_NCC_Coach_And_Support_Staff: this.ncc02Form.value.coachSupportStaff,
        Individual_NCC_High_Ranking_Player: this.ncc02Form.value.highRankingPlayer,
        Individual_NCC_Team_Mapping: this.ncc02Form.value.teamMapping.map((event: IndividualNccTeamMapping) => {
          event.Coach_Detail_Id = event.Coach_Detail_Id.toString();
          event.Support_Staff_Id = event.Support_Staff_Id.toString();
          return event;
        })
      }

      this._ncc.Save_Team_Details(this.userId, saveStatus, formData).pipe(takeUntil(this.ngUnsubscribe)).subscribe({
        next: (response) => {
          
          if (response) {
            saveStatus === true ? this.NavigateToOtherSection(3) : '';
            this._alert.ShowSuccess('Data Saved Successfully.');
          } else this._alert.ShowWarning("Invalid form", 0, "Something is missing.Please check your entries again", true, "OK");
        },
        error: (err) => {
          
        }
      })
    }
  }

  EmptyCoachAndSupportArr() {
    this.listOfCoaches.length = 0
    this.listOfSupportStaff.length = 0
  }

  CheckForFinalSubmit(status: boolean) {
    status ? (this.ncc02Form.disable({ onlySelf: true }), this.HideSubmitButtons(true)) : (this.ncc02Form.enable({ onlySelf: true }), this.HideSubmitButtons(false))
  }

  hideSubmitBtns: boolean = false;
  HideSubmitButtons(hideStatus: boolean) {
    this.hideSubmitBtns = hideStatus;
  }

  get MandatoryFieldError() { return 'This field is mandatory' };
  get AlphaNum100CharErr() { return 'Alphanumeric upto 100 characters' };
  get CalendarYearErr() { return 'Enter a valid calendar year' };
  get WorldRankErr() { return 'Enter a valid international rank' };
  get IndiaRankErr() { return 'Enter a valid national rank' };
  get WorkingPlayerErr() { return 'Numeric utp 4 digits' };
}


