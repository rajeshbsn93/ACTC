import { Component, inject, OnInit } from '@angular/core';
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
  selector: 'app-submit_ACTC_for_Do',
  templateUrl: './submit_ACTC_for_Do.component.html',
  styleUrls: ['./submit_ACTC_for_Do.component.scss']
})
export class Submit_ACTC_for_DoComponent implements OnInit {

  DO_formSubmit!: FormGroup;
  userDetail!: IUserCredentials;
  unsubscribe: Subject<any> = new Subject;
  year: any;
  routeData!: INSFInfo;
  NSFRoleId: number = 1002;
  Loader: boolean = false;

  constructor(
    public activeModal: NgbActiveModal, private _fb: FormBuilder,
    private _alert: AlertService,
    private _router: Router,
    private _localStorage: StorageService,
    private _ACTCDOservice: DoActcService,
    private modalService: NgbModal
  ) { }

  ngOnInit() {
    this.userDetail = this._localStorage.GetUserAllCredentials();
    this.DO_formSubmit = this.DOFinalSubmissionForm();
  }

  DOFinalSubmissionForm() {
    return this._fb.group({
      forwardTo: ['backToNSF'],
      comment: ['', Validators.required]
    })
  }

  finalSubmission(formVal: any) {
    if (this.DO_formSubmit.status == 'INVALID') {
      this.DO_formSubmit.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    }
    else {
      if (formVal.forwardTo == 'backToNSF') {
        this.Loader = true;
        this._ACTCDOservice.ForwardForm(this.userDetail.user_id, this.routeData.actC_Id, this.userDetail.role_id, this.NSFRoleId, formVal.comment).pipe(takeUntil(this.unsubscribe)).subscribe(res => {
          if (res) {
            this._alert.ShowSuccess("Data Forwarded To NSF Successfully");
            this.navigateToManageACTC();
            this.Loader = false;
            this.modalService.dismissAll();
          }
          else this._alert.ShowWarning('Something went wrong', 0, "Please connect to admininistrative", true, "OK")
        })
      }
      if (formVal.forwardTo == 'forwardToSDO') {
        this.Loader = true;
        this._ACTCDOservice.SubmitForm(this.userDetail.user_id, this.routeData.actC_Id, this.userDetail.role_id, formVal.comment).pipe(takeUntil(this.unsubscribe)).subscribe(res => {
          if (res) {
            this._alert.ShowSuccess("Data Submitted To SDO Successfully");
            this.navigateToManageACTC();
            this.Loader = false;
            this.modalService.dismissAll();
          }
          else this._alert.ShowWarning('Something went wrong', 0, "Please connect to admininistrative", true, "OK");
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
