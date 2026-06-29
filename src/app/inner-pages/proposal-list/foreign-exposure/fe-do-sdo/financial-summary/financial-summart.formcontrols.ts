import { ChangeDetectorRef, inject } from "@angular/core"
import { ProposalListState } from "../../../proposal-list.state"
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { AlertService } from "src/app/_common/services/alert.service";
import { Observable, Subject } from "rxjs";
import { IProposalRouteData } from "src/app/_common/interface/common.interface";
import { FeService } from "src/app/_common/services/individuals/fe.service";
import { FeDoSdoService } from "src/app/_common/services/individuals/fe-do-sdo.service";
import { FinancialSummary } from "src/app/_common/interface/individuals/fe-do-sdo.interface";
import { Router } from "@angular/router";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";

export class FinancialSummaryFormControls {
    protected _dataService = inject(ProposalListState);
    protected _fb = inject(FormBuilder);
    protected _alert = inject(AlertService);
    protected _feService = inject(FeService);
    protected _feDoSdo = inject(FeDoSdoService);
    protected _changeRef = inject(ChangeDetectorRef)
    protected _router = inject(Router)
    protected _modalService = inject(NgbModal)
    unsubscribe: Subject<any> = new Subject();
    proposalRouteData!: Partial<IProposalRouteData>;
    proposalEncodedRouteData!: any;
    userId!: number;
    roleId!: number;
    AllFinSummaryData$: Observable<any> = new Observable();
    finSummaryForm!: FormGroup;
    ToggleEditMode: boolean = true;
    PlayerSponsorshipType!: Array<any>;
    CoachSSSponsorshipType!: Array<any>;
    PlayerBatchArr!: Array<any>;
    coachSSBatchArr!: Array<any>;
    FinSummaryData$: Observable<any> = new Observable();
    PlayerExpanseData!: FinancialSummary[];
    CoachSSExpanseData!: FinancialSummary[];
    sectionName: string = 'fs';
    isEditable: boolean = true;

    ToggleEditableNonEditableView() { this.ToggleEditMode = !this.ToggleEditMode }
    NavigateToOtherSection(section: string) { this._feDoSdo.NavigateFeDoSdoSection(this.proposalEncodedRouteData, section); }
    get playerCoachSSExpenseFormArray() { return this.finSummaryForm.controls['playerCoachSSExpanse'] as FormArray }
    get mandatoryMsz() { return 'This field is mandatory' };
    get fourDigitsValidation() { return 'Numerical Upto 4 Digits Only' };

    finSummaryFormGroup() {
        return this._fb.group({
            PlayerCoachSS: ['1'],
            batchId: ['1'],
            sponsorshipId: ['', Validators.required],
            playerCoachSSExpanse: this._fb.array([]),
            DO_id: [0],
            DO_comment: [{ value: '', disabled: this.roleId != 106 }, Validators.required],
            SDO_id: [0],
            SDO_comment: [{ value: '', disabled: this.roleId != 47 }, Validators.required],
            CEO_id: [0],
            CEO_comment: [{ value: '', disabled: this.roleId != 14 }, Validators.required],
            DG_id: [0],
            DG_comment: [{ value: '', disabled: this.roleId != 108 }, Validators.required],
            Secretary_id: [0],
            Secretary_comment: [{ value: '', disabled: this.roleId != 123 }, Validators.required],
        })
    }

    expanseDataFormData(data?: FinancialSummary) {
        return this._fb.group({
            id: [data?.id],
            proposal_Id: [data?.proposal_Id],
            batch_Id: [data?.batch_Id],
            sponsorship: [data?.sponsorship],
            expenditure_Head_Id: [data?.expenditure_Head_Id],
            expenditure_head_name: [data?.expenditure_head_name],
            budget_Head: [data?.budget_Head || '', Validators.required],
            total_Participants: [data?.total_Participants],
            no_Days: [data?.no_Days],
            sponsered_Participants: [data?.sponsered_Participants],
            govt_Spons_Participants: [data?.govt_Spons_Participants],
            nsF_Expenditure_Amt: [data?.nsF_Expenditure_Amt],
            currencyId: [data?.currencyId],
            currency_name: [data?.currency_name],
            currency_convRate: [data?.currency_convRate],
            nsF_Rate: [data?.nsF_Rate],
            dO_Expenditure_Amt: [data?.dO_Expenditure_Amt],
            dO_Rate: [data?.dO_Rate],
            // Validators.compose([Validators.required, Validators.pattern(/^[\d]{0,4}$/)])
            topS_Expenditure_Amt: [data?.topS_Expenditure_Amt],
            topS_Rate: [data?.topS_Rate],
            // Validators.compose([Validators.required, Validators.pattern(/^[\d]{0,4}$/)])
            remarks: [data?.remarks],
            nsF_Id: [data?.nsF_Id]
        })
    }

}