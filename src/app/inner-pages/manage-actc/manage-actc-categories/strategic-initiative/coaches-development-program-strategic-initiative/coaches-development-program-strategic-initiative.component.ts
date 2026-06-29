import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { map, Observable, Subject, takeUntil } from 'rxjs';
import { DoActcService } from 'src/app/_common/services/manage-actc/do-actc.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { INSFInfo } from '../../../manage-actc-list/manage-actc-list.component';
import { Submit_ACTC_for_DoComponent } from 'src/app/_common/modal-windows/submit_ACTC_for_Do/submit_ACTC_for_Do.component'
import { Submit_ACTC_for_SDOComponent } from 'src/app/_common/modal-windows/submit_ACTC_for_SDO/submit_ACTC_for_SDO.component'
import { exportExcel } from 'src/app/_common/utilities/actc-forms.util'

@Component({
  selector: 'coaches-development-program-strategic-initiative',
  templateUrl: './coaches-development-program-strategic-initiative.component.html',
  styleUrls: ['./coaches-development-program-strategic-initiative.component.scss'],
})
export class CoachesDevelopmentProgramComponent implements OnInit {
  @Input() year: any
  @Input() isEditable!: boolean;
  @Input() routeData!: INSFInfo

  constructor(private modalService: NgbModal, private _localStorage: StorageService, private _ACTCDOservice: DoActcService) { }

  userDetail: any;
  do_sdo_developmentPlanForCoach$: Observable<any> = new Observable()
  do_sdo_developmentPlanForReferee$: Observable<any> = new Observable()
  unsubscribe: Subject<any> = new Subject;
  navLinkBtns = [
    { name: "SECTION 1", id: 1 },
    { name: "SECTION 2", id: 2 },
  ];
  section: number = 1;
  unsubscribeSubject: Subject<any> = new Subject();
  Loader: boolean = false;

  ngOnInit(): void {
    this.userDetail = this._localStorage.GetUserAllCredentials();
    this.GetSectionFirst();
  }

  toggleTabContent(data: any) {
    if (data !== this.section) {
      this.section = data
      this.unsubscribeSubject.unsubscribe
      if (data == 1) this.GetSectionFirst()
      if (data == 2) this.GetSectionSecond()
    }
  }

  ToggleNextPreTemplate(type: string) {
    if (type == 'next' && this.section < 2) this.toggleTabContent(this.section + 1)
    if (type == 'previous' && this.section > 1) this.toggleTabContent(this.section - 1)
  }
  GetSectionFirst() {
    this.do_sdo_developmentPlanForCoach$ = this._ACTCDOservice.Get_Development_Plan(this.year, this.routeData.sport_detail_id, "Coach", this.routeData.actC_Id).pipe(
      map(res => {
        return res
      }),
      takeUntil(this.unsubscribeSubject)
    )
  }
  GetSectionSecond() {
    this.do_sdo_developmentPlanForReferee$ = this._ACTCDOservice.Get_Development_Plan(this.year, this.routeData.sport_detail_id, "Refree", this.routeData.actC_Id).pipe(
      map(res => {
        return res
      }),
      takeUntil(this.unsubscribeSubject)
    )
  }

  openModal() {
    if (this.userDetail.role_id == 106) {
      const modalRef = this.modalService.open(Submit_ACTC_for_DoComponent, { size: 'lg', centered: true, backdrop: 'static' });
      modalRef.componentInstance.year = this.year
      modalRef.componentInstance.routeData = this.routeData
    }
    if (this.userDetail.role_id == 47) {
      const modalRef = this.modalService.open(Submit_ACTC_for_SDOComponent, { size: 'lg', centered: true, backdrop: 'static' });
      modalRef.componentInstance.year = this.year;
      modalRef.componentInstance.routeData = this.routeData;
    }
  }

  @ViewChild('tableDataExporter') tableDataExporter!: ElementRef;
  downloadExcel() {
    let fileName: string = 'COACH DEVELOPMENT PLAN'
    if (this.section == 1) fileName = 'COACH DEVELOPMENT PLAN'
    if (this.section == 2) fileName = 'REFEREE & JUDGES DEVELOPMENT PLAN'

    exportExcel(this.tableDataExporter.nativeElement, fileName);
  }

  ngOnDestroy() {
    this.modalService.dismissAll();
    this.unsubscribe.next(1)
    this.unsubscribe.complete()
  }
}
