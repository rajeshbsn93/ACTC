import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeDoSdoService } from 'src/app/_common/services/individuals/fe-do-sdo.service';
import { ProposalListState } from '../../../proposal-list.state';
import { Observable, Subject, map, takeUntil } from 'rxjs';
import { IProposalRouteData } from 'src/app/_common/interface/common.interface';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from 'src/app/_common/services/alert.service';
import { tr } from 'date-fns/locale';

@Component({
  selector: 'app-examination-part-a',
  templateUrl: './examination-part-a.component.html',
  styleUrls: ['./examination-part-a.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [FeDoSdoService]
})
export class ExaminationPartAComponent {

  constructor(private _feDoSdo: FeDoSdoService, private _dataService: ProposalListState, private _fb: FormBuilder, private _alert: AlertService) { }

  unsubscribe: Subject<any> = new Subject();
  proposalRouteData!: Partial<IProposalRouteData>;
  proposalEncodedRouteData!: any;
  userId!: number;
  roleId!: number;
  AllPartAdata$: Observable<any> = new Observable();
  commentForm!: FormGroup;
  prefixViewPath: string = 'http://192.168.23.254:72/assets/data/ACTC/any/'
  sectionName: string = 'a';
  isEditable: boolean = true;

  ngOnInit() {
    this._dataService.porposalRouteData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalRouteData = response);
    this._dataService.proposalEncodedData$.pipe(takeUntil(this.unsubscribe)).subscribe(response => this.proposalEncodedRouteData = response);
    this._dataService.userId$.pipe(takeUntil(this.unsubscribe)).subscribe(res => this.userId = res);
    this._dataService.roleId$.pipe(takeUntil(this.unsubscribe)).subscribe(res => this.roleId = res);
    this.commentForm = this.getCommetForm()
    this.GetexamPartAData();
  }

  GetexamPartAData() {
    this.AllPartAdata$ = this._feDoSdo.GetFeExaminationOfPartA(this.proposalRouteData.Proposal_Id, 0, this.sectionName).pipe(map((examPartAData) => {
      this.isEditable = examPartAData.proposalRolewiseComments[0].isEditable;
      if (examPartAData.proposalRolewiseComments.length != 0) {
        examPartAData.proposalRolewiseComments.forEach((element: any) => {
          if (element.Role_id == 106) this.patchValueOnGet('DO_comment', 'DO_id', element.Comments, element.id)
          if (element.Role_id == 47) this.patchValueOnGet('SDO_comment', 'SDO_id', element.Comments, element.id)
          if (element.Role_id == 14) this.patchValueOnGet('CEO_comment', 'CEO_id', element.Comments, element.id)
          if (element.Role_id == 108) this.patchValueOnGet('DG_comment', 'DG_id', element.Comments, element.id)
          if (element.Role_id == 123) this.patchValueOnGet('Secretary_comment', 'Secretary_id', element.Comments, element.id)
        });
      }
      if (!this.isEditable) this.commentForm.disable({ onlySelf: true })
      return examPartAData;
    }))
  }

  patchValueOnGet(commentCtrlName: string, idCtrlName: string, commentVal: any, idVal: any) {
    this.commentForm.controls[commentCtrlName].patchValue(commentVal);
    this.commentForm.controls[idCtrlName].patchValue(idVal);
  }

  saveExamPartA() {
    let commentData = this._feDoSdo.GetCommentSaveObj(this.commentForm, this.roleId)
    if (!this.commentForm.valid) {
      this.commentForm.markAllAsTouched();
      this._alert.ShowWarning('Invalid data input', 0, "Please enter valid information.", true, "OK");
    }
    else {
      this._feDoSdo.saveComments(this.proposalRouteData.Proposal_Id, this.roleId, this.sectionName, this.userId, commentData[1], commentData[0]).pipe(takeUntil(this.unsubscribe)).subscribe({
        next: (response: any) => {
          if (response) {
            this._alert.ShowSuccess("Data Saved Successfully.");
            this.NavigateToOtherSection('examination-part-B');
          }
          else this._alert.ShowWarning("Unable to save form.", 0, "Please try again.", true);
        }
      })
    }
  }

  NavigateToOtherSection(section: string) { this._feDoSdo.NavigateFeDoSdoSection(this.proposalEncodedRouteData, section); }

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
}
