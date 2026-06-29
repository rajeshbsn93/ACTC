import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { distinct, from, map, Observable} from 'rxjs';
import { IUserCredentials } from 'src/app/_common/interface/common.interface';
import { EncryptionService } from 'src/app/_common/services/encryption.service';
import { IndividualGetProposalList, ProposalsService } from 'src/app/_common/services/proposals.service';
import { StorageService } from 'src/app/_common/services/storage.service';

@Component({
  selector: 'app-proposals',
  templateUrl: './proposals.component.html',
  styleUrls: ['./proposals.component.scss'],
})
export class ProposalsComponent {
  userDetail!: IUserCredentials;
  proposalForm: FormGroup;

  constructor(private _router: Router, private _localStorage: StorageService, private _proposals: ProposalsService,
    private _fb: FormBuilder, private encrypt: EncryptionService) {
    this.userDetail = this._localStorage.GetUserAllCredentials();
    this.proposalForm = this.AddFormControl();
  }

  AddFormControl() {
    return this._fb.group({
      financial_year: ['all'],
      proposal_type: ['all'],
      proposal_status: ['all'],
      proposal_amount: ['all'],
    })
  }


  proposalAmount: Array<any> = []
  ngOnInit() {
    this.GetData();
    this.proposalAmount = [...proposalAmntArr];
  }


  proposals$!: Observable<any>
  masterProposalList: Array<IndividualGetProposalList> = []
  proposalList: Array<IndividualGetProposalList> = []
  proposalStatusList$: Observable<any> = new Observable()
  proposalStatusArr: Array<any> = []

  proposalYearRange$: Observable<any> = new Observable()
  proposalYearArr: Array<any> = []

  GetData() {
    this.proposals$ = this._proposals.IndividualGetProposalList(this.userDetail.fed_Id, this.userDetail.role_id).pipe(
      map(response => {
        let responseObs$ = from(response);
        this.masterProposalList = [...response];
        this.proposalList = [...response];

        this.proposalStatusList$ = responseObs$.pipe(distinct(ele => ele.Status), map((x, index) => {
          if (x.Status != null) this.proposalStatusArr[index] = x
          return true;
        }));

        this.proposalYearRange$ = responseObs$.pipe(distinct(ele => ele.year), map((x, index) => {

          if (x.year != null) this.proposalYearArr[index] = x
          return true;
        }));

        return true
      })
    )
  }

  SearchData(data: any) {
    console.log(data);
    this.CheckForProposalAmount(data.proposal_amount)
  }

  CheckForProposalAmount(data: string) {
    console.log(data)
    if (data == 'all') {
      this.proposalList = [...this.masterProposalList];
      return;
    }
    let amount = data.split(',').map(value => { return +value })
    this.proposalList = this.masterProposalList.filter(predicate => predicate.Proposed_Budget > amount[0] && predicate.Proposed_Budget < amount[1]);
  }

  getObject(data: IndividualGetProposalList) { return { Proposal_Id: data.Proposal_Id, year: data.year , Individual_Id:data.Individual_Id} }

  NavigateToIndividual(data: IndividualGetProposalList) {
    return (data.Status === 'Yet to be Submitted')?this.ProposalHeadCase(data) : '';
  }

  ProposalHeadCase(data:IndividualGetProposalList){
    switch(data.Proposal_Head){
      case ('National Coaching Camp'): 
        return this._router.navigate(['proposal-list/ncc', this.EncryptData(this.getObject(data))]);

      case ('International Exposure'):
        return this._router.navigate(['proposal-list/fe', this.EncryptData(this.getObject(data))]);

      case ('National Championship'):
        return this._router.navigate(['proposal-list/nc', this.EncryptData(data)]);

      case ('Remuneration to National Coaches/Support Staff'):
      case('Remuneration to International Coaches/Support Staff'):
      return this._router.navigate(['proposal-list/remuneration', this.EncryptData(data)]);
      
      default:
        return this._router.navigate(['proposal-list/equipment', this.EncryptData(data)]);
    }
  }

  EncryptData(data: unknown): string {
    return this.encrypt.encryptionAES(JSON.stringify(data))
  }

}

export interface ProposalAmount {
  min: number,
  max: number,
  amount: string
}


export const proposalAmntArr: ProposalAmount[] = [
  {
    amount: "Less than 1 Crore",
    min: 0,
    max: 10000000
  },
  {
    amount: "1-5 Crore",
    min: 10000000,
    max: 50000000
  },
  {
    amount: "5-10 Crore",
    min: 50000000,
    max: 100000000
  },
  {
    amount: "10-20 Crore",
    min: 100000000,
    max: 200000000
  },
  {
    amount: "20-30 Crore",
    min: 200000000,
    max: 300000000
  },
  {
    amount: "30-40 Crore",
    min: 300000000,
    max: 400000000
  },
  {
    amount: "40-50 Crore",
    min: 400000000,
    max: 500000000
  },
  {
    amount: "More than 50 Crore",
    min: 500000000,
    max: 0
  },
]
