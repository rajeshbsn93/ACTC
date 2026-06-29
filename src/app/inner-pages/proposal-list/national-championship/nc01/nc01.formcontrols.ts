import { inject } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { Observable, Subject } from "rxjs";
import { NcService } from "src/app/inner-pages/proposal-list/national-championship/national-championship.service";
import { IndividualGetProposalList } from "src/app/_common/services/proposals.service";
import { ProposalListState } from "../../proposal-list.state";
import { CommonFormsService } from "src/app/_common/services/actc-forms-service/common-forms.service";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { RevisedProposal } from "./nc01.modal";

export class Nc01FormControls{

    nc01Form!:FormGroup

    protected _individualState = inject(ProposalListState);
    protected _nc = inject(NcService);
    protected _common = inject(CommonFormsService);
    protected _activateRoute = inject(ActivatedRoute);
    protected _fb = inject(FormBuilder);
    protected _router = inject(Router)
    
    protected ngUnsubscribe: Subject<any> = new Subject();

    userId!: string | number;
    proposalRouteData!:Partial<IndividualGetProposalList>;
    data$!:Observable<unknown>

    get MandatoryFieldError(){
        return 'Field is mandatory';
    }

    RevisedProposalFormGroup(data?:Partial<RevisedProposal>):FormGroup{
        return this._fb.group({
            id: [data?.id], 
            proposal_Id: [data?.proposal_Id], 
            age_Category: [data?.age_Category], 
            age_Category_Id: [data?.age_Category_Id || '0', Validators.required], 
            expected_Participated_States: [ this._common.ConvertStringToArrayOfInt(data?.participated_States) , Validators.required], //string
            venue_Name: [data?.venue_Name , Validators.required], 
            venue_State: [data?.venue_State], 
            venue_State_Id: [data?.venue_State_Id || '0',Validators.required], 
            venue_City: [data?.venue_City], 
            venue_City_Id: [data?.venue_City_Id || '0',Validators.required],
            from_Date: [this._common.ConvertStringToCalendarDateFormat(data?.from_Date) || '' , Validators.required],
            to_Date: [this._common.ConvertStringToCalendarDateFormat(data?.to_Date) || '' , Validators.required], 
            total_Days: [data?.total_Days , Validators.required], 
            estimated_Expenditure: [data?.estimated_Expenditure , Validators.required], 
            grant_Aid: [data?.grant_Aid], 
            source_Of_Income: [data?.source_Of_Income], 
            createdBy: [data?.createdBy], 
            createddate: [data?.createddate], 
        })
    }
}