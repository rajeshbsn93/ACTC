import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import { map, Observable } from 'rxjs';
import { IFormList, IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
import { CommonFormsService } from 'src/app/_common/services/actc-forms-service/common-forms.service';

@Component({
  selector: 'app-part-d',
  templateUrl: './part-d.component.html',
  styleUrls: ['./part-d.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PartDComponent implements OnInit {
  @Input() ACTCRouteData!:IRouteDataFromManageACTC
  @Input() userData!:IUserCredentials
  section:string | undefined = 'Form_PartD_home'
  formId = 4
  actcFormList$:Observable<any> = new Observable()

  constructor(private _actcCommon:CommonFormsService) { }

  ngOnInit(): void {
    this.GetFormList();  
  }

  formList!:IFormList[]
  GetFormList(){
    this.actcFormList$ = this._actcCommon.GetFormList(this.formId, this.ACTCRouteData.actC_Id).pipe(
      map(response => {
        console.log(response);
        this.formList = [...response.formList]
        return response.formList
      } )
    )
  }

  FormHome(){
    this.section = 'Form_PartD_home'
  }
  ToggleSectionTemplate(data:IFormList){
    console.log("ToggleSectionTemplate is called ")
    console.log(data)
    // let status = this._actcCommon.ToggleSectionTemplate(data) //if isfilledby_nsf is true prohibit user navigation. Make changes in line 38 in template file
    let status  = data.formName
    
    if(status == " ")this.section = "Form_PartD_home"
    else this.section = status
    console.log(this.section);
    // if(data.isfilledby_nsf) this.section = data.formName 
  };

  formListData:any
  GoToSectionOne(formName:any){
    // this.section = data
    console.log(this.formList)
    let formListObj = this.formList.find( (obj) => obj.formName === formName)
    this.formListData = formListObj
    this.section = formListObj?.formName
  };
}
