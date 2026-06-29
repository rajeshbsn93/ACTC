import { ChangeDetectorRef, inject } from "@angular/core"
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms"
import { Router } from "@angular/router";
import { Observable, Subject, takeUntil } from "rxjs";
import { Fe02Form, IFePlayerDetail, IFeHighRankingPlayer, IFeCoachAndSupportStaff, IFeTeamMapping, IPlayerInfos, ICoachInfo, IFETeamDetail } from "src/app/_common/interface/individuals/fe.interface";
import { CommonFormsService, Individual_Agency_MasterDD, sponsorship } from "src/app/_common/services/actc-forms-service/common-forms.service";
import { AlertService } from "src/app/_common/services/alert.service";
import { ProposalListState } from "src/app/inner-pages/proposal-list/proposal-list.state";
import { FeService } from "src/app/_common/services/individuals/fe.service";
import { StorageService } from "src/app/_common/services/storage.service";
import { CoachSupportStaffDD } from "src/app/_common/interface/individuals/ncc.interface";
import { NccService } from "src/app/_common/services/individuals/ncc.service";
import { FinYearDateValidation } from 'src/app/_common/utilities/nsf.util';
import { CustomNumericValidator } from "src/app/_common/validators/basic.validators";
import { IProposalRouteData } from "src/app/_common/interface/common.interface";

export class fe02FormsControls {

    protected _fb = inject(FormBuilder);
    protected _common = inject(CommonFormsService);
    protected _localStorage = inject(StorageService);
    protected _alert = inject(AlertService);
    protected _changeRef = inject(ChangeDetectorRef);
    protected _feService = inject(FeService);
    protected _dataSevice = inject(ProposalListState);
    protected _router = inject(Router);
    protected _nccService = inject(NccService);
    fe02Form!: FormGroup;
    listOfCoaches: Array<CoachSupportStaffDD> = []
    listOfSupportStaff: Array<CoachSupportStaffDD> = []
    unsubscribe: Subject<any> = new Subject();
    categoryArray: Array<string> = ["Coach", "Support Staff"];
    eventDDArr: Array<string> = ['SENIOR', 'JUNIOR', 'SUB-JUNIOR', 'PARA'];

    sponsorshipDDArr!: Array<sponsorship>;
    agencyDDArr!: Array<Individual_Agency_MasterDD>;
    Fe02Data$: Observable<any> = new Observable<IFETeamDetail>();
    finalSubmit: boolean = false;
    userId!: number;
    roleId!: number;
    proposalRouteData!: Partial<IProposalRouteData>;
    proposalEncodedRouteData!: any


    coachAndSupport: Array<any> = [];

    AddFeInputFields() {
        return this._fb.group(<Fe02Form>{
            individial_FE_Player_Details: this._fb.array([]),
            individual_FE_High_Ranking_Player: this._fb.array([]),
            individual_FE_Coach_And_Support_Staff: this._fb.array([]),
            individual_FE_Team_Mapping: this._fb.array([])
        })
    }

    get PlayerDetailsFormArray() { return this.fe02Form.controls['individial_FE_Player_Details'] as FormArray }
    get HighRankingPlayerFormArray() { return this.fe02Form.controls['individual_FE_High_Ranking_Player'] as FormArray }
    get CoachAndSupportStaffFormArray() { return this.fe02Form.controls['individual_FE_Coach_And_Support_Staff'] as FormArray }
    get TeamMappingFormArray() { return this.fe02Form.controls['individual_FE_Team_Mapping'] as FormArray }

