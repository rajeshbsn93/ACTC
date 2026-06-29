import { Renderer2, inject } from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { EMPTY, Observable, concatMap, defer, iif, map, takeUntil, tap } from "rxjs";
import { Subject } from "rxjs/internal/Subject";
import { IProposalRouteData } from "src/app/_common/interface/common.interface";
import { CoachExpenditureHead, PlayerExpenditureHead, RemunerationCoachStaff, StakeholderDD, TravelDetail } from "src/app/_common/interface/individuals/ncc.interface";
import { CommonFormsService } from "src/app/_common/services/actc-forms-service/common-forms.service";
import { AlertService } from "src/app/_common/services/alert.service";
import { ProposalListState } from "src/app/inner-pages/proposal-list/proposal-list.state";
import { NccService } from "src/app/_common/services/individuals/ncc.service";
import { AddFormGroupToFormArray, RemoveFormGroupFromFormArray } from "src/app/_common/services/manage-actc/common.service";
import { CustomNumericValidator } from "src/app/_common/validators/basic.validators";

export class Ncc03FormControls {
  protected _individualState = inject(ProposalListState)
  protected ngUnsubscribe: Subject<any> = new Subject();
  protected _ncc = inject(NccService);
  protected _formBuilder = inject(FormBuilder);
  protected _renderer2 = inject(Renderer2);
  protected _common = inject(CommonFormsService);
  protected _alert = inject(AlertService);
  protected _route = inject(Router);
  protected masterStakeHolder: Array<StakeholderDD> = [];
  protected stakeHolderDD: Array<any> = [];

  userId!: string | number;
  roleId!: string | number;
  ncc03Form!: FormGroup;

  proposalRouteData: Partial<IProposalRouteData> = {} ;
  proposalEncodedRouteData: any

  AddFormGroups() {
    return this._formBuilder.group(<Ncc03Form>{
      playersDefaultHeadExpen: this._formBuilder.array([]),
      playersOtherHeadExpen: this._formBuilder.array([]),
      coachDefaultHeadExpen: this._formBuilder.array([]),
      coachOtherHeadExpen: this._formBuilder.array([]),
      remunerationCoachSS: this._formBuilder.array([]),
      travelDetails: this._formBuilder.array([]),
    })
  }

  NavigateToOtherSection(section: number) { section !== 0 ? this._ncc.NavigateToNccSection(this.proposalEncodedRouteData, section) : this._ncc.NavigateBackToProposalList() }

  private getCoachAndSSInfo$ = (userId: string | number, nsrsId: string | number, category: string): Observable<any> => {
    return defer(() => {
      return this._common.GetCoachSupportStaffInfo(userId, nsrsId, category);
    })
  }

  coachSSBatchId: any
  CoachSupportStaffBatch(data: string | number) {
    let batchId = data
    this.coachSSBatchId = batchId
    
    this._ncc.Individual_NCC_Get_coach_ss_Expense(this.proposalRouteData.Proposal_Id!, batchId, this.roleId).pipe(takeUntil(this.ngUnsubscribe)).subscribe({
      next: (response) => {
        
        console.log(response)
        if (response) {
          this.DefaultCoachExpenditureHead.clear();
          this.OtherCoachExpenditureHead.clear();
          response.forEach(ele => {
            this.DefaultCoachExpenditureHead.push(this.CoachExpenditureHeadsFormControls(ele, batchId));
          });
        } else {
          
          this._alert.ShowWarning("Error", 0, "Unable to fetch data from databse.Please contact your admin", true, "OK");
        }
      }
    });
  }

  playersBatchId: any
  PlayersBatch(data: string | number) {
    const batchId = data
    this.playersBatchId = batchId
    
    this._ncc.Individual_NCC_Get_PlayerExpense(this.proposalRouteData.Proposal_Id!, batchId, this.roleId).pipe(takeUntil(this.ngUnsubscribe)).subscribe({
      next: (response) => {
        if (response.length > 0) {
          this.DefaultPlayerExpenditureHead.clear();
          this.OtherPlayerExpenditureHead.clear();
          response.forEach(ele => this.DefaultPlayerExpenditureHead.push(this.PlayerExpenditureHeadsFormControls(ele)));
        } else {
          this._alert.ShowWarning("Error", 0, "Unable to fetch data from databse.Please contact your admin", true, "OK");
        }
      },
      error: (err) => {
      }
    });
  }

