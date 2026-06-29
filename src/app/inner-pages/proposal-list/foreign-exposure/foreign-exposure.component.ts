import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { IUserCredentials } from 'src/app/_common/interface/common.interface';
import { ProposalListState } from 'src/app/inner-pages/proposal-list/proposal-list.state';
import { EncryptionService } from 'src/app/_common/services/encryption.service';
import { IndividualGetProposalList } from 'src/app/_common/services/proposals.service';
import { StorageService } from 'src/app/_common/services/storage.service';
import { AsyncPipe, DatePipe, JsonPipe, NgFor, NgIf } from '@angular/common';
import { Observable, Subject, forkJoin, map } from 'rxjs';
import { GetBudgetDetail } from 'src/app/_common/interface/individuals/fe.interface';
import { FeDoSdoService } from 'src/app/_common/services/individuals/fe-do-sdo.service';

@Component({
  selector: 'app-foreign-exposure',
  templateUrl: './foreign-exposure.component.html',
  styleUrls: ['./foreign-exposure.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [RouterModule, NgFor, NgIf, AsyncPipe, JsonPipe, DatePipe],
  providers: [FeDoSdoService]
})
export class ForeignExposureComponent implements OnInit {

  constructor(private _activatedRoute: ActivatedRoute, private _dataSevice: ProposalListState, private _localStorage: StorageService, private _encrypt: EncryptionService, private _ref: ChangeDetectorRef, private _feDoSdo: FeDoSdoService) { }

  porposalListData!: IndividualGetProposalList;
  userDetail!: IUserCredentials;
  unsubscribe: Subject<any> = new Subject();
  BudgetDetail: GetBudgetDetail | any;
  getCommonData$: Observable<any> = new Observable();

  ngOnInit() {
    this.userDetail = this._localStorage.GetUserAllCredentials();
    this.SetRouteData();
    this.getFeDoSdoBudgetDetails();
  }

  getFeDoSdoBudgetDetails() {
    let budgetDetails$ = this._feDoSdo.GetBudgetDetail(this.porposalListData.Individual_Id);
    let fePorposalDetails$ = this._feDoSdo.GetFeProposalDetails(this.porposalListData.Individual_Id)
    this.getCommonData$ = forkJoin([budgetDetails$, fePorposalDetails$]).pipe(
      map(([budgetDetails, fePorposalDetails]) => {
        return [fePorposalDetails[0], budgetDetails];
      })
    )
  }

  linkArr: Array<FeLinkArr> = [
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

  doSdolinkArr: Array<FeLinkArr> = [
    {
      title: "PROPOSAL NAME",
      url: 'porposal-name'
    },
    {
      title: "EXAMINATION OF PART A",
      url: 'examination-part-A'
    },
    {
      title: "EXAMINATION OF PART B",
      url: 'examination-part-B'
    },
    {
      title: "EXAMINATION OF PART C",
      url: 'examination-part-C'
    },
    {
      title: "EXAMINATION OF PART D",
      url: 'examination-part-D'
    },
    {
      title: "FINANCIAL SUMMARY",
      url: 'final-summary'
    }
  ]

  SetRouteData() {
    this._activatedRoute.paramMap.subscribe({
      next: (response: any) => {
        let routeData = this._encrypt.decryptionAES(response.params["data"])
        this.porposalListData = JSON.parse(routeData);
        console.log(this.porposalListData)
        this._dataSevice.SetPorposalRouteData(this.porposalListData);
        this._dataSevice.SetProposalEncodedData(response.params["data"]);
        this._dataSevice.SetUserId(this.userDetail.user_id);
        this._dataSevice.SetRoleId(this.userDetail.role_id);
      }
    });
  }

  get roleBaseTemplate() {
    return this.userDetail.role_id == 1002 ? true : false;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next(1);
    this.unsubscribe.complete();
  }
}

export interface FeLinkArr {
  title: string,
  url: string
}
