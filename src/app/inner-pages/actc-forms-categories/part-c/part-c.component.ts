import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { map, Observable } from 'rxjs';
import { IFormList, IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';
import { CommonFormsService } from 'src/app/_common/services/actc-forms-service/common-forms.service';

@Component({
  selector: 'app-part-c',
  templateUrl: './part-c.component.html',
  styleUrls: ['./part-c.component.scss']
})
export class PartCComponent implements OnInit {
  @Input() ACTCRouteData!:IRouteDataFromManageACTC;
  @Input() userData!:IUserCredentials;
  @Output() dataFromPartC:EventEmitter<any> = new EventEmitter()

  section:string | undefined = 'Form_PartC_home'
  formId = 3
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
    this.section = 'Form_PartC_home'
  }
  ToggleSectionTemplate(data:IFormList){
    if(this.section !== data.formName){
      let status = this._actcCommon.ToggleSectionTemplate(data,this.formList)
      this.formListData = data
      if(status != (null || '')){
        this.section = status
      }else{
        return 
      }
    }
  };

  DataFromChildComponent(data:any){
    if(typeof data == "string"){
      let res = this.formList.find( obj => obj.formName === data)
      this.formListData = res
      this.section = data
      return  
    }
    let formIndex = this.formList.indexOf(data)
    this.formList[formIndex].isfilledby_nsf = true

    if((this.formList.length - 1) == formIndex){
      this.formListData = this.formList[0] 
      this.section = this.formList[0].formName  
      this.dataFromPartC.emit(3)
    }else{
      this.formListData = this.formList[formIndex + 1] 
      this.section = this.formList[formIndex + 1].formName
    }
  }

  formListData:any
  GoToSectionOne(formName:any){
    console.log(this.formList)
    let formListObj = this.formList.find( (obj) => obj.formName === formName)
    this.formListData = formListObj
    this.section = formListObj?.formName
  };
}