  RemunerationInputField(formArr: FormArray, formCtrlName?: string) {
    formArr.controls.forEach((controls, formGroupIndex) => {
      let userType = '';
      controls.get(formCtrlName!)?.valueChanges.pipe(
        tap(r => userType = formArr.controls[formGroupIndex].get("category")?.value),
        concatMap(val => iif(() => val?.length === 10, this.getCoachAndSSInfo$(this.userId, val, userType), EMPTY)),
        map((response) => {
          let result = {
            data: response,
            index: formGroupIndex,
            formArrayName: formArr
          }
          return result;
        }),
        takeUntil(this.ngUnsubscribe)
      ).subscribe({
        next: (resp) => {
          console.log(resp);
          if (resp.data.length !== 0) {
            for (let data of resp.data) {
              console.log(data);
              formArr.controls[resp.index]?.patchValue({
                "name": data.name,
                "coach_Detail_Id": data.official_detail_id
              });
            }
          } else {
            this._alert.ShowWarning("No user Found", 0, "Please Enter A Valid NSRS ID", true, "OK");
            formArr.controls[resp.index]?.patchValue({
              "name": ''
            })
          }
        }
      })
    })
  }

  AddNewField(formArray: FormArray, fn: FormGroup, type?: string) {
    AddFormGroupToFormArray(formArray, fn);
    if (type === 'remuneration') this.RemunerationInputField(formArray, 'ki_Id');
    if (type === 'otherPlayer') {
      const totalPlayer = this.DefaultPlayerExpenditureHead.controls[0].get("total_Player")?.value
      const totalDays = this.DefaultPlayerExpenditureHead.controls[0].get("total_Days")?.value

      this.OtherPlayerExpenditureHead.controls.forEach(ele => {
        ele.get('total_Player')?.patchValue(totalPlayer);
        ele.get('total_Days')?.patchValue(totalDays);
      })
    }

    if (type === 'otherCoach') {
      const totalCoach = this.DefaultCoachExpenditureHead.controls[0].get("total_Coach")?.value
      const totalDays = this.DefaultCoachExpenditureHead.controls[0].get("total_Days")?.value

      this.OtherCoachExpenditureHead.controls.forEach(ele => {
        ele.get('total_Coach')?.patchValue(totalCoach);
        ele.get('total_Days')?.patchValue(totalDays);
      })

    }

  }

  RemoveField(formArray: FormArray, index: number) {
    RemoveFormGroupFromFormArray(formArray, index);
  }

  protected get DefaultPlayerExpenditureHead() { return <FormArray>this.ncc03Form.controls['playersDefaultHeadExpen'] };
  protected get OtherPlayerExpenditureHead() { return <FormArray>this.ncc03Form.controls['playersOtherHeadExpen'] };
  protected get DefaultCoachExpenditureHead() { return <FormArray>this.ncc03Form.controls['coachDefaultHeadExpen'] };
  protected get OtherCoachExpenditureHead() { return <FormArray>this.ncc03Form.controls['coachOtherHeadExpen'] };
  protected get RemunerationCoachSSFormArray() { return <FormArray>this.ncc03Form.controls['remunerationCoachSS'] };
  protected get TravelDetailFormArray() { return <FormArray>this.ncc03Form.controls['travelDetails'] };

