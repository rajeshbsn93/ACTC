import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

import { IUserCredentials, IProposalRouteData } from "../../_common/interface/common.interface";
import { IndividualGetProposalList } from "../../_common/services/proposals.service";

@Injectable({
  providedIn: 'any'
})

export class ProposalListState {

  constructor() { }

  private proposalId = new BehaviorSubject<string | number>('default');
  private remunerationLevel = new BehaviorSubject<string>('default');
  private FinYear = new BehaviorSubject<number | string>('default')
  private userId = new BehaviorSubject<number>(0);
  private roleId = new BehaviorSubject<number>(0);
  private userCred = new BehaviorSubject<Partial<IUserCredentials>>({});
  private loader = new BehaviorSubject<Partial<LoaderStatus>>({ status: false, text: 'default' });
  private porposalRouteData = new BehaviorSubject<Partial<IndividualGetProposalList>>({})
  private proposalEncodedData = new BehaviorSubject< Partial<IndividualGetProposalList> >({})

  readonly userId$ = this.userId.asObservable();
  readonly proposalId$ = this.proposalId.asObservable();
  readonly roleId$ = this.roleId.asObservable();
  readonly userCredentials$ = this.userCred.asObservable();
  readonly loaderStatusForNcc$ = this.loader.asObservable();
  readonly remunerationLevel$ = this.remunerationLevel.asObservable();
  readonly FinYear$ = this.FinYear.asObservable();
  readonly porposalRouteData$ = this.porposalRouteData.asObservable();
  readonly proposalEncodedData$ = this.proposalEncodedData.asObservable();

  SetNccLoaderStatus(loaderStatus:Partial<LoaderStatus> ) { this.loader.next(loaderStatus); }
  SetProposalId(data: string | number) { this.proposalId.next(data); }
  SetUserId(data: number) { this.userId.next(data); }
  SetRoleId(data: number) { this.roleId.next(data); }
  SetUserCredentials(data: IUserCredentials) { this.userCred.next(data); }
  SetremunerationLevel(level: string) { this.remunerationLevel.next(level); }
  SetFinYear(year: number | string) { this.FinYear.next(year); }
  SetPorposalRouteData(data: IProposalRouteData) { this.porposalRouteData.next(data) };
  // SetProposalEncodedData(data: any) { this.proposalEncodedData.next(data) };
  SetProposalEncodedData(data: IndividualGetProposalList) { this.proposalEncodedData.next(data) };
}

export interface LoaderStatus {
  status: boolean,
  text: string
}