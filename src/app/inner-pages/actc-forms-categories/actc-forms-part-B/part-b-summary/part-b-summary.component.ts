import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { StorageService } from 'src/app/_common/services/storage.service';
import { map, Observable, tap } from 'rxjs';
import { DoActcService } from 'src/app/_common/services/manage-actc/do-actc.service';
import { IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
@Component({
  selector: 'part-b-summary',
  templateUrl: './part-b-summary.component.html',
  styleUrls: ['./part-b-summary.component.scss']
})
export class PartBSummaryComponent {
  constructor(private _doActcService: DoActcService,
    private _localStorage: StorageService) { }

  userData!: IUserCredentials;
  presentYear: any;
  summaryData: any
  totalSeniorCount: any = 0
  @Input() ACTCRouteData!: IRouteDataFromManageACTC

  ngOnInit(): void {
    this.userData = this.GetUserDetail();
    this.presentYear = new Date().getFullYear()
    this.Get_NSFSummary_Data()
  }


  GetUserDetail() {
    return this._localStorage.GetUserAllCredentials()
  }


  nsf_SummaryData$: Observable<any> = new Observable()
  Get_NSFSummary_Data() {
    this.nsf_SummaryData$ = this._doActcService.Get_NSFProposedSummary(this.ACTCRouteData.actC_Id).pipe(tap(x => {
      this.summaryData = x
      this.summaryData.forEach((element: any) => {
        this.totalSeniorCount = this.totalSeniorCount + element.senior
      })
    })
    )
  }

  ngOnDestroy(): void {

  }
}