    InputKITDPlayer(kitdId: any, formArrayname: FormArray, index: any, section: string) {
        if (kitdId != undefined) {

            this._common.GetPlayerInfo(this.userId, kitdId).pipe(takeUntil(this.unsubscribe)).subscribe({
                next: (response: any) => {

                    const playerDetail: IPlayerInfos = response[0]
                    if (response.length == 0) {
                        this._alert.ShowWarning("No user Found", 0, "Please Enter A Valid NSRS ID", true, "OK")
                        formArrayname?.controls[index]?.patchValue({
                            'kitd_unique_id': '',
                            'first_name': '',
                            'gender': '',
                            'aadhar_number': '',
                            'present_Age': '',
                            'player_detail_id': ''
                        })
                    }
                    else {
                        formArrayname?.controls[index]?.patchValue({
                            'first_name': playerDetail.name,
                            'gender': playerDetail.gender,
                            'aadhar_number': playerDetail.aadhar_number,
                            'present_Age': playerDetail.present_Age,
                            'player_detail_id': playerDetail.player_detail_id
                        })
                        if (section == 'PlayerDetails') {
                            let playerdetailId: string = playerDetail.player_detail_id.toString();
                            this.TeamMappingFormArray?.controls[index]?.patchValue({
                                'player_detail_id': playerdetailId,
                                'player_name': playerDetail.name
                            });
                        }
                    }
                    this._changeRef.detectChanges();
                }, error: (err) => { }
            })
        }
    }

    InputKITDCoachSupp(kitdId: any, formArrayname: FormArray, index: number, category: any) {
        if (kitdId != undefined) {

            if (category == '') {

                this._alert.ShowWarning('Invalid data input', 0, "Please select category first.", true, "OK");
                formArrayname.controls[index].get('kitd_unique_id')?.setValue('');
            }
            else {

                this._common.GetCoachSupportStaffInfo(this.userId, kitdId, category).pipe(takeUntil(this.unsubscribe)).subscribe({
                    next: (response: any) => {
                        const coachDetails: ICoachInfo = response[0];
                        if (response.length == 0) {
                            this._alert.ShowWarning("No user Found", 0, "Please Enter A Valid NSRS ID", true, "OK");
                            formArrayname?.controls[index].get('kitd_unique_id')?.setValue('');
                            formArrayname?.controls[index]?.patchValue({
                                'kitd_unique_id': '',
                                'first_name': '',
                                'gender': '',
                                'aadhar_number': '',
                                'present_Age': '',
                                'official_detail_id': ''
                            })
                        }
                        else {
                            formArrayname?.controls[index]?.patchValue({
                                'first_name': coachDetails.name,
                                'gender': coachDetails.gender,
                                'aadhar_number': coachDetails.aadhar_number,
                                'present_Age': coachDetails.present_Age,
                                'official_detail_id': coachDetails.official_detail_id
                            })
                            this.CheckCategoryAndPopulateArr(category, coachDetails.name, coachDetails.official_detail_id);
                        }
                        this._changeRef.detectChanges();
                    }, error: (err) => { }
                })
            }
        }
    }




    designationArrFirstSection: Array<any> = [];

    categoryChange(event: any, index: number, formArrayName: any, formArray: any, data: any) {

        formArray.controls[index].get('Designation_Id')?.setValue('')
        this.CompositionOptions(event.target.value, index);

        this.secondCheckCategoryAndRemoveElement(data.value);
        formArray?.controls[index]?.patchValue({
            'kitd_unique_id': '',
            'first_name': '',
            'gender': '',
            'aadhar_number': '',
            'present_Age': '',
            'official_detail_id': ''
        })
    }
    CompositionOptions(categoryArray: any, index: number) {
        if (categoryArray == 'Coach')
            this.designationArrFirstSection[index] = this.coachAndSupport.filter(element => { return (element.type == categoryArray) ? element : '' })
        if (categoryArray == 'Support Staff')
            this.designationArrFirstSection[index] = this.coachAndSupport.filter(element => { return (element.type == categoryArray) ? element : '' })
    }

    CheckCategoryAndPopulateArr(category: string, name: string, official_id: number) {
        if (category == "Coach") this.listOfCoaches = [...this.listOfCoaches, { id: official_id, name: name }];
        if (category == "Support Staff") this.listOfSupportStaff = [...this.listOfSupportStaff, { id: official_id, name: name }];
    }

