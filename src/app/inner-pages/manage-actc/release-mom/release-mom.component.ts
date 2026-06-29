import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import {  concatMap, EMPTY, forkJoin, map, Observable, of, Subject, takeUntil } from 'rxjs';
import { IUserCredentials } from 'src/app/_common/interface/common.interface';
import { AlertService } from 'src/app/_common/services/alert.service';
import { EncryptionService } from 'src/app/_common/services/encryption.service';
import { ACTCGetMOMComments, MOM_Preview, ReleaseMomService } from 'src/app/_common/services/manage-actc/release-mom-service.service';
import {
  StorageService,
} from 'src/app/_common/services/storage.service';
import { environment2 } from 'src/environments/environment';
import { INSFInfo } from '../manage-actc-list/manage-actc-list.component';
declare var Digio:any;
@Component({
  selector: 'release-mom',
  templateUrl: './release-mom.component.html',
  styleUrls: ['./release-mom.component.scss'],
  providers:[ReleaseMomService]
})
export class ReleaseMomComponent implements OnInit, OnDestroy {

  submitted: boolean = false;
  loading = false;
  url = environment2.apiEndPoint;
  userData$: Observable<any> = new Observable();
  ACTCListData!: INSFInfo;
  unsubscribe: Subject<any> = new Subject();
  userDetail: IUserCredentials;

  constructor(
    private _localStorage: StorageService,private releaseMomService: ReleaseMomService,
    private _activatedRoute: ActivatedRoute,private _encrypt: EncryptionService,
    private _alert:AlertService,private _router:Router
  ) {

    this.GetRouteData()
    this.userDetail = this._localStorage.GetUserAllCredentials();
  }

