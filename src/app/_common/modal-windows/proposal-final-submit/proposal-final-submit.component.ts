import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FeDoSdoService } from '../../services/individuals/fe-do-sdo.service';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Observable, Subject, forkJoin, map, takeUntil } from 'rxjs';
import { IProposalRouteData } from '../../interface/common.interface';
import { CommonFormsService } from '../../services/actc-forms-service/common-forms.service';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AlertService } from '../../services/alert.service';
import { Router } from '@angular/router';
import { ViewBudgetComponent } from '../individuals/view-budget/view-budget.component';
import { TeamDetailsComponent } from '../individuals/team-details/team-details.component';

@Component({
  selector: 'app-proposal-final-submit',
  templateUrl: './proposal-final-submit.component.html',
  styleUrls: ['./proposal-final-submit.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProposalFinalSubmitComponent implements OnInit {
  constructor(private _feDoSdo: FeDoSdoService, private _fb: FormBuilder, private _commonForms: CommonFormsService, public activeModal: NgbActiveModal, private _alert: AlertService, private _router: Router, private _modalService: NgbModal) { }

  unsubscribe: Subject<any> = new Subject();
  proposalRouteData!: Partial<IProposalRouteData>;
  userId!: number;
  roleId!: number;
  AllFinalSubmitData$: Observable<any> = new Observable();
  finalSubmitForm!: FormGroup;
  ngOnInit(): void {
    this.finalSubmitForm = this.GetSbumitForm();
    this.GetFinalSubmitData();
  }

  GetFinalSubmitData() {
    let GetBudgetComment$ = this._feDoSdo.GetFeFinalActionData(this.proposalRouteData?.Proposal_Id, 0);
    let IndividualStatusMasterDD$ = this._commonForms.IndividualStatusMasterDD(this.roleId);
    this.AllFinalSubmitData$ = forkJoin([GetBudgetComment$, IndividualStatusMasterDD$]).pipe(
      map(([GetBudgetComment, IndividualStatusMasterDD]) => {
        return [GetBudgetComment, IndividualStatusMasterDD]
      })
    )
  }

  viewBudgetDetails(){
    const modalRef = this._modalService.open(ViewBudgetComponent, { size: 'lg', centered: true });
    // modalRef.componentInstance.proposalRouteData = this.proposalRouteData;
    // modalRef.componentInstance.roleId = this.roleId;
    // modalRef.componentInstance.userId = this.userId;
  }

  viewTeamDetails(){
    const modalRef = this._modalService.open(TeamDetailsComponent, { size: 'lg', centered: true });

  }

  finalSubmit() {
    if (!this.finalSubmitForm.valid) {
      this.finalSubmitForm.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    }
    else {
      this._feDoSdo.SaveFeFinalSubmit(this.userId, this.roleId, this.proposalRouteData.Proposal_Id, 'FE', this.finalSubmitForm.value).pipe(takeUntil(this.unsubscribe)).subscribe({
        next: (response) => {
          if (response) {
            this._alert.ShowSuccess("Data Submitted Successfully");
            this._router.navigate(['/proposal-list']);
            this._modalService.dismissAll();
          }
          else this._alert.ShowWarning('Something went wrong', 0, "Please connect to admininistrative", true, "OK")
        }
      })
    }
  }

  GetSbumitForm() {
    return this._fb.group({
      status_id: new FormControl('', Validators.required),
      comment: new FormControl('', Validators.required)
    })
  }

  get mandatoryMsz() { return 'This field is mandatory' };

  ngOnDestroy(): void {
    this.unsubscribe.next(1);
    this.unsubscribe.complete();
  }
}