    CheckCategoryAndRemoveElement(data: IFeCoachAndSupportStaff) {
        if (data.category === "Coach") {
            let filterArr = this.listOfCoaches.filter(a => a.id !== data.official_detail_id);
            this.listOfCoaches = [...filterArr];
            for (let i = 0; i < this.TeamMappingFormArray.length; ++i) {
                let coachId: Array<number> = this.TeamMappingFormArray?.controls[i]?.get('coach_Detail_Id')?.value;
                let filterArr = coachId.filter(t => t !== data.official_detail_id);
                this.TeamMappingFormArray?.controls[i].get('coach_Detail_Id')?.setValue(filterArr);
            }
        }
        if (data.category === "Support Staff") {
            let filterArr = this.listOfSupportStaff.filter(a => a.id !== data.official_detail_id);
            this.listOfSupportStaff = [...filterArr];
            for (let i = 0; i < this.TeamMappingFormArray.length; ++i) {
                let ssId: Array<number> = this.TeamMappingFormArray?.controls[i]?.get('support_Staff_Id')?.value;
                let filterArr = ssId.filter(t => t !== data.official_detail_id);
                this.TeamMappingFormArray?.controls[i].get('support_Staff_Id')?.setValue(filterArr);
            }
        }
    }

    secondCheckCategoryAndRemoveElement(data: IFeCoachAndSupportStaff) {
        if (data.category === "Support Staff") {
            let filterArr = this.listOfCoaches.filter(a => a.id !== data.official_detail_id);
            this.listOfCoaches = [...filterArr];
            for (let i = 0; i < this.TeamMappingFormArray.length; ++i) {
                let coachId: Array<number> = this.TeamMappingFormArray?.controls[i]?.get('coach_Detail_Id')?.value;
                let filterArr = coachId.filter(t => t !== data.official_detail_id);
                this.TeamMappingFormArray?.controls[i].get('coach_Detail_Id')?.setValue(filterArr);
            }
        }
        if (data.category === "Coach") {
            let filterArr = this.listOfSupportStaff.filter(a => a.id !== data.official_detail_id);
            this.listOfSupportStaff = [...filterArr];
            for (let i = 0; i < this.TeamMappingFormArray.length; ++i) {
                let ssId: Array<number> = this.TeamMappingFormArray?.controls[i]?.get('support_Staff_Id')?.value;
                let filterArr = ssId.filter(t => t !== data.official_detail_id);
                this.TeamMappingFormArray?.controls[i].get('support_Staff_Id')?.setValue(filterArr);
            }
        }
    }

    SelectedDate(formArrayControls: FormArray, index: number, FromDateControl: string, ToDateControl: string) { FinYearDateValidation(formArrayControls, index, FromDateControl, ToDateControl); }
    get DatesOfCompetetionDFMin() { return `${this.proposalRouteData.year}-04-01` }
    get DatesOfCompetetionDFMax() { return `${+this.proposalRouteData.year! + 1}-03-31` }
    get DatesOfCompetetionDTMin() { return `${this.proposalRouteData.year}-04-01` }
    get DatesOfCompetetionDTMax() { return `${+this.proposalRouteData.year! + 1}-03-31` }

    NavigateToOtherSection(section: number) { this._feService.NavigateToFeSection(this.proposalEncodedRouteData, section); }

    AddFEPlayerDetails(data?: IFePlayerDetail, index?: number): FormGroup {
        this.InputKITDPlayer(data?.kitd_unique_id, this.PlayerDetailsFormArray, index, 'PlayerDetails')
        return this._fb.nonNullable.group({
            id: [data?.id || 0],
            proposal_Id: [data?.proposal_Id || this.proposalRouteData.Proposal_Id],
            player_detail_id: [data?.player_detail_id || ''],
            kitd_unique_id: [data?.kitd_unique_id, Validators.required],
            first_name: [data?.first_name],
            gender: [data?.gender],
            aadhar_number: [data?.aadhar_number],
            present_Age: [data?.present_Age],
            calender_Year: [data?.calender_Year, Validators.compose([Validators.required, Validators.pattern(/^[12][0-9]{3}$/)])],
            rank_In_India: [data?.rank_In_India, Validators.compose([Validators.required, CustomNumericValidator(2)])],
            rank_In_World: [data?.rank_In_World, Validators.compose([Validators.required, CustomNumericValidator(2)])],
            from_Date: [this._common.ConvertStringToCalendarDateFormat(data?.from_Date) || '', Validators.required],
            to_Date: [this._common.ConvertStringToCalendarDateFormat(data?.To_Date) || '', Validators.required],
            target_Conclusion_Competition: [data?.target_Conclusion_Competition, Validators.required],
            sponsorship: [data?.sponsorship || '', Validators.required],
            agency: [data?.agency || '', Validators.required],
            no_foreign_Visit_Gov_Fund: [data?.no_foreign_Visit_Gov_Fund, Validators.compose([Validators.required, CustomNumericValidator(2)])],
            no_foreign_Visit_All_Other: [data?.no_foreign_Visit_All_Other, Validators.compose([Validators.required, CustomNumericValidator(2)])],
            batch_Range: [data?.batch_Range || ''],
            event_Category: [data?.Event_Category || '', Validators.required],
            event_Group: [data?.Event_Group || '', Validators.required]
        })
    }

