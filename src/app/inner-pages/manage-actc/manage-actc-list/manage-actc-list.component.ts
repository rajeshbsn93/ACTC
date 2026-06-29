import { EncryptionService } from 'src/app/_common/services/encryption.service';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, map, Observable } from 'rxjs';
import { CommonFormsService, IGetACTCList } from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { environment2 } from 'src/environments/environment';
import { AlertService } from 'src/app/_common/services/alert.service';
import { ReleaseMomService } from 'src/app/_common/services/manage-actc/release-mom-service.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NsfDetailsComponent } from 'src/app/_common/modal-windows/nsf-details/nsf-details.component';
import Swal from 'sweetalert2';
import { FormsStateService } from 'src/app/_common/services/actc-forms-service/forms-state.service';
import { IRouteDataFromManageACTC } from 'src/app/_common/interface/common.interface';

@Component({
  selector: 'manage-actc-list',
  templateUrl: './manage-actc-list.component.html',
  styleUrls: ['./manage-actc-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ReleaseMomService]
})
export class ActcListComponent implements OnInit {
  dateArrays: Array<any> = []
  url = environment2.apiEndPoint;
  ActcStatus = ['Approved', 'Reject', 'Pending'];
  manageACTCList: any;
  @Output() dataFromChild: EventEmitter<any> = new EventEmitter()
  @Input() toggleView: unknown;
  userData: any;
  FilteredListData: Array<any> = [];
  SportsDiscplineArr: Array<any> = [];
  yearsArr: Array<any> = [];
  tableHeadings: Array<string> = ["NAME OF FEDERATION", "FINANCIAL YEARS", "PROPOSED BUDGET", "APPROVED BUDGET", "STATUS", "ACTION", "RELEASE MOM"]
  Loader: boolean = false;
  filterDataForm!: FormGroup;
  isEditable!: boolean

  constructor(private _commonApi: CommonFormsService, private _router: Router, private encrypt: EncryptionService,
    private _localStorage: StorageService, private _alert: AlertService, 
    private _fb: FormBuilder, private modalService: NgbModal,private _formState:FormsStateService) { }

  ngOnInit(): void {
    this.userData = this._localStorage.getUserData();
    console.log(this.userData);
    this.GetData();
    this.GetPreviousYears()
    this.filterDataForm = this.FilterDataForm()
  }

  GetPreviousYears() {
    for (let i = 0; i < 11; i++) {
      this.dateArrays.push(new Date().getFullYear() - i + " - " + ((new Date().getFullYear() - i + 1) % 100))
    }
  }

  checkForRole(data: INSFInfo) {
    console.log(data)
    if (this.userData.role_id == 1002) {
      this._commonApi.ACTCGetOfficialStatus(data.actC_Id).subscribe((NSFDetails: any) => {
        this.Loader = false
        if (NSFDetails.officialCount == 0) {
          let title: string = 'You have not filled NSF details yet';
          let text = 'Please fill and try again'
          this._alert.showConfirmation(title, text, 'Add +').then((result) => {
            if (result.isConfirmed) this.openNSFDetailsModal(data)
          })
        }
        else this.RouteToACTCForms(data, NSFDetails)
      })
    }
    else this.ToggleManageActcCategories(data);
  }

  RouteToACTCForms(data: INSFInfo, NSFDetails: any) {
    let ACTCRouteData:IRouteDataFromManageACTC = {
      actC_Id: Number(data.actC_Id),
      actionYear: Number(data.financialYear.split('-')[0]),
      federation_Id:Number(data.federation_Id)
    }
    let title: string = 'Are you sure you want to continue with current NSF details'
    let text = `your last NSF details was filled on ${this._commonApi.convertDateIntoString(NSFDetails.lastModifyDate)}`
    let addOrView: string
    (data.currentUser == 1002) ? addOrView = 'Add +' : addOrView = 'View'
    this._alert.showConfirmationAdd(title, text, 'Continue', addOrView).then((result) => {
      if (result.isConfirmed) this._router.navigate(['/actc-forms',this.encrypt.encryptionAES(JSON.stringify(ACTCRouteData)) ])
      if (result.isDenied) this.openNSFDetailsModal(data)
    })
  }

  openNSFDetailsModal(data: INSFInfo) {
    (data.currentUser == 1002) ? this.isEditable = true : this.isEditable = false;
    const modalRef = this.modalService.open(NsfDetailsComponent, { size: 'xl', centered: true, backdrop: 'static' });
    modalRef.componentInstance.ACTCListData = data;
    modalRef.componentInstance.isEditable = this.isEditable;
  }

  ToggleManageActcCategories(nsfCredential: INSFInfo) {
    this._router.navigate(['manage-actc/categories'], {
      queryParams: {
        data: this.EncryptData(nsfCredential)
      }
    })
  }

  completeData$: Observable<any> = new Observable();
  roleId: any
  GetData() {
    this.roleId = this.userData.role_id
    if (this.roleId == 47 || this.roleId == 106 || this.roleId == 1002) {
      let GetActcList$ = this._commonApi.GetACTCList(this.roleId, this.userData.user_id)
      this.completeData$ = forkJoin([GetActcList$]).pipe(
        map(([GetActcList]) => {
         
          this.manageACTCList = [...GetActcList];
          console.log(this.manageACTCList);
          this.manageACTCList.forEach((element: any) => {
            this.SportsDiscplineArr.push(element.sport_name)
            this.yearsArr.push(element.financialYear);
          });
   
          this.SportsDiscplineArr = this.SportsDiscplineArr.filter((el, i, a) => i === a.indexOf(el));
          this.yearsArr = this.yearsArr.filter((el, i, a) => i === a.indexOf(el));
          this.FilteredListData = this.manageACTCList;
          return true
        })
      )
      console.log(this.completeData$)
    } else {
      let GetActcList$ = this._commonApi.GetACTCList_for_Management(this.roleId)
      this.completeData$ = forkJoin([GetActcList$]).pipe(
        map((response) => {
          this.manageACTCList = response[0];
          this.manageACTCList.forEach((element: any) => {
            this.SportsDiscplineArr.push(element.sport_name)
            this.yearsArr.push(element.financialYear)
          });
          this.SportsDiscplineArr = this.SportsDiscplineArr.filter((el, i, a) => i === a.indexOf(el));
          this.yearsArr = this.yearsArr.filter((el, i, a) => i === a.indexOf(el));
          this.FilteredListData = this.manageACTCList
          return true
        })
      )
    }
  }

  search(year:any,SportsDiscpline: any, status: any) {
    this.FilteredListData = this.manageACTCList
    if (year != "") {
      this.FilteredListData = this.FilteredListData.filter((ele: any) => {
        if (ele.financialYear == year) return ele
      })
    }
    if (SportsDiscpline != "") {
      this.FilteredListData = this.FilteredListData.filter((ele: any) => {
        if (ele.sport_name == SportsDiscpline) return ele
      })
    }
    if (status != "") {
      this.FilteredListData = this.FilteredListData.filter((ele: any) => {
        if (ele.final_status == status) return ele
      })
    }
    if (year == "" && SportsDiscpline == "" && status == "") this.FilteredListData = this.manageACTCList
  }

  resetFilteValues() {
    this.filterDataForm.reset()
  }

  /**
 * @after_final_submit Create MOM
 * @first_time Sign MOM
 * @after_digital_sign View MOM
 */
  navigation(ACTCListData: INSFInfo) {
    console.log(ACTCListData)

    if (ACTCListData.moM_Status == 'Create MOM' || ACTCListData.moM_Status == 'Sign MOM' ||
      ACTCListData.moM_Status == 'Preview MOM') {
      if (this.CheckForDGCEO(this.roleId)) this.CheckAndNavigateToMOM(ACTCListData, 'manage-actc/preview-mom')
      else this.CheckAndNavigateToMOM(ACTCListData, 'manage-actc/release-mom')

    }

    // if( ACTCListData.is_CommentEnable && this.roleId  == 47)window.open(`${this.url}SDO/View_Mom?FedrationId=${ACTCListData.federation_Id}&FinYr=${ACTCListData.financialYear}&FileType=Draft`);
    // if(ACTCListData.moM_Status == 'Preview MOM' && this.CheckForDGCEO(this.roleId)){
    //   this._router.navigate(['manage-actc/preview-mom',this.EncryptData(ACTCListData)])
    // }

  }

  CheckAndNavigateToMOM(ACTCListData: INSFInfo, route: string) {
    // this._router.navigate([route], {
    //   queryParams: {
    //     data: this.EncryptData(ACTCListData)
    //   }
    // })

    this._router.navigate([route, this.EncryptData(ACTCListData)],)
  }

  CheckForDGCEO(roleId: number) {
    return (roleId == 14 || roleId == 108 || roleId == 123) ? true : false
  }

  EncryptData(data: unknown): string {
    return this.encrypt.encryptionAES(JSON.stringify(data))
  }


  ViewMom(data: INSFInfo) {
    // this.releaseMomService.ViewMom(data.federation_Id,data.financialYear)
  }

  FilterDataForm() {
    return this._fb.group({
      year: [''],
      Sports_Discipline: [''],
      status: ['']
    })
  }

  get showViewButton() {
    if (this.userData.role_id == 1002 || this.userData.role_id == 106 || this.userData.role_id == 47) return true
    else return false
  }

  
  ngOnDestroy() {
    this.modalService.dismissAll()
    Swal.close();
  }

}

export interface INSFInfo extends IGetACTCList {
  toggleStatus: number
  is_CommentEnable: boolean
}