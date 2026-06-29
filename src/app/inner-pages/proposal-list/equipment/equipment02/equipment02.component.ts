import { ChangeDetectionStrategy, Component, OnInit, OnDestroy, ChangeDetectorRef} from '@angular/core';
import { FormArray,FormGroup,FormBuilder, Validators } from '@angular/forms';
import { EquipmentService } from 'src/app/_common/services/individuals/equipment.service';
import { IUserCredentials } from 'src/app/_common/interface/common.interface';
import { AlertService } from 'src/app/_common/services/alert.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { Observable, Subject, map, takeUntil } from 'rxjs';
import { ProposalListState } from '../../proposal-list.state';
import { equipmentSectionTwoInterface } from 'src/app/_common/interface/individuals/equipment.interface';

@Component({
  selector: 'app-equipment02',
  templateUrl: './equipment02.component.html',
  styleUrls: ['./equipment02.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Equipment02Component  implements OnInit {
    Eq02Form! : FormGroup ;
    userDetail!: IUserCredentials;
    EqData1$: Observable<any> = new Observable();
    unsubscribe:Subject<any> = new Subject()
    EqDatapush: Array<equipmentSectionTwoInterface>= [];
    isEditable: any;
    proposalRouteData:any
    proposalEncodedRouteData: any;
  
  constructor(
    private _fb : FormBuilder,
    private _localStorage : StorageService,
    private _alert : AlertService,
    private _equipmentService : EquipmentService,
    private _ref :ChangeDetectorRef,
    private _dataSevice :ProposalListState
  ){
    
  }
  ngOnInit(): void {
    this._dataSevice.porposalRouteData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalRouteData = response);
    this._dataSevice.proposalEncodedData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalEncodedRouteData = response); 
    this.userDetail = this._localStorage.GetUserAllCredentials();
    this.Eq02Form = this.EqupmentFormTwo();
    this.getNeedAnanlysisData();
  }

  getNeedAnanlysisData() {
      this.EqData1$ = this._equipmentService.GetNeedAnalysisData(this.proposalRouteData.Proposal_Id,this.proposalRouteData.Individual_Id,this.userDetail.role_id).pipe(map((response: any) => {
         this.EqDatapush = response;
         this.isEditable = response[0]?.isEditable
          if (this.EqDatapush.length != 0) {
            this.EqDatapush.forEach((data: any, index: any) => {
              this.EquipmentformTwoArray.push(this.save_Equipment_Analysis(data));
            });
           this._ref.detectChanges()
          }
          if (!this.isEditable) this.Eq02Form.disable({ onlySelf: true });
          return response
    })) 
  }




  EqupmentFormTwo(){
    return this._fb.group({
      // eq_compltydone: [""],
      save_Equipment_Analysis:this._fb.array([]) 
    })
  }

  get EquipmentformTwoArray() { return this.Eq02Form.controls['save_Equipment_Analysis'] as FormArray}

  private save_Equipment_Analysis(data :any){
    return this._fb.group({
      id: [data?.id || 0],
      equipment_Name: [{value: data?.equipment_Name || '', disabled: true} ],
      item_Id: [data?.equipment_Id || "", Validators.compose([Validators.required])],
      procurement_center: [data?.procurement_center || "", Validators.compose([Validators.required])],
      procurement_type: [data?.procurement_type || "", Validators.compose([Validators.required])],
      procurement_justification: [data?.procurement_justification || "", Validators.compose([Validators.required])],
      qty: [data?.quantity || ""],
    })

  }

  OnSummit(form: any){
   let rawData = this.Eq02Form.getRawValue()
   if(!this.Eq02Form.valid){
  this.Eq02Form.markAllAsTouched();
  this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
   }else{
       this._equipmentService.PostEqFormTwoData(this.userDetail.user_id, this.proposalRouteData.Individual_Id,this.userDetail.role_id, rawData).subscribe({
         next: (response: any) => {
          console.log('response',response);
      
           if (response) {
             this._alert.ShowSuccess("Data Saved Successfully.");
             
             this.NavigateToOtherSection(3);
           }
           else this._alert.ShowWarning("Unable to save form.", 0, "Please try again.", true);
         },
          error: (err) => {}
       })
   }
 }
 NavigateToOtherSection(section: number) { this._equipmentService.NavigateToFeSection(this.proposalEncodedRouteData, section); }

}
