import { inject } from "@angular/core"
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms"
import { ActivatedRoute, Router } from "@angular/router"
import { Subject, concatMap, map, startWith, takeUntil } from "rxjs"
import { IProposalRouteData } from "src/app/_common/interface/common.interface"
import { IndividualModificationDetail, IndividualNccforignVisit, StateCountryDD } from "src/app/_common/interface/individuals/ncc.interface"
import { CommonFormsService } from "src/app/_common/services/actc-forms-service/common-forms.service"
import { AlertService } from "src/app/_common/services/alert.service"
import { ProposalListState } from "src/app/inner-pages/proposal-list/proposal-list.state"
import { NccService } from "src/app/_common/services/individuals/ncc.service"
import { AddOrRemoveValidator, ConvertBooleanStringToBoolean, DisableFormControl, GetFormControlValue, PatchFormControlValue } from "src/app/_common/services/manage-actc/common.service"
import { IndividualGetProposalList } from "src/app/_common/services/proposals.service"
import { StorageService } from "src/app/_common/services/storage.service"
import { CustomAlphanumericValidator, CustomNumericValidator } from "src/app/_common/validators/basic.validators"

export class Ncc01FormControls {
    protected _fb = inject(FormBuilder);
    protected _common = inject(CommonFormsService);
    protected _localStorage = inject(StorageService);
    protected _activeRoute = inject(ActivatedRoute);
    protected _route = inject(Router);
    protected _individualState = inject(ProposalListState);
    protected _ncc = inject(NccService);
    protected _alert = inject(AlertService);

    ngUnsubscribe: Subject<any> = new Subject()
    ncc01Form!: FormGroup
    userId!: string | number
    // proposalId!: string | unknown
    // FinYear!: string | number

    proposalRouteData!:Partial<IProposalRouteData>
    proposalEncodedRouteData!:any


    NavigateToOtherSection() { 
        this._ncc.NavigateToNccSection(this.proposalEncodedRouteData, 2); }

    CheckFormInvalidJSON(value: any) {
        try {
            return JSON.parse(value)
        } catch (error) {
            console.log(error)
            // alert("Error. navigate to list part")
        }
    }

    get MandatoryfieldError() { return 'This field is mandatory' };

    venueModified!: boolean
    set VenuModified(status: boolean) { this.venueModified = status };

    dateModified!: boolean
    set DateModified(status: boolean) { this.dateModified = status };

    teamModified!: boolean
    set TeamModified(status: boolean) { this.teamModified = status };

    cityDDArr!: Array<StateCountryDD>
    RevisedState(stateId: any) {
        this.ncc01Form?.get("competitionDetails.Revised_State_Id")?.valueChanges.pipe(
            concatMap(stateId => this._common.GetCityByStateId(stateId)),
            map(citiArr => {
                this.cityDDArr = [...citiArr]
                return true
            }),
            startWith(stateId),
            takeUntil(this.ngUnsubscribe)
        ).subscribe()
    }

    CheckForModifiedDate(status: boolean) {
        const proposedFromDate = GetFormControlValue(this.ncc01Form, `${NccEnum.eventModification}.Proposed_From_Date`);
        const proposedToDate = GetFormControlValue(this.ncc01Form, `${NccEnum.eventModification}.Proposed_To_Date`);
        DisableFormControl(this.ncc01Form, `${NccEnum.justifications}.Date_Reason`, status)

        this.ncc01Form.get(`${NccEnum.eventModification}.Is_Date_Modified`)?.valueChanges.pipe(
            startWith(status),
            takeUntil(this.ngUnsubscribe),
        ).subscribe(nextRes => {
            console.log(nextRes);
            const status = this.CheckFormInvalidJSON(nextRes);
            if (status) {
                this.DateModified = true;
                DisableFormControl(this.ncc01Form, `${NccEnum.justifications}.Date_Reason`, false);
                AddOrRemoveValidator(this.ncc01Form, `${NccEnum.justifications}.Date_Reason`, Validators.required, 0);
            } else {
                this.DateModified = false;
                PatchFormControlValue(this.ncc01Form, `${NccEnum.eventModification}.Revised_From_Date`, proposedFromDate);
                PatchFormControlValue(this.ncc01Form, `${NccEnum.eventModification}.Revised_To_Date`, proposedToDate);

                DisableFormControl(this.ncc01Form, `${NccEnum.justifications}.Date_Reason`, true);
                PatchFormControlValue(this.ncc01Form, `${NccEnum.justifications}.Date_Reason`, '');

                AddOrRemoveValidator(this.ncc01Form, `${NccEnum.justifications}.Date_Reason`, Validators.required, -1);
            }
        })
    }

