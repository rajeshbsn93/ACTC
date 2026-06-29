import { IterableDiffers, Renderer2, inject } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { EMPTY, Observable, Subject, concat, concatMap, defer, distinctUntilChanged, iif, map, startWith, takeUntil, tap } from "rxjs";
import { IProposalRouteData } from "src/app/_common/interface/common.interface";
import { CoachSupportStaffDD, IndividialNccPlayerDetail, IndividualNccCoachAndSupportStaff, IndividualNccHighRankingPlayer, IndividualNccTeamMapping } from "src/app/_common/interface/individuals/ncc.interface";
import { CommonFormsService } from "src/app/_common/services/actc-forms-service/common-forms.service";
import { AlertService } from "src/app/_common/services/alert.service";
import { ProposalListState } from "src/app/inner-pages/proposal-list/proposal-list.state";
import { NccService } from "src/app/_common/services/individuals/ncc.service";
import { AddFormGroupToFormArray, RemoveFormGroupFromFormArray } from "src/app/_common/services/manage-actc/common.service";
import { StorageService } from "src/app/_common/services/storage.service";
import { CustomAlphanumericValidator, CustomNumericValidator } from "src/app/_common/validators/basic.validators";

export class Ncc02FormControls {

    protected _fb = inject(FormBuilder);
    protected _common = inject(CommonFormsService);
    protected _localStorage = inject(StorageService);
    protected _ncc = inject(NccService);
    protected _individualState = inject(ProposalListState);
    protected _alert = inject(AlertService);
    protected _renderer = inject(Renderer2);
    protected _itertableDiff = inject(IterableDiffers);
    protected ngUnsubscribe:Subject<unknown> = new Subject()
    protected eventCategoryDD:Array<string> = ["Senior","Junior","Para","Sub-junior"];

    ncc02Form!: FormGroup;
    userId!: string | number;
    roleId!: number;
    proposalRouteData:Partial<IProposalRouteData> = {}
    proposalEncodedRouteData:any


    AddInputFields() {
        return this._fb.group(<Pick<Ncc02Form,KI_Ncc02Form>>{
            playerDetails: this._fb.array([]),
            highRankingPlayer: this._fb.array([]),
            coachSupportStaff: this._fb.array([]),
            teamMapping: this._fb.array([]),
        })
    }

    getplayerInfo$ = (userId:string|number , nsrsId:string|number):Observable<any> => {
        return defer(() => {
            
            return this._common.GetPlayerInfo(userId, nsrsId);
        })
    }

    getCoachAndSSInfo$ = (userId:string|number,nsrsId:string|number,category:string):Observable<any> => {
        return defer( () => {
            
            return this._common.GetCoachSupportStaffInfo(userId,nsrsId,category);
        })
    }

    NsrsIdforPlayerInputField(formArr: FormArray, formCtrlName?: string, type?:string,time:number = 1) {

        formArr.controls.forEach((controls, formGroupIndex) => {
            controls.get(formCtrlName!)?.valueChanges.pipe(
                // concatMap( val => {
                //     if(time === 1){
                //         return val?.length === 10 ? this.getplayerInfo$(this.userId,val) : '';
                //     }else{
                //         return '';
                //     }
                // }),
                concatMap(val => iif( () => val?.length === 10 ,this.getplayerInfo$(this.userId,val),EMPTY)),
                map((response) => {
                    let result = {
                        data: response,
                        index: formGroupIndex,
                        formArrayName: formArr
                    }
                    return result;
                }),
                takeUntil(this.ngUnsubscribe),
            ).subscribe({
                next: (resp) => {
                    
                    if(resp.data.length !== 0)

                    for(let data of resp.data){
                        if(type === 'players')this.IndividualNCCTeamMapping[resp.index]?.patchValue({
                            player_detail_id:data.player_detail_id.toString()
                        })
                        
                        formArr.controls[resp.index]?.patchValue(<Partial<IndividialNccPlayerDetail>>{
                            "first_name": data.name,
                            "aadhar_number": data.aadhar_number,
                            "gender": data.gender,
                            "Present_Age": data.present_Age,
                            "player_detail_id": data.player_detail_id
                        })
                    }else{
                        this._alert.ShowWarning("No user Found", 0, "Please Enter A Valid NSRS ID", true, "OK")
                        formArr.controls[resp.index]?.patchValue(<Partial<IndividialNccPlayerDetail>>{
                            "first_name": '',
                            "aadhar_number": '',
                            "gender": '',
                            "Present_Age": 0,
                            "player_detail_id": 0
                        })
                    }
                },
                error: (err) => {
                    
                }
            })
        });
    }