  GetRouteData():any{
    this._activatedRoute.paramMap.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (response:any) => {
        let data = this._encrypt.decryptionAES(response.params["listInfo"])
        if(data == ''){
          this._alert.ShowWarning("Invalid data.",0,"Please select a valid data",true)
          this._router.navigate(["/manage-actc/list"])
        }else{
          this.ACTCListData = JSON.parse(data)
        }
      }
    })
  }


  htmlContent:string=''
  ngOnInit(): void {
    this.config = this.CheckFormMomStatus(this.ACTCListData.moM_Status,this.ACTCListData)
    if(!Object.is(this.config,{}))this.GetMom();
    else{}
  }

  ngOnDestroy() {
    this.unsubscribe.next(1);
    this.unsubscribe.complete();
  }

  CheckForEditorConfig(config:AngularEditorConfig){
    if(Object.is(config,{})){

      this.NavigateToManageActcList()
    }
  }

  toggleButton:number = 1
  originalNonEditableCount:number = 0
  showComments:boolean = false
  momComments:Array<ACTCGetMOMComments> = []
  GetMom() {
    let momPreview$ = this.releaseMomService
    .MOMPreview(this.ACTCListData.federation_Id,this.ACTCListData.financialYear,this.ACTCListData.sport_detail_id,this.userDetail.role_id,this.ACTCListData.actC_Id)
    // let  getMomComments$ = this.releaseMomService.ACTC_Get_MOM_Comments(this.ACTCListData.financialYear,this.ACTCListData.sport_detail_id)
    let  getMomComments$ = this.releaseMomService.ACTC_Get_MOM_Comments(this.ACTCListData.actC_Id)

    this.userData$ = forkJoin([momPreview$,getMomComments$]).pipe(
      map(([momPreview,getMomComments]) => {
        this.htmlContent = momPreview.mom_Content;
          this.originalNonEditableCount = (momPreview.mom_Content.match(/non-editable/g) || []).length
          if(getMomComments.length >= 1){
            this.momComments = [...getMomComments]
            this.showComments = true
          }
          else this.showComments = false
          return true;
      }),
      takeUntil(this.unsubscribe)
    )
  }


  SaveMom(status:string) {
    this.ToggleLoader(true)
    let edittedNonEditableCount = (this.htmlContent.match(/non-editable/g) || []).length

    if( edittedNonEditableCount != this.originalNonEditableCount){
      this._alert.ShowWarning("Attention!",0,"Application details have been edited,which is not allowed.Kindly create MOM again",true)
      this.ToggleLoader(false)
    }else{
      let encodedData:string = encodeURIComponent(this.htmlContent);
      this.releaseMomService
      .SaveMom(
        this.userDetail.user_id,
        this.ACTCListData.federation_Id,
        this.ACTCListData.financialYear,
        this.ACTCListData.sport_detail_id,
        this.userDetail.sportId,
        this.ACTCListData.actC_Id,
        encodedData,
        status
      )
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (response) => {
          if(status == "Draft"){
            this.ToggleLoader(false)
            this._alert.ShowSuccess("Document has been saved.")
            this.NavigateToManageActcList()
          }else{
            this.ToggleLoader(false)
            // this.ToggleButtonsTemplate(true)
            this._alert.ShowSuccess("Document has been submitted.")
            this.NavigateToManageActcList()
          }
        },
      });
    }
  }

  NavigateToManageActcList(){
    this._router.navigate(['/manage-actc/list'])
  }

  ForwardMOM(comment:string){

    let forward$ = this.releaseMomService.ForwarMOM(this.userDetail.user_id,this.ACTCListData.actC_Id,this.userDetail.role_id,comment)

    let encodedData: string = encodeURIComponent(this.htmlContent);
    this.releaseMomService.SaveMom(
      this.userDetail.user_id, this.ACTCListData.federation_Id,
      this.ACTCListData.financialYear, this.ACTCListData.sport_detail_id,
      this.userDetail.role_id, this.ACTCListData.actC_Id,
       encodedData,
      'Draft'
    ).pipe(
      concatMap(x => forward$),
      takeUntil(this.unsubscribe)
    ).subscribe({
      next: (response) => {
        // this._alert.ShowConfirmation("")
        if (response) this._alert.ShowSuccess("Document has been forwaded to ceo tops")
        this._router.navigate(['/manage-actc/list'])
      }
    })

  }

  ToggleButtonsTemplate(status:number){
    this.toggleButton = status
  }

  CheckFormMomStatus(status:string,data:INSFInfo){
    if(status == 'Create MOM' || (status == 'Preview MOM' && data.is_CommentEnable)){
      this.ToggleButtonsTemplate(1)
      return this.EditorConfig(true,true)
    }
    if(status == 'Sign MOM' ){
      this.ToggleButtonsTemplate(2)
      // this.toggleButton = true
      return this.EditorConfig(false,false) 
    }
    if(status == 'Preview MOM' && !data.is_CommentEnable){
      this.ToggleButtonsTemplate(3)
      return this.EditorConfig(false,false)
    }
    return {}
  }

  Esign(){
    // this._alert.ShowWarning("In progress.",0,"Present functionality is under development")
    // this.ToggleLoader(true)
    // this.releaseMomService.MOM_Esign(this.userDetail.user_id,this.ACTCListData.federation_Id,
    //   this.ACTCListData.financialYear,this.userDetail.sportId,this.userDetail.role_id,
    //   'abc@abc.com','abc').pipe(
    //   takeUntil(this.unsubscribe)
    // ).subscribe({
    //   next : (response) => {
    //     console.log(response);
    //     this.VerifyData(response)
    //   }
    // })
  }

  ToggleLoader(status:boolean){
    this.loading = status
  }


  convertToInt(value: any) {
    return Number(value) + 1;
  }

  ViewPdf(fileType: string) {
    window.open(`${this.url}SDO/View_Mom?FedrationId=${this.ACTCListData.federation_Id}&ACTC_Id=${this.ACTCListData.actC_Id}&FileType=${fileType}`);
  }

  /**
   * config object for angular editor
   * Create a separate compoenent if possible
   */

  config!: AngularEditorConfig

  EditorConfig(editable:boolean,showToolbar:boolean){
    return <AngularEditorConfig>{
      editable: editable,
      spellcheck: true,
      height: '60rem',
      minHeight: '5rem',
      sanitize: false,
      showToolbar:showToolbar,
      toolbarHiddenButtons: [
        [
          // 'undo',
          // 'redo',
          // 'bold',
          // 'italic',
          // 'underline',
          // 'strikeThrough',
          // 'subscript',
          // 'superscript',
          // 'justifyLeft',
          // 'justifyCenter',
          // 'justifyRight',
          // 'justifyFull',
          // 'indent',
          // 'outdent',
          // 'insertUnorderedList',
          // 'insertOrderedList',
          // 'heading',
          // 'fontName'
        ],
        [
          'fontSize',
          'textColor',
          'backgroundColor',
          'customClasses',
          'link',
          'unlink',
          'insertImage',
          'insertVideo',
          'insertHorizontalRule',
          'removeFormat',
          'toggleEditorMode'
        ]
      ]
    }
  }

  VerifyData(data: IDigio) {
    console.log(data);

    let options =
    {
      environment: "sandbox",
      callback: function (response: any) {
        if (response.hasOwnProperty("error_code")) {
          console.log(response);
          return console.log("error occurred in process");
          // return response
        } else {
          console.log(response);
          return console.log("Signing completed successfully");
          // return response
        }
      },
      logo: "https://sportsauthorityofindia.gov.in/sai/assets/frontend/images/SAI_footer_logo.svg",
    }

    let x = new Digio(options);
    x.init();
    let b = x.callback()
    console.log(b);
    
    var y = x.submit(data.id, data.signing_parties.at(0)?.identifier, data.access_token.id).then( (response:any) => {
      
    })
    console.log(x.getOptionValues())
    console.log(y);
  }
}



export interface IDigio {
  id: string
  is_agreement: boolean
  agreement_type: string
  agreement_status: string
  file_name: string
  created_at: string
  self_signed: boolean
  self_sign_type: string
  no_of_pages: number
  signing_parties: ISigningParty[]
  sign_request_details: SignRequestDetails
  channel: string
  access_token: AccessToken
}

export interface ISigningParty {
  name: string
  identifier: string
  status: string
  reason: string
  type: string
  signature_type: string
  expire_on: string
}

export interface SignRequestDetails {
  name: string
  requested_on: string
  expire_on: string
  identifier: string
  requester_type: string
}

export interface AccessToken {
  created_at: string
  id: string
  entity_id: string
  valid_till: string
}


export interface IDigioResponse {
  txn_id: string
  digio_doc_id: string
  message: string
}


