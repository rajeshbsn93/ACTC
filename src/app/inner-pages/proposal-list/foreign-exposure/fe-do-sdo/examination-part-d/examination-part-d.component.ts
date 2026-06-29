import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ProposalListState } from '../../../proposal-list.state';
import { Observable, Subject, map, takeUntil } from 'rxjs';
import { IProposalRouteData } from 'src/app/_common/interface/common.interface';
import { FeDoSdoService } from 'src/app/_common/services/individuals/fe-do-sdo.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from 'src/app/_common/services/alert.service';

@Component({
  selector: 'app-examination-part-d',
  templateUrl: './examination-part-d.component.html',
  styleUrls: ['./examination-part-d.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [FeDoSdoService]
})
export class ExaminationPartDComponent {

  unsubscribe: Subject<any> = new Subject();
  proposalRouteData!: Partial<IProposalRouteData>
  getFePartD$: Observable<any> = new Observable();
  proposalEncodedRouteData: any;
  userId!: number;
  roleId!: number;
  sectionName: string = 'd';
  commentForm!: FormGroup;
  isEditable: boolean = true;

  constructor(
    private _dataService: ProposalListState,
    private _fedosdoService: FeDoSdoService,
    private _fb: FormBuilder,
    private _alert: AlertService
  ) { }

  ngOnInit() {
    this._dataService.porposalRouteData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalRouteData = response);
    this._dataService.proposalEncodedData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalEncodedRouteData = response);
    this._dataService.userId$.pipe(takeUntil(this.unsubscribe)).subscribe(res => this.userId = res);
    this._dataService.roleId$.pipe(takeUntil(this.unsubscribe)).subscribe(res => this.roleId = res);
    this.commentForm = this.getCommetForm();
    this.getExaminationPartD();
  }

  getExaminationPartD() {

    this.getFePartD$ = this._fedosdoService.GetFePartD(this.proposalRouteData.Proposal_Id, 0, this.sectionName).pipe(map((res: any) => {
      // this.isEditable = res.proposalRolewiseComments[0].isEditable;
      if (res.proposalRolewiseComments.length != 0) {
        res.proposalRolewiseComments.forEach((element: any) => {
          if (element.role_id == 106) this.patchValueOnGet('DO_comment', 'DO_id', element.comments, element.id)
          if (element.role_id == 47) this.patchValueOnGet('SDO_comment', 'SDO_id', element.comments, element.id)
          if (element.role_id == 14) this.patchValueOnGet('CEO_comment', 'CEO_id', element.comments, element.id)
          if (element.role_id == 108) this.patchValueOnGet('DG_comment', 'DG_id', element.comments, element.id)
          if (element.role_id == 123) this.patchValueOnGet('Secretary_comment', 'Secretary_id', element.comments, element.id)
        });
      }
      if (!this.isEditable) this.commentForm.disable({ onlySelf: true })
      return res;
    }))
  }

  patchValueOnGet(commentCtrlName: string, idCtrlName: string, commentVal: any, idVal: any) {
    this.commentForm.controls[commentCtrlName].patchValue(commentVal);
    this.commentForm.controls[idCtrlName].patchValue(idVal);
  }

  saveExamPartD(form: FormGroup) {
    let commentData = this._fedosdoService.GetCommentSaveObj(this.commentForm, this.roleId)
    if (!form.valid) {
      this.commentForm.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    } else {
      this._fedosdoService.saveComments(this.proposalRouteData.Proposal_Id, this.roleId, this.sectionName, this.userId, commentData[1], commentData[0]).pipe(takeUntil(this.unsubscribe)).subscribe({
        next: (response: any) => {
          if (response) {
            this._alert.ShowSuccess("Data Saved Successfully.");
            this.NavigateToOtherSection('final-summary');
          }
          else this._alert.ShowWarning("Unable to save form.", 0, "Please try again.", true);
        }
      })
    }
  }

  getCommetForm() {
    return this._fb.group({
      DO_id: [0],
      DO_comment: [{ value: '', disabled: this.roleId != 106 }, Validators.required],
      SDO_id: [0],
      SDO_comment: [{ value: '', disabled: this.roleId != 47 }, Validators.required],
      CEO_id: [0],
      CEO_comment: [{ value: '', disabled: this.roleId != 14 }, Validators.required],
      DG_id: [0],
      DG_comment: [{ value: '', disabled: this.roleId != 108 }, Validators.required],
      Secretary_id: [0],
      Secretary_comment: [{ value: '', disabled: this.roleId != 123 }, Validators.required],
    })
  }
  NavigateToOtherSection(section: string) { this._fedosdoService.NavigateFeDoSdoSection(this.proposalEncodedRouteData, section); }
}
