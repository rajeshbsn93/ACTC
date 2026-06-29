import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProposalListState } from 'src/app/inner-pages/proposal-list/proposal-list.state';
import { EncryptionService } from 'src/app/_common/services/encryption.service';
import { StorageService } from 'src/app/_common/services/storage.service';



@Component({
  selector: 'app-national-coaching-camps',
  templateUrl: './national-coaching-camps.component.html',
  styleUrls: ['./national-coaching-camps.component.scss'],
})
export class NationalCoachingCampsComponent {


  constructor(private _activatedRoute: ActivatedRoute,
    private _individualState: ProposalListState, private _localStorage: StorageService, private _encryption: EncryptionService) {
  }

  ngOnInit() {
    this.SetRouteData();
    this.SetUserId();
    this._individualState.SetRoleId(this._localStorage.GetUserAllCredentials().role_id);
    this._individualState.SetUserCredentials(this._localStorage.GetUserAllCredentials());
  }

  SetRouteData() {
    this._activatedRoute.paramMap.subscribe({
      next: (response: any) => {
        let routeData = this._encryption.decryptionAES(response.params["data"])
        let data = JSON.parse(routeData)
        this._individualState.SetPorposalRouteData(data);
        this._individualState.SetProposalEncodedData(response.params["data"]);
      }
    })
  }

  // SetRouteData() {
  //   this._activatedRoute.params.subscribe({
  //     next: (response: any) => {
  //       console.log(response)
  //       this._individualState.SetProposalId(response.id);
  //       this._individualState.SetFinYear(response.year);
  //     }
  //   });
  // }

  SetUserId() {
    let userId: number = this._localStorage.GetUserAllCredentials().user_id
    this._individualState.SetUserId(userId)
  }

  linkArr: Array<LinkArr> = [
    {
      title: "SECTION 1",
      url: 'section-1'
    },
    {
      title: "SECTION 2",
      url: 'section-2'
    },
    {
      title: "SECTION 3",
      url: 'section-3'
    }
  ]

}


export interface LinkArr {
  title: string,
  url: string
}