    AddFEHighRankingPlayer(data?: IFeHighRankingPlayer, index?: any): FormGroup {
        this.InputKITDPlayer(data?.kitd_unique_id, this.HighRankingPlayerFormArray, index, 'HighRankingPlayer')
        return this._fb.group({
            id: [data?.id || 0],
            proposal_Id: [data?.proposal_Id || this.proposalRouteData.Proposal_Id],
            player_detail_id: [data?.player_detail_id || ''],
            first_name: [data?.first_name],
            gender: [data?.gender],
            aadhar_number: [data?.aadhar_number || ''],
            present_Age: [data?.present_Age],
            kitd_unique_id: [data?.kitd_unique_id, Validators.required],
            calender_Year: [data?.calender_Year, Validators.compose([Validators.required, Validators.pattern(/^[12][0-9]{3}$/)])],
            rank_In_India: [data?.rank_In_India, Validators.compose([Validators.required, Validators.pattern(/^[\d]{0,2}$/)])],
            rank_In_World: [data?.rank_In_World, Validators.compose([Validators.required, Validators.pattern(/^[\d]{0,2}$/)])],
            reason_Not_Including: [data?.reason_Not_Including, Validators.required],
            comments: [data?.comments || '']
        })
    }

    AddFECoachAndSupportStaff(data?: IFeCoachAndSupportStaff, index?: any): FormGroup {
        this.CompositionOptions(data?.category,index)
        this.InputKITDCoachSupp(data?.kitd_unique_id, this.CoachAndSupportStaffFormArray, index, data?.category)
        return this._fb.group({
            id: [data?.id || 0],
            proposal_Id: [data?.proposal_Id || this.proposalRouteData.Proposal_Id],
            official_detail_id: [data?.official_detail_id],
            first_name: [data?.first_name],
            gender: [data?.gender],
            aadhar_number: [data?.aadhar_number],
            present_Age: [data?.present_Age],
            kitd_unique_id: [data?.kitd_unique_id, Validators.required],
            category: [data?.category || "", Validators.required],
            Designation_Id: [data?.Designation_Id || '', Validators.compose([Validators.required])],
            from_Date: [this._common.ConvertStringToCalendarDateFormat(data?.from_Date) || '', Validators.required],
            tO_DATE: [this._common.ConvertStringToCalendarDateFormat(data?.to_DATE) || '', Validators.required],
            working_Players: [data?.working_Players || '', Validators.compose([Validators.required, Validators.pattern(/^[\d]{0,4}$/)])],
            comments: [data?.comments || '', Validators.required],
            batch_Range: [data?.batch_Range || ''],
            sponsorship: [data?.sponsorship || '', Validators.required]
        })
    }

    AddFETeamMapping(userId: number, roleId: number, data?: IFeTeamMapping): FormGroup {
        return this._fb.group({
            id: [data?.id || 0],
            proposal_Id: [data?.proposal_Id || this.proposalRouteData.Proposal_Id],
            player_detail_id: [data?.player_detail_id || ''],
            coach_Detail_Id: [this._common.ConvertStringToArrayOfInt(data?.coach_Detail_Id) || '', Validators.required],
            support_Staff_Id: [this._common.ConvertStringToArrayOfInt(data?.support_Staff_Id) || '', Validators.required],
            comments: [data?.comments || ''],
            player_name: [data?.player_name],
            coach_name: [data?.coach_name],
            ss_name: [data?.ss_name],
            submitted_By: [data?.submitted_By || userId],
            role_Id: [data?.role_Id || roleId],
        })
    }
}