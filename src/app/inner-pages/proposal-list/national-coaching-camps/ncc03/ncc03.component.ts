import { Component, OnInit } from '@angular/core';
import { takeUntil } from 'rxjs/internal/operators/takeUntil';
import { Ncc03FormControls } from './ncc03.formcontrols';
import { Observable, debounceTime, forkJoin, map, tap } from 'rxjs';
import { Get_Batch_No, Ncc03Data } from 'src/app/_common/interface/individuals/ncc.interface';
import { NccService } from 'src/app/_common/services/individuals/ncc.service';
import { FormArray } from '@angular/forms';

@Component({
  selector: 'app-ncc03',
  templateUrl: './ncc03.component.html',
  styleUrls: ['./ncc03.component.scss'],
  providers: [NccService]
})
export class Ncc03Component extends Ncc03FormControls implements OnInit {

  constructor() { super(); }

  ngOnInit(): void {
    this.ncc03Form = this.AddFormGroups();
    this.GetRouteData();
    this.GetData();
  }

  coacSSCategories: Array<string> = ["Coach", "Support Staff"];
  empType: Array<string> = ["Regular", "Daily", "Monthly"];


  GetRouteData() {
    // this._individualState.proposalId$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.proposalId = response);
    this._individualState.porposalRouteData$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.proposalRouteData = response );
    this._individualState.proposalEncodedData$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.proposalEncodedRouteData = response);
    this._individualState.userId$.pipe(tap(response => { console.log(response) }), takeUntil(this.ngUnsubscribe)).subscribe(response => this.userId = response);
    this._individualState.roleId$.pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => this.roleId = response);
  }

  getData$: Observable<any> = new Observable<Ncc03Data>();
  GetData() {
    
    const getBatchNum$ = this._ncc.Get_Batch_No(this.proposalRouteData.Proposal_Id!);
    const nccExpenDetail$ = this._ncc.Individual_NCC_Expenditure_detail(this.proposalRouteData.Proposal_Id!, this.roleId);
    const getStakeHolder$ = this._common.GetStakeholderDesignationDD(this.coacSSCategories.join(','));
    const individualAgency$ = this._common.getAgencyMaster$;

    this.getData$ = forkJoin([getBatchNum$, nccExpenDetail$, getStakeHolder$, individualAgency$]).pipe(
      map(([batchNumArry, expenDetail, getStakeHolder, individualAgency]) => {

        if (this.CheckForBatchNumArr(batchNumArry)) {
          this.NavigateToOtherSection(2);
          this._alert.ShowWarning("Final submit", 0, "Section-02 was not final submitted. Please final submit section-02.", true, "OK")
          return
        } else {
          const obj = {
            batch: batchNumArry,
            playerExpenDetail: expenDetail.player_Expenditure_Heads,
            coachExpenDetail: expenDetail.coach_Expenditure_Heads,
            individualAgency: individualAgency
          }

          this.masterStakeHolder = [...getStakeHolder];

          if (!this._common.IsNullOrEmpty(expenDetail.player_Expenditure_Heads, expenDetail.coach_Expenditure_Heads,

            expenDetail.remuneration_Coach_Staff, expenDetail.travelDetails)) {

            expenDetail.player_Expenditure_Heads.forEach(ele => {
              this.playersBatchId = ele.batch_id
              this.DefaultPlayerExpenditureHead.push(this.PlayerExpenditureHeadsFormControls(ele))
            });
            expenDetail.coach_Expenditure_Heads.forEach(ele => {
              this.coachSSBatchId = ele.batch_id
              this.DefaultCoachExpenditureHead.push(this.CoachExpenditureHeadsFormControls(ele))
            });

            expenDetail.remuneration_Coach_Staff.forEach((ele, index) => {
              this.CheckCategoryNPopulateStakeHolderArr(ele.category, index)
              this.RemunerationCoachSSFormArray.push(this.RemunerationCoachSSFormControls(ele))
            });

            expenDetail.travelDetails.forEach(ele => this.TravelDetailFormArray.push(this.TravelDetailFormControls(ele)));

          } else this.AddNewField(this.RemunerationCoachSSFormArray, this.RemunerationCoachSSFormControls());

          this.RemunerationInputField(this.RemunerationCoachSSFormArray, 'ki_Id');
          return obj;
        }

      }))
  }

  SaveData() {
    if (!this.ncc03Form.valid) {
      this.ncc03Form.markAllAsTouched();
      this._alert.ShowWarning('Invalid form', 0, 'Please fill all required fields', true);
    } else {
      
      console.log(this.ncc03Form.value);
      const formData = {
        player_Expenditure_Heads: [...this.ncc03Form.value.playersDefaultHeadExpen, ...this.ncc03Form.value.playersOtherHeadExpen],
        coach_Expenditure_Heads: [...this.ncc03Form.value.coachDefaultHeadExpen, ...this.ncc03Form.value.coachOtherHeadExpen],
        remuneration_Coach_Staff: [...this.ncc03Form.value.remunerationCoachSS],
        travelDetails: [...this.ncc03Form.value.travelDetails]
      }
      console.log(formData);
      this._ncc.Individual_NCC_Save_Expenditure_Detail(this.userId, this.roleId, this.proposalRouteData.Proposal_Id!, formData).pipe(
        takeUntil(this.ngUnsubscribe),
      ).subscribe({
        next: (response) => {
          

          if (response) {
            this._alert.ShowSuccess('Data Saved Successfully.');
            this._ncc.NavigateBackToProposalList();
          } else {
            
            this._alert.ShowWarning("Invalid form", 0, "Something is missing.Please check your entries again", true, "OK")
          }
        }
      })
    }

  }

  ExpenAmount(index: number, value: string | number, formArray: FormArray, type?: string) {
    if (type === 'players') {
      let totalPlayer = formArray.get(`${index}.total_Player`)?.value;
      let totalDays = formArray.get(`${index}.total_Days`)?.value;
      const totalExpen = totalPlayer * totalDays * Number(value)
      formArray.get(`${index}.expenditure_Amount`)?.patchValue(totalExpen);
    }
    if (type === 'coachSS') {
      let totalCoach = formArray.get(`${index}.total_Coach`)?.value;
      let totalDays = formArray.get(`${index}.total_Days`)?.value;
      const totalExpen = totalCoach * totalDays * Number(value)
      formArray.get(`${index}.expenditure_Amount`)?.patchValue(totalExpen);
    }
  }

  CheckNsrsCoachId(data: string, index: number) {
    this._common.GetCoachbyNSRSId(data).pipe(
      debounceTime(3000),
      takeUntil(this.ngUnsubscribe)
    ).subscribe({
      next: (response) => {
        console.log(response)
        let coachName = '';
        if (response.length != 0) {
          response.map(response => {
            coachName = response.first_name
          });
        } else {
          coachName = ""
        }
        this.RemunerationCoachSSFormArray.controls[index]?.patchValue({
          name: coachName
        })
      },
    })
  }

  CheckForBatchNumArr(batchArr: Array<Get_Batch_No>) {
    return batchArr.length === 0 ? true : false
  }

  TotalAmmount(data: any, formArr: FormArray, index: number) {
    let days = formArr.get(`${index}.no_Days`)?.value!
    let rate = data
    let result = days * rate

    // let floatNum = parseFloat(result.toFixed());
    // console.log(floatNum);

    // console.log(result);
    // console.log(typeof result);
    formArr.get(`${index}.total_Amount`)?.patchValue(Number(result))
  }

  get MandatoryFieldError() { return 'This field is mandatory' };
  get AlphaNum100CharErr() { return 'Alphanumeric upto 100 characters' };
  get WorkingPlayerErr() { return 'Numeric upto 2 digits' };
  get NumericErr() { return 'Only Numeric digits allowed ' };

}
