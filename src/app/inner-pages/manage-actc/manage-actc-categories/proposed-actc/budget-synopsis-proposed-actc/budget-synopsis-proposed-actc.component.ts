import { ChangeDetectionStrategy, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { map, Observable } from 'rxjs';
import { DoActcService } from 'src/app/_common/services/manage-actc/do-actc.service';
import { INSFInfo } from '../../../manage-actc-list/manage-actc-list.component';
import { exportExcel } from 'src/app/_common/utilities/actc-forms.util'
import { IUserCredentials } from 'src/app/_common/interface/common.interface';

@Component({
  selector: 'budget-synopsis-proposed-actc',
  templateUrl: './budget-synopsis-proposed-actc.component.html',
  styleUrls: ['./budget-synopsis-proposed-actc.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BudgetSynopsisComponent implements OnInit{
  
  @Input() userData!: IUserCredentials
  @Input() routeData!:INSFInfo
  @Input() year: any
  @Input() isEditable!: boolean;
  @ViewChild('tableDataExporter') tableDataExporter!: ElementRef

  constructor(private _actcDO:DoActcService){
  }

  presentYear = new Date().getFullYear()
  
  ngOnInit(): void {
    this.presentYear = this.year
    this.GetData()
  }
  
  getFormData$:Observable<any> = new Observable()
  seniorTotalSum:any
  DO_SeniorTotalSum:any
  juniorTotalSum:any
  DO_JuniorTotalSum:any
  GetData(){
    this.getFormData$ = this._actcDO.Get_NSFProposedSummary(this.routeData.actC_Id).pipe(
      //send ACTC Id instead of this.routeData.sport_detail_id
      map( (response) => {
        console.log(response)
        if(response.length != 0){
          this.seniorTotalSum = response.map( res => res.senior).reduce((accumulator,currentvalue) => {
            return accumulator + currentvalue
          })
          this.juniorTotalSum = response.map( res => res.junior).reduce( (accumulator ,currentvalue) => {
            return accumulator + currentvalue
          })
          this.DO_SeniorTotalSum = response.map( res => res.DO_senior).reduce( (accumulator ,currentvalue) => {
            return accumulator + currentvalue
          })
          this.DO_JuniorTotalSum = response.map( res => res.DO_junior).reduce( (accumulator ,currentvalue) => {
            return accumulator + currentvalue
          })
          return response
        }else{
          return false
        }
      })
    )
  }
  
  downloadExcel(){
    exportExcel(this.tableDataExporter.nativeElement,'Budget_Synopsis');
  }
  
}