  PlayerExpenditureHeadsFormControls(data?: Partial<PlayerExpenditureHead>, batchId?: string | number) {
    return this._formBuilder.nonNullable.group({
      id: [data?.id || 0],
      proposal_Id: [data?.proposal_Id || this.proposalRouteData.Proposal_Id],
      expenditure_id: [data?.expenditure_id || 0],
      expenditure_name: [data?.expenditure_name || ''],
      batch_id: [data?.batch_id || batchId],
      total_Player: [data?.total_Player || ''],
      total_Days: [data?.total_Days || ''],
      rate: [data?.rate || 0, Validators.compose([Validators.required])],
      expenditure_Amount: [data?.expenditure_Amount || 0],
      remarks: [data?.remarks || ''],
      priceMaxRange: [data?.priceMaxRange || 0]
    })
  }

  CoachExpenditureHeadsFormControls(data?: Partial<CoachExpenditureHead>, batchId?: string | number) {
    return this._formBuilder.nonNullable.group({
      id: [data?.id || 0],
      proposal_Id: [data?.proposal_Id || this.proposalRouteData.Proposal_Id],
      expenditure_id: [data?.expenditure_id || 0],
      expenditure_name: [data?.expenditure_name || ''],
      batch_id: [data?.batch_id || batchId],
      total_Coach: [data?.total_Coach || ''],
      total_Days: [data?.total_Days || ''],
      rate: [data?.rate || 0, Validators.compose([Validators.required])],
      expenditure_Amount: [data?.expenditure_Amount || 0],
      remarks: [data?.remarks || ''],
      priceMaxRange: [data?.priceMaxRange || 0]
    })
  }

  RemunerationCoachSSFormControls(data?: Partial<RemunerationCoachStaff>) {
    return this._formBuilder.nonNullable.group({
      id: [data?.id || 0],
      proposal_Id: [data?.proposal_Id || Number(this.proposalRouteData.Proposal_Id)],
      category: [data?.category || ''],
      designation: [data?.designation || ''],
      employment_Type: [data?.employment_Type || ''],
      coach_Detail_Id: [data?.coach_Detail_Id || 0],
      ki_Id: [data?.ki_Id || ''],
      name: [data?.name || ''],
      no_Days: [data?.no_Days || 0, Validators.compose([CustomNumericValidator(3)])],
      rate: [data?.rate || 0, Validators.compose([CustomNumericValidator(0)])],
      total_Amount: [data?.rate! * data?.no_Days! || ''],
      role_id: [data?.role_id || this.roleId],
      remark: [data?.remark || '']
    })
  }

  TravelDetailFormControls(data?: Partial<TravelDetail>) {
    return this._formBuilder.group({
      id: [data?.id || 0],
      proposal_Id: [data?.proposal_Id || this.proposalRouteData.Proposal_Id],
      player_Detail_id: [data?.player_Detail_id || 0],
      player_name: [data?.player_name || ''],
      agency_Id: [data?.agency_Id || 0, Validators.required],
      agency_Name: [data?.agency_Name || ''],
      sector: [data?.sector || '', Validators.required],
      role_Id: [data?.role_Id || this.roleId],
      player_role_id: [data?.player_role_id || 0],
      playerType: [data?.playerType || '']
    })
  }

  protected CheckCategoryNPopulateStakeHolderArr(empCategory: string, index: number) {
    if (empCategory === 'Coach')
      this.stakeHolderDD[index] = this.masterStakeHolder.filter(element => { return (element.type === "Coach") ? element : '' })
    if (empCategory === 'Support Staff')
      this.stakeHolderDD[index] = this.masterStakeHolder.filter(element => { return (element.type === "Support Staff") ? element : '' })
  }


}

export type Ncc03Type = keyof Ncc03Form

export interface Ncc03Form {
  playersDefaultHeadExpen: FormArray,
  playersOtherHeadExpen: FormArray,
  coachDefaultHeadExpen: FormArray
  coachOtherHeadExpen: FormArray,
  remunerationCoachSS: FormArray,
  travelDetails: FormArray,
}

export interface NewNcc03Form {
  players: FormGroup<OthersOrDefault>,
  coaches: FormGroup<OthersOrDefault>,
  remunrationCoachSS: FormArray,
  travelDetails: FormArray
}

export interface OthersOrDefault {
  default: FormArray,
  others: FormArray
}
