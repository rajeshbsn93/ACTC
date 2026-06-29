import { Component, Input, OnInit } from '@angular/core';
import { map, Observable, of } from 'rxjs';
import { IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
import { DoActcService } from 'src/app/_common/services/manage-actc/do-actc.service';
import { StorageService } from 'src/app/_common/services/storage.service';
@Component({
  selector: 'part-d-summary',
  templateUrl: './part-d-summary.component.html',
  styleUrls: ['./part-d-summary.component.css']
})
export class PartDSummaryComponent implements OnInit {

  @Input() ACTCRouteData!:IRouteDataFromManageACTC;
  presentYear:any 
  constructor(private _localStorage:StorageService,private _actcDO:DoActcService,) { 
    this.GetUserDetail()
  }

  ngOnInit(): void {
    this.presentYear = this.ACTCRouteData.actionYear;
    this.GetData()
  }

  userData!:IUserCredentials
  GetUserDetail() {
    this.userData = this._localStorage.GetUserAllCredentials()
  }

  getFormData$:Observable<any> = new Observable()
  seniorTotalSum:any
  juniorTotalSum:any
  GetData(){
    this.getFormData$ = this._actcDO.Get_NSFProposedSummary(this.ACTCRouteData.actC_Id).pipe(
      map( (response) => {
        this.seniorTotalSum = response.map( res => res.senior).reduce((accumulator,currentvalue) => {
          return accumulator + currentvalue
        },0)
        this.juniorTotalSum = response.map( res => res.junior).reduce( (accumulator ,currentvalue) => {
          return accumulator + currentvalue
        },0)
        return response
      })
    )
  }

}
