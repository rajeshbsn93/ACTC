import { ChangeDetectionStrategy, Component, ElementRef, EventEmitter, Input, OnDestroy, Output, ViewChild } from '@angular/core';
import { map, Observable, tap , takeUntil, Subject } from 'rxjs';
import { DoActcService } from 'src/app/_common/services/manage-actc/do-actc.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { INSFInfo } from '../../manage-actc-list/manage-actc-list.component';
import { exportExcel } from 'src/app/_common/utilities/actc-forms.util'
import { IUserCredentials } from 'src/app/_common/interface/common.interface';

@Component({
  selector: 'kra-milestones',
  templateUrl: './kra-milestones.component.html',
  styleUrls: ['./kra-milestones.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KraMilestonesComponent implements OnDestroy{
  
  @Input() userData!: IUserCredentials;
  @Input() year:any;
  @Input() routeData!:INSFInfo;
  @ViewChild('tableDataExporter') tableDataExporter!: ElementRef

  presentYear:number = new Date().getFullYear();

  btns = [
    {
      name:"SENIOR",
      id:1
    },
    {
      name:"JUNIOR",
      id:2
    },
  ]

  constructor(private _actcDO:DoActcService,private _localStorage: StorageService) { } 

  ngOnInit(){
    this.presentYear = this.year
    this.userData = this._localStorage.GetUserAllCredentials();
    this.GetData(this.kraType);
  }

  ngOnDestroy(): void {
    this.unsubscribe.unsubscribe
  }

  kraType = 1
  Toggle(category:number){
    this.kraType = category
    this.GetData(this.kraType)
  }

  nextPreSection(type:string){
    if (type == 'next' && this.kraType < 2) this.Toggle(this.kraType + 1)
    if (type == 'previous' && this.kraType > 1) this.Toggle(this.kraType - 1)
  }

  kraMilestonesList$:Observable<any> = new Observable();
  completeData$:Observable<any> = new Observable();
  formData:any
  unsubscribe:Subject<any> = new Subject()
  GetData(category:number){
    this.kraMilestonesList$ = this._actcDO.GetKRA_Milestones(this.year,this.routeData.sport_detail_id,category, this.routeData.actC_Id).pipe(
      map(response => {
        this.formData = [...response]
        return response
      }),
      tap( (res:any) => {console.log(res)}),
      takeUntil(this.unsubscribe)
    )
  }

  @Output() dataFromChild:EventEmitter<any> = new EventEmitter()
  GoToPreviousSection(section:number){
    this.dataFromChild.emit(section)
  }
  GoToNextSection(){
    console.log("btn is clicked")
    this.dataFromChild.emit(5)
  }

  downloadExcel(){
    let tableType:string
    (this.kraType==1)?tableType = 'KRA_Milestones_Senior':tableType='KRA_Milestones_Junior'
    exportExcel(this.tableDataExporter.nativeElement,tableType);
  }

}
