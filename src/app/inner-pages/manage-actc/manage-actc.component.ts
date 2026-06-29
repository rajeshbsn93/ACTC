import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IUserCredentials } from 'src/app/_common/interface/common.interface';
import { StorageService } from 'src/app/_common/services/storage.service';

@Component({
  selector: 'app-manage-actc',
  templateUrl: './manage-actc.component.html',
  styleUrls: ['./manage-actc.component.scss']
})
export class ManageActcComponent implements OnInit {
  userDetail?:IUserCredentials

  constructor(private _localStorage:StorageService,private _router:Router) {
  }
  
  showView = 1
  ngOnInit(): void {
    this.userDetail = this._localStorage.GetUserAllCredentials();
  }

  // year:any
  // DataFromChild(data:INSFInfo){
  //   console.log(data)
  //   this.year = data.financialYear
  //   this.showView = data.toggleStatus
  // }

  ReleaseMOM(){
    this._router.navigate(['manage-actc/release-mom'])
  }

}