    CheckforModifiedVenue(status: boolean) {
        const proposedState = GetFormControlValue(this.ncc01Form, `${NccEnum.competitionDetails}.Proposed_State_Id`);
        const proposedCityId = GetFormControlValue(this.ncc01Form, `${NccEnum.competitionDetails}.Proposed_City_Id`);
        const proposedCityType = GetFormControlValue(this.ncc01Form, `${NccEnum.competitionDetails}.Proposed_city_type`);
        DisableFormControl(this.ncc01Form, `${NccEnum.justifications}.Venue_Reason`, status);
        this.ncc01Form.get(`${NccEnum.competitionDetails}.Is_Venue_Modified`)?.valueChanges.pipe(
            startWith(status),
            takeUntil(this.ngUnsubscribe)
        ).subscribe(nextRes => {
            let status = this.CheckFormInvalidJSON(nextRes);
            if (status) {
                this.VenuModified = true
                this.RevisedState(this.ncc01Form?.get(`${NccEnum.competitionDetails}.Revised_State_Id`)?.value);
                DisableFormControl(this.ncc01Form, `${NccEnum.justifications}.Venue_Reason`, false);
                AddOrRemoveValidator(this.ncc01Form, `${NccEnum.justifications}.Venue_Reason`, Validators.required, 0);
            } else {

                PatchFormControlValue(this.ncc01Form, `${NccEnum.competitionDetails}.Revised_State_Id`, proposedState);
                PatchFormControlValue(this.ncc01Form, `${NccEnum.competitionDetails}.Revised_City_Id`, proposedCityId);
                PatchFormControlValue(this.ncc01Form, `${NccEnum.competitionDetails}.Revised_city_type`, proposedCityType);

                DisableFormControl(this.ncc01Form, `${NccEnum.justifications}.Venue_Reason`, true);
                PatchFormControlValue(this.ncc01Form, `${NccEnum.justifications}.Venue_Reason`, '');
                AddOrRemoveValidator(this.ncc01Form, `${NccEnum.justifications}.Venue_Reason`, Validators.required, -1);
                this.VenuModified = false
            }
        })
    }

    CheckModifiedTeam(status: boolean) {
        const proposedTeam = GetFormControlValue(this.ncc01Form, `eventModification.Proposed_Team`);
        DisableFormControl(this.ncc01Form, `${NccEnum.justifications}.Team_Reason`, status);

        this.ncc01Form.get(`eventModification.Is_Team_Modified`)?.valueChanges.pipe(
            startWith(status),
            takeUntil(this.ngUnsubscribe),
        ).subscribe(
            nextRes => {
                console.log(nextRes)
                let invalid = this.CheckFormInvalidJSON(nextRes);
                if (invalid) {
                    this.TeamModified = true;
                    DisableFormControl(this.ncc01Form, `${NccEnum.justifications}.Team_Reason`, false);
                    AddOrRemoveValidator(this.ncc01Form, `${NccEnum.justifications}.Team_Reason`, Validators.required, 0);
                } else {
                    this.TeamModified = false;
                    PatchFormControlValue(this.ncc01Form, `eventModification.Revised_Team_Composition`, proposedTeam);

                    DisableFormControl(this.ncc01Form, `${NccEnum.justifications}.Team_Reason`, true);
                    PatchFormControlValue(this.ncc01Form, `${NccEnum.justifications}.Team_Reason`, '');
                    AddOrRemoveValidator(this.ncc01Form, `${NccEnum.justifications}.Team_Reason`, Validators.required, 0);
                }
            }
        )
    }

