import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FeLinkArr } from '../foreign-exposure/foreign-exposure.component';

import { ActivatedRoute } from '@angular/router';
import { EncryptionService } from 'src/app/_common/services/encryption.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { ProposalListState } from 'src/app/inner-pages/proposal-list/proposal-list.state';

@Component({
  selector: 'app-remuneration-coach-suppstaff',
  templateUrl: './remuneration-coach-suppstaff.component.html',
  styleUrls: ['./remuneration-coach-suppstaff.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RemunerationCoachSuppstaffComponent implements OnInit{


  // export class RemunerationCoachSuppstaffComponent implements OnInit{
  //   constructor(private _dataService: IndividualFormStateService, private _activatRoute: ActivatedRoute) { }
  //   ngOnInit(): void {
  //     this.setPoprpsalId();
  //   }
  
  //   linkArr: Array<FeLinkArr> = [
  //     {
  //       title: "SECTION 1",
  //       url: 'section-1'
  //     },
  //     {
  //       title: "SECTION 2",
  //       url: 'section-2'
  //     }
  //   ]
  
  //   setPoprpsalId() {
  //     this._activatRoute.params.subscribe({
  //       next: (res: any) => {
  //         this._dataService.SetProposalId(res.id);
  //       }
  //     })
  //   }
  // }
  

  constructor(private _activatedRoute: ActivatedRoute,
    private _dataSevice: ProposalListState, private _localStorage: StorageService, private _encryption: EncryptionService) {
  }

  ngOnInit() {
    this.SetRouteData();
    this.SetUserId();
    this._dataSevice.SetRoleId(this._localStorage.GetUserAllCredentials().role_id);
    this._dataSevice.SetUserCredentials(this._localStorage.GetUserAllCredentials());
  }


  SetRouteData() {
    this._activatedRoute.paramMap.subscribe({
      next: (response: any) => {
        let routeData = this._encryption.decryptionAES(response.params["data"])
        let data = JSON.parse(routeData)
        this._dataSevice.SetPorposalRouteData(data);
        this._dataSevice.SetProposalEncodedData(response.params["data"]);
      }
    })
  }

  SetUserId() {
    let userId: number = this._localStorage.GetUserAllCredentials().user_id
    this._dataSevice.SetUserId(userId)
  }

  linkArr: Array<FeLinkArr> = [
    {
      title: "SECTION 1",
      url: 'section-1'
    },
    {
      title: "SECTION 2",
      url: 'section-2'
    }
  ]


}
