import { Component, Input, OnInit } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
import { DoActcService } from 'src/app/_common/services/manage-actc/do-actc.service';
import { StorageService } from 'src/app/_common/services/storage.service';

@Component({
  selector: 'app-part-c-summary',
  templateUrl: './part-c-summary.component.html',
  styleUrls: ['./part-c-summary.component.scss']
})
export class PartCSummaryComponent implements OnInit {
  constructor(private _doActcService:DoActcService,
    private _localStorage:StorageService) { }
  
  @Input() ACTCRouteData!: IRouteDataFromManageACTC;
  userData!:IUserCredentials;
  presentYear:any
  summaryData:any
  totalJuniorCount:any=0

  ngOnInit(): void {
    this.userData=this.GetUserDetail()
    this.Get_NSFSummary_Data()
  }

  GetUserDetail(){
    return this._localStorage.GetUserAllCredentials()
  }

  nsf_SummaryData$:Observable<any> =new Observable()
  Get_NSFSummary_Data(){
    this.nsf_SummaryData$=this._doActcService.Get_NSFProposedSummary(this.ACTCRouteData.actC_Id).pipe(tap(x=>{
      this.summaryData=x
      this.summaryData=this.summaryData.forEach((element:any)=>{
        this.totalJuniorCount=this.totalJuniorCount+element.junior
      })
    }))
  }

}
