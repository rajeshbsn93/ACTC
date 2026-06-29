import { CommonFormsService} from 'src/app/_common/services/actc-forms-service/common-forms.service';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { StorageService } from 'src/app/_common/services/storage.service';
import { map, takeUntil, Subject } from 'rxjs';
import { EncryptionService } from 'src/app/_common/services/encryption.service';
import { IFormCategory, IRouteDataFromManageACTC, IUserCredentials } from 'src/app/_common/interface/common.interface';

@Component({
  selector: 'app-actc-form-categories',
  templateUrl: './actc-form-categories.component.html',
  styleUrls: ['./app-actc-form-categories.component.scss'],
})
export class ActcFormCategoriesComponent {

  btnOptions: Array<any> = [
    {
      btnName: 'PART A',
      btnId: 1,
      imgSrc: '/assets/images/dashboard/Football.svg',
    },
    {
      btnName: 'PART B',
      btnId: 2,
      imgSrc: '/assets/images/dashboard/file-chart-line (1).svg',
    },
    {
      btnName: 'PART C',
      btnId: 3,
      imgSrc: '/assets/images/Part_C.svg',
    },
    {
      btnName: 'PART D',
      btnId: 4,
      imgSrc: '/assets/images/dashboard/Spending.svg',
    },
    {
      btnName: 'PART E',
      btnId: 5,
      imgSrc: '/assets/images/Part_E.svg',
    },
    {
      btnName: 'PART F',
      btnId: 6,
      imgSrc: '/assets/images/Part_F.svg',
    },
  ];

  presentYear: any;
  userData!: IUserCredentials;
  ACTCRouteData!: IRouteDataFromManageACTC

  constructor(private _localStorage: StorageService, private _activatedRoute: ActivatedRoute, 
    private _actcCommon: CommonFormsService, private _encrypt:EncryptionService) {
    this.presentYear = new Date().getFullYear();
    this.userData = this.GetUserDetail()
  }

  section: number = 1;
  GetUserDetail() {
    return this._localStorage.GetUserAllCredentials();
  }

  ngOnInit() {
    this._activatedRoute.paramMap.subscribe({
      next: (response: any) => {
        this.ACTCRouteData = JSON.parse(this._encrypt.decryptionAES(response?.params.data))
        console.log(this.ACTCRouteData)
      }
    })
    this.GetDataList()
  }

  unsubscribe: Subject<any> = new Subject()
  formCategories: Array<IFormCategory> = []
  GetDataList() {
    this._actcCommon.GetFormList(this.section, this.ACTCRouteData.actC_Id).pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (response) => {
        this.formCategories = [...response.formCategories]
        console.log(this.formCategories)
        this.btnOptions.map((element, index) => {
          this.formCategories[index].imgSrc = element.imgSrc
        })
      }
    })
  }

  ngOnDestroy() {
    this.unsubscribe.unsubscribe
  }


  ToggleTemplate(data: IFormCategory) {
    if (this.section !== data.category_Id) {
      let status = this._actcCommon.ToggleCategories(data, this.formCategories)
      if (status != (null || '')) {
        this.section = status
      } else {
        return
      }
    }
  }


  DataFromChildComponent(data: any) {
    let objRes = this.formCategories.find(obj => obj.category_Id === data)!
    console.log(objRes)
    let categoryIndex = this.formCategories.indexOf(objRes)
    this.formCategories[categoryIndex].is_Eanble = true
    // this.section += categoryIndex
    if (data == 2) {
      // this.formCategories[categoryIndex + 1].is_Eanble = true
      this.formCategories[categoryIndex].is_Eanble = true
      return
    }

    if (data == 3) {
      this.formCategories[categoryIndex + 1].is_Eanble = true
      return
    }
    this.section = data + 1
    // if(data == 1)this.section = 2


    if (data == 4) this.section = 5
  }

  get GetDateRange() {
    return `${+this.ACTCRouteData.actionYear} - ${+this.ACTCRouteData.actionYear + 1}`
  }

}


