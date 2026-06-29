import { Component } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { forkJoin, map, Observable, Subject, takeUntil } from 'rxjs';
import { IUserCredentials } from 'src/app/_common/interface/common.interface';
import { AlertService } from 'src/app/_common/services/alert.service';
import { EncryptionService } from 'src/app/_common/services/encryption.service';
import { ACTCGetMOMComments, ReleaseMomService } from 'src/app/_common/services/manage-actc/release-mom-service.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { INSFInfo } from '../manage-actc-list/manage-actc-list.component';

@Component({
  selector: 'preview-mom',
  templateUrl: './preview-mom.component.html',
  styleUrls: ['./preview-mom.component.scss'],
  providers:[ReleaseMomService]

})
export class PreviewMomComponent {
  
  ACTCListData!: INSFInfo;
  userDetail: IUserCredentials;
  ngUnsubscribe: Subject<any> = new Subject();
  loading = false;
  constructor(
    private _localStorage: StorageService,private releaseMomService: ReleaseMomService,
    private _activatedRoute: ActivatedRoute,private _encrypt: EncryptionService,
    private _alert:AlertService,private _router:Router
  ) {
    // this.ACTCListData = this.GetRouteData()
    this.GetRouteData()
    this.userDetail = this._localStorage.GetUserAllCredentials();
  }

  GetRouteData():any{
    this._activatedRoute.paramMap.pipe(takeUntil(this.ngUnsubscribe)).subscribe({
      next: (response:any) => {
        let data = this._encrypt.decryptionAES(response.params["listInfo"])
        if(data == ''){
          this._alert.ShowWarning("Invalid data.",0,"Please select a valid data",true)
          this._router.navigate(["/manage-actc/list"])
          return
        }else{
          this.ACTCListData = JSON.parse(data)
        }
      }
    })
  }

  ngOnInit():void{
    this.config = this.EditorConfig()
    this.GetMom()
  }

  ngOnDestroy() {
    this.ngUnsubscribe.next(1);
    this.ngUnsubscribe.complete();
    sessionStorage.removeItem('releaseMom');
  }

  // htmlContent:string=''
  htmlContent!:Document
  userData$: Observable<any> = new Observable();
  originalNonEditableCount:number = 0
  showComments:boolean = false
  commentStatus:boolean = true
  momComments:Array<ACTCGetMOMComments>|undefined

  GetMom() {
    let momPreview$ = this.releaseMomService
    .MOMPreview(this.ACTCListData.federation_Id,this.ACTCListData.financialYear,this.ACTCListData.sport_detail_id,this.userDetail.role_id,this.ACTCListData.actC_Id);

    let  getMomComments$ = this.releaseMomService.ACTC_Get_MOM_Comments(this.ACTCListData.actC_Id)

    this.userData$ = forkJoin([momPreview$,getMomComments$]).pipe(
      map(([momPreview,getMomComments]) => {
        this.htmlContent = momPreview.mom_Content;
        this.commentStatus = this.ACTCListData.is_CommentEnable
          this.originalNonEditableCount = (momPreview.mom_Content.match(/non-editable/g) || []).length;
          if(getMomComments.length >= 1){
            this.momComments = [...getMomComments];
            this.showComments = true;
          }
          else this.showComments = false;
          return true;
      }),
      takeUntil(this.ngUnsubscribe)
    )
  }

  comment:string=''
  SubmitMOM(selectStatus:unknown){
    if(selectStatus != 0 || this.comment.length != 0){
      this.ShowLoader(true)
      if(selectStatus == 1)this.ForwarMOM()
      if(selectStatus == 2)this.BackMOMTOSDO()
    }
   }

  ForwarMOM(){
    let toRole_Id = this.getToroleId(this.userDetail.role_id);
    if(this.userDetail.user_id)
    this.releaseMomService.ForwarMOM(this.userDetail.user_id,this.ACTCListData.actC_Id,this.userDetail.role_id,this.comment).pipe(takeUntil(this.ngUnsubscribe)).subscribe({
        next:(response) => {
          console.log(response);
          this.MessageAfterSubmitting('forwaded to DG')
          this.NavigateToManageActcList()
          this.ShowLoader(false)
        }
      })
  }

  getToroleId(fromRoleId:string|number){
    let response;
    switch (fromRoleId) {
      case 14:
        response = 108
        break;
      case 108:
        response = 123
        break;
      default:
        response = 47
        break;
    }
    return response
  }

  BackMOMTOSDO(){
    this.releaseMomService.BackMOMTOSDO(this.userDetail.user_id,this.ACTCListData.actC_Id,this.userDetail.role_id,this.comment).pipe(
      takeUntil(this.ngUnsubscribe)
    ).subscribe({
      next: (response) => {
        this.MessageAfterSubmitting('sent back to sdo')
        this.NavigateToManageActcList()
        this.ShowLoader(false)
      }
    })
  }

  MessageAfterSubmitting(action:string){
    this._alert.ShowSuccess(`Form has been ${action}`)
  }

  NavigateToManageActcList(){
    this._router.navigate(['/manage-actc/list'])
  }

  ShowLoader(status:boolean){
    this.loading = status
  }

  RequestOption(data:string){
    console.log(data);
  }

  config!: AngularEditorConfig

  EditorConfig(){
    return <AngularEditorConfig>{
      editable: false,
      spellcheck: true,
      height: '60rem',
      minHeight: '5rem',
      sanitize: false,
      showToolbar:false,
    }
  }

}