    NsrsIdForCoachInputField(formArr:FormArray,formCtrlName?:string,time:number = 1){
        formArr.controls.forEach( (controls,formGroupIndex) => {
            let userType = '';
            controls.get(formCtrlName!)?.valueChanges.pipe(
                tap(r => { userType = formArr.controls[formGroupIndex].get("Category")?.value}),
                // concatMap( val => {
                //     if(time === 1){
                //         return val?.length === 10 ? this.getCoachAndSSInfo$(this.userId,val,userType) : '';
                //     }else{
                //         return '';
                //     }
                // }),
                concatMap(val => iif( () => val?.length === 10 ,this.getCoachAndSSInfo$(this.userId,val,userType),EMPTY)),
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
                        for(let data of resp.data){
                            console.log(data);
                            this.CheckCategoryAndPopulateArr(userType,data.name,data.official_detail_id);
                            formArr.controls[resp.index]?.patchValue({
                                "first_name": data.name.split('').join(''),
                                "aadhar_number": data.aadhar_number,
                                "gender": data.gender,
                                "Present_Age": data.present_Age,
                                "player_detail_id": data.player_detail_id,
                                "official_detail_id": data.official_detail_id,
                            });
                        }
                    } else {
                        this._alert.ShowWarning("No user Found", 0, "Please Enter A Valid NSRS ID", true, "OK");
                        formArr.controls[resp.index]?.patchValue(<Partial<IndividualNccCoachAndSupportStaff>>{
                            "first_name": "",
                            "aadhar_number": "",
                            "gender": "",
                            "Present_Age": 0,
                            "player_detail_id": 0
                        })   
                    }
                }
            })
        })
    }

    NavigateToOtherSection(section: number) {
        this._ncc.NavigateToNccSection(this.proposalEncodedRouteData, section);
    }

    AddArrayFormControls(array: Array<unknown>, formArr: FormArray, fn: Function) {
        array.forEach(ele => {
            formArr.push(fn(ele));
        })
    }

    AddNewEmptyField(formArr: FormArray, fn: FormGroup, formCtrlName?:string,formArrayName?:string,type?:string) {
        AddFormGroupToFormArray(formArr,fn);
        this.ChangeDetectorForPlayerCoachSsInputFields(formArr,formCtrlName!,type!);
        if(formArrayName === 'playerDetails')this.GetIndividualNCCTeamMappingFormArray.push(this.GetIndividualNCCTeamMapping());
    }

    listOfCoaches:Array<CoachSupportStaffDD> = []
    listOfSupportStaff:Array<CoachSupportStaffDD> = []

    CheckCategoryAndPopulateArr(category:string,name:string,official_id:number){
        if(category == "Coach")this.listOfCoaches = [...this.listOfCoaches,{id:official_id,name:name}];
        if(category == "Support Staff")this.listOfSupportStaff = [...this.listOfSupportStaff,{id:official_id,name:name}];
    }

    CheckCategoryAndRemoveElement(data:IndividualNccCoachAndSupportStaff){
        if(data.Category === "Coach") {
            let filterArr = this.listOfCoaches.filter( a => a.id !== data.official_detail_id);
            this.listOfCoaches = [...filterArr];

            for(let a=0 ; a < this.IndividualNCCTeamMapping.length; ++a){
            let coachId:Array<number> = this.IndividualNCCTeamMapping[a]?.get('Coach_Detail_Id')?.value;
            
            let filterArr = coachId.filter( t => t !== data.official_detail_id);
            this.IndividualNCCTeamMapping[a].get('Coach_Detail_Id')?.setValue(filterArr);            
            }
        }
        if(data.Category === "Support Staff") {
            let filterArr = this.listOfSupportStaff.filter( a => a.id !== data.official_detail_id);
            this.listOfSupportStaff = [...filterArr];

            for(let a=0 ; a < this.IndividualNCCTeamMapping.length; ++a){
            let ssId:Array<number> = this.IndividualNCCTeamMapping[a]?.get('Support_Staff_Id')?.value;
            
            let filterArr = ssId.filter( t => t !== data.official_detail_id);
            this.IndividualNCCTeamMapping[a].get('Support_Staff_Id')?.setValue(filterArr);            
            }
        }
    }

    private ChangeDetectorForPlayerCoachSsInputFields(formArr:FormArray,formCtrlName:string,type:string){
        if(type === 'players' || type === 'highRankingplayers')this.NsrsIdforPlayerInputField(formArr,formCtrlName,type);
        if(type === 'coachSS')this.NsrsIdForCoachInputField(this.CoachAndSupportStaffFormArray,formCtrlName);
    }

    RemoveRow(formArray: FormArray, index: number,formArrayName?:string) {
        formArray.removeAt(index)
        if(formArrayName === 'playerDetails')this.GetIndividualNCCTeamMappingFormArray.removeAt(index);
    }

    RemoveCoachAndSS(formArray: FormArray, index: number,formData:any){
        RemoveFormGroupFromFormArray(formArray,index);
        this.CheckCategoryAndRemoveElement(formData.value);
    }

    get PlayerDetailsFormArray() { return <FormArray>this.ncc02Form.controls['playerDetails'];}
    get PlayerDetailsControls() { return this.PlayerDetailsFormArray.controls;}

    get CoachAndSupportStaffFormArray() { return <FormArray>this.ncc02Form.controls['coachSupportStaff'];}
    get CoachAndSupportStaffControls() { return this.CoachAndSupportStaffFormArray.controls;}

    get HighRankingPlayerFormArray() { return <FormArray>this.ncc02Form.controls['highRankingPlayer']; }
    get HighRankingPlayerControls() { return this.HighRankingPlayerFormArray.controls; }

    get GetIndividualNCCTeamMappingFormArray() { return <FormArray>this.ncc02Form.controls['teamMapping']; }
    get IndividualNCCTeamMapping() { return this.GetIndividualNCCTeamMappingFormArray.controls; }

    GetIndividialNCCPlayerDetails(data?: IndividialNccPlayerDetail | undefined): FormGroup {
        return this._fb.nonNullable.group({
            Id: [data?.Id || 0],
            Proposal_Id: [data?.Proposal_Id || this.proposalRouteData.Proposal_Id],
            player_detail_id: [data?.player_detail_id],
            first_name: [data?.first_name],
            gender: [data?.gender],
            aadhar_number: [data?.aadhar_number],
            Present_Age: [data?.Present_Age],
            Event_Category: [data?.Event_Category || ''],
            Event_Group: [data?.Event_Group || '' , Validators.compose([Validators.required,CustomAlphanumericValidator(100)]) ],
            Calender_Year: [data?.Calender_Year , Validators.compose([Validators.required,CustomNumericValidator(4)]) ],
            Rank_In_India: [data?.Rank_In_India, Validators.compose([Validators.required,CustomNumericValidator(2)]) ],
            Rank_In_World: [data?.Rank_In_World , Validators.compose([Validators.required,CustomNumericValidator(2)]) ],
            From_Date: [this._common.ConvertStringToCalendarDateFormat(data?.From_Date) , Validators.compose([Validators.required])],
            TO_DATE: [this._common.ConvertStringToCalendarDateFormat(data?.TO_DATE) , Validators.compose([Validators.required])],
            Batch_Range: [data?.Batch_Range || ""],
            kitd_unique_id: [data?.kitd_unique_id, Validators.compose([ Validators.required,CustomAlphanumericValidator(6) ]) ],
            Target_Conclusion_Competition: [data?.Target_Conclusion_Competition, Validators.compose([Validators.required,CustomAlphanumericValidator(100)])],
        });
    }

    GetIndividualNCCHighRankingPlayer(data?: IndividualNccHighRankingPlayer): FormGroup {
        return this._fb.group({
            Id: new FormControl(data?.Id || 0),
            Proposal_Id: new FormControl(data?.Proposal_Id || this.proposalRouteData.Proposal_Id),
            player_detail_id: new FormControl(data?.player_detail_id),
            first_name: new FormControl(data?.first_name),
            gender: new FormControl(data?.gender),
            aadhar_number: new FormControl(data?.aadhar_number),
            Present_Age: new FormControl(data?.Present_Age),
            Calender_Year: [data?.Calender_Year, Validators.compose([Validators.required,CustomNumericValidator(4)])],
            Rank_In_India: new FormControl(data?.Rank_In_India , Validators.compose([Validators.required,CustomNumericValidator(2)])),
            Rank_In_World: new FormControl(data?.Rank_In_World , Validators.compose([Validators.required,CustomNumericValidator(2)])),
            Reason_Not_Including: new FormControl(data?.Reason_Not_Including , Validators.compose([Validators.required,CustomAlphanumericValidator(100)]) ),
            kitd_unique_id: new FormControl(data?.kitd_unique_id)
        })
    }

    GetIndividualNCCCoachAndSupportStaff(data?: IndividualNccCoachAndSupportStaff): FormGroup {
        return this._fb.nonNullable.group({
            Id: new FormControl(data?.Id || 0),
            Proposal_Id: new FormControl(data?.Proposal_Id || this.proposalRouteData.Proposal_Id),
            official_detail_id: new FormControl(data?.official_detail_id),
            first_name: new FormControl(data?.first_name || ''),
            gender: new FormControl(data?.gender || ''),
            aadhar_number: new FormControl(data?.aadhar_number || ''),
            Present_Age: new FormControl(data?.Present_Age || ''),
            Category: new FormControl(data?.Category || ''),
            From_Date: [this._common.ConvertStringToCalendarDateFormat(data?.From_Date),Validators.compose([Validators.required])],
            TO_DATE: [this._common.ConvertStringToCalendarDateFormat(data?.TO_DATE),Validators.compose([Validators.required])],
            Working_Players: new FormControl(data?.Working_Players || '', Validators.compose([Validators.required,CustomNumericValidator(4)]) ),
            Comments: new FormControl(data?.Comments || '', Validators.compose([Validators.required,CustomAlphanumericValidator(100)]) ),
            Batch_Range: new FormControl(data?.Batch_Range || ""),
            kitd_unique_id: new FormControl(data?.kitd_unique_id || '')

        })
    }

    GetIndividualNCCTeamMapping(data?: IndividualNccTeamMapping): FormGroup {
        return this._fb.nonNullable.group({
            Id: new FormControl(data?.Id || 0),
            Proposal_Id: new FormControl(data?.Proposal_Id || this.proposalRouteData.Proposal_Id),
            player_detail_id: new FormControl(data?.player_detail_id),
            player_name: new FormControl(data?.player_name || ''),
            Coach_Detail_Id: [this._common.ConvertStringToArrayOfInt(data?.Coach_Detail_Id)],
            coach_name: new FormControl(data?.coach_name || ''),
            Support_Staff_Id: [this._common.ConvertStringToArrayOfInt(data?.Support_Staff_Id)],
            ss_name: new FormControl(data?.ss_name || ''),
            Comments: new FormControl(data?.Comments || ''),
            Submitted_By: new FormControl(data?.Submitted_By || this.userId),
            Role_Id: new FormControl(data?.Role_Id || this.roleId),
        })
    }

}

export type KI_Ncc02Form = keyof Ncc02Form;
export interface Ncc02Form {
    playerDetails: FormArray,
    highRankingPlayer: FormArray,
    coachSupportStaff: FormArray,
    teamMapping: FormArray
}

export type KI_Response<T> = keyof DataResponse<T>
export interface DataResponse<T>{
    data: T,
    index: number,
    formArrayName: FormArray
}

export interface CoachSsDD {
  id: number
  name: string
}