    GetCompetitionDetail(data?: IndividualModificationDetail): FormGroup {
        return this._fb.group({
            Id: new FormControl(data?.Id),
            tournament_name: new FormControl(data?.tournament_name),
            Tournament_Id: new FormControl(data?.Tournament_Id),
            Purpose: new FormControl(data?.Purpose),
            Is_Venue_Modified: [ConvertBooleanStringToBoolean(data?.Is_Venue_Modified) || false],
            Proposed_State_name: new FormControl(data?.Proposed_State_name),
            Proposed_State_Id: new FormControl(data?.Proposed_State_Id),
            Proposed_City_name: new FormControl(data?.Proposed_City_name),
            Proposed_City_Id: new FormControl(data?.Proposed_City_Id),
            Proposed_city_type: new FormControl(data?.Proposed_city_type),
            Revised_State_Id: new FormControl(data?.Revised_State_Id),
            Revised_City_Id: new FormControl(data?.Revised_City_Id),
            Revised_city_type: new FormControl(data?.Revised_city_type),
            Proposal_Id: new FormControl(data?.Proposal_Id),
            Comments: new FormControl(data?.Comments),
        })
    }

    GetEventModification(data?: IndividualModificationDetail) {
        return this._fb.nonNullable.group({
            Is_Date_Modified: new FormControl(ConvertBooleanStringToBoolean(data?.Is_Date_Modified) || false),
            Proposed_From_Date: new FormControl(data?.Proposed_From_Date),
            Proposed_To_Date: new FormControl(data?.Proposed_To_Date),
            Revised_From_Date: new FormControl(this._common.ConvertStringToCalendarDateFormat(data?.Revised_From_Date)),
            Revised_To_Date: new FormControl(this._common.ConvertStringToCalendarDateFormat(data?.Revised_To_Date)),
            Macrocycle_Phase: new FormControl(data?.Macrocycle_Phase),
            Is_Team_Modified: new FormControl(ConvertBooleanStringToBoolean(data?.Is_Team_Modified) || false),
            Proposed_Team: new FormControl(data?.Proposed_Team),
            Revised_Team_Composition: new FormControl(data?.Revised_Team_Composition),
            Document: new FormControl(data?.Document),
        })
    }

    GetForeignVisits(data?: IndividualNccforignVisit) {
        return this._fb.nonNullable.group({
            Id: new FormControl(data?.Id || 0),
            Proposal_Id: new FormControl(data?.Proposal_Id),
            Event_Name: [data?.Event_Name, Validators.compose([Validators.required, CustomAlphanumericValidator(100)])],
            From_Date: [this._common.ConvertStringToCalendarDateFormat(data?.From_Date), Validators.compose([Validators.required])],
            To_Date: [this._common.ConvertStringToCalendarDateFormat(data?.To_Date), Validators.compose([Validators.required])],
            Event_Venue: [data?.Event_Venue, Validators.compose([Validators.required, CustomAlphanumericValidator(100)])],
            Male_Player: [data?.Male_Player, Validators.compose([Validators.required, CustomNumericValidator(3)])],
            Female_Player: [data?.Female_Player, Validators.compose([Validators.required, CustomNumericValidator(3)])],
            Coach_SupportStaff: [data?.Coach_SupportStaff, Validators.compose([Validators.required, CustomNumericValidator(3)])]
        })
    }

    GetJustifications(data?: IndividualModificationDetail) {
        return new FormGroup({
            Venue_Reason: new FormControl(data?.Venue_Reason),
            Date_Reason: new FormControl(data?.Date_Reason),
            Team_Reason: new FormControl(data?.Team_Reason)
        })

    }

}

export interface Ncc01Form {
    competitionDetails: FormGroup,
    eventModification: FormGroup,
    foreignVisits: FormGroup,
    justifications: FormGroup,
}

export enum NccEnum {
    competitionDetails = "competitionDetails",
    eventModification = "eventModification",
    justifications = "justifications",
    foreignVisits = "foreignVisits"
}