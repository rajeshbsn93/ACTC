import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subject, takeUntil } from 'rxjs';
import { INSFInfo } from 'src/app/inner-pages/manage-actc/manage-actc-list/manage-actc-list.component';
import { IUserCredentials } from '../../interface/common.interface';
import { AlertService } from '../../services/alert.service';
import { DoActcService } from '../../services/manage-actc/do-actc.service';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-submit_ACTC_for_SDO',
  templateUrl: './submit_ACTC_for_SDO.component.html',
  styleUrls: ['./submit_ACTC_for_SDO.component.scss']
})
export class Submit_ACTC_for_SDOComponent implements OnInit {

  SDO_formSubmit!: FormGroup;
  userDetail!: IUserCredentials;
  unsubscribe: Subject<any> = new Subject;
  year: any;
  routeData!: INSFInfo;
  DORoleId: number = 106;
  Loader: boolean = false;

  constructor(public activeModal: NgbActiveModal, private _fb: FormBuilder,
    private _alert: AlertService,
    private _router: Router,
    private _localStorage: StorageService,
    private _ACTCDOservice: DoActcService,
    private modalService: NgbModal) { }

  ngOnInit() {
    this.userDetail = this._localStorage.GetUserAllCredentials();
    this.SDO_formSubmit = this.SDOFinalSubmissionForm();
  }

  SDOFinalSubmissionForm() {
    return this._fb.group({
      forwardTo: ['backToDO'],
      comment: ['', Validators.required]
    })
  }

  finalSubmission(formVal: any) {
    if (this.SDO_formSubmit.status == 'INVALID') {
      this.SDO_formSubmit.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    } else {
      if (formVal.forwardTo == 'backToDO') {
        this.Loader = true;
        this._ACTCDOservice.ForwardForm(this.userDetail.user_id, this.routeData.actC_Id, this.userDetail.role_id, this.DORoleId, formVal.comment).pipe(takeUntil(this.unsubscribe)).subscribe(res => {
          if (res) {
            this.Loader = false;
            this._alert.ShowSuccess("Data Forwarded To DO Successfully");
            this.navigateToManageACTC();
            this.modalService.dismissAll();
          }
          else this._alert.ShowWarning("Something Went Wrong!! Please try again")
        })
      }
      if (formVal.forwardTo == 'approve') {
        this.Loader = true;
        this._ACTCDOservice.SubmitForm(this.userDetail.user_id, this.routeData.actC_Id, this.userDetail.role_id, formVal.comment).pipe(takeUntil(this.unsubscribe)).subscribe(res => {
          if (res) {
            this.Loader = false;
            this._alert.ShowSuccess("Approved Successfully");
            this.navigateToManageACTC();
            this.modalService.dismissAll();
          }
          else this._alert.ShowWarning("Something Went Wrong!! Please try again")
        })
      }
      if (formVal.forwardTo == 'reject') {
        this.Loader = true;
        this._ACTCDOservice.RejectFormBySDO(this.userDetail.user_id, this.routeData.actC_Id, this.userDetail.role_id, formVal.comment).pipe(takeUntil(this.unsubscribe)).subscribe(res => {
          if (res) {
            this.Loader = false;
            this._alert.ShowSuccess("Form Rejected");
            this.navigateToManageACTC();
            this.modalService.dismissAll();
          }
          else this._alert.ShowWarning("Something Went Wrong!! Please try again")
        })
      }
    }
  }

  navigateToManageACTC() {
    this._router.navigate(['manage-actc/list']);
  }

  ngOnDestroy() {
    this.unsubscribe.next(1)
    this.unsubscribe.complete()
  }
}
