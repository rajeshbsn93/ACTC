import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../../core-services/http.service';
import { IGetPartBSectionFourData, IGetPartBSectionThreeData } from './part-b.services';

@Injectable({
  providedIn: 'any'
})
export class PartCService {

  constructor(private api: HttpService) { }

  // part c-1
  Get_SportBriefIntroduction_Junior(ACTC_ID: number) {
    return this.api.getACTC('PartC/Get_SportBriefIntroduction_Junior?ACTC_ID=' + ACTC_ID)
  }

  Save_SportBriefIntroduction_Junior(user_id: number, year: number, sporthistorydata: any, CompetionListList: any) {
    return this.api.postACTC('PartC/Save_SportBriefIntroduction_Junior?year=' + year + '&user_id=' + user_id, {
      sporthistorydata,
      CompetionListList: CompetionListList
    })
  }

  // part c-2
  Get_OutstandingPerformance_Junior(ACTC_ID: number): Observable<any> {
    return this.api.getACTC('PartC/Get_OutstandingPerformance_Junior?ACTC_ID=' + ACTC_ID)
  }

  Save_OutstandingPerformance_Junior(user_id: number, year: number, sportId: number, ACTC_ID: number, formData: any, Competetion_Acheivment: any) {
    return this.api.postACTC('PartC/Save_OutstandingPerformance_Junior?user_id=' + user_id + '&sport=' + sportId + '&year=' + year + '&ACTC_ID=' + ACTC_ID, {
      CompetetionPerformanceList: [
        ...formData
      ],
      Comptetion_Acheivment: [
        ...Competetion_Acheivment
      ]
    })
  }

  // part c-3

  Get_NationalChampionship_Report_Junior(ACTC_ID: number, category: string): Observable<IGetPartBSectionThreeData[]> {
    return this.api.getACTC('PartC/Get_NationalChampionship_Report_Junior?ACTC_ID=' + ACTC_ID + '&Category=' + category)
  }

  Save_NationalChampionship_Report_Junior(user_id: number, year: number, sportId: number, ACTC_ID: number, formData: any,) {
    return this.api.postACTC('PartC/Save_NationalChampionship_Report_Junior?user_id=' + user_id + '&year=' + year + '&sportId=' + sportId + '&ACTC_ID=' + ACTC_ID, [
      ...formData
    ])
  }

  // part c-4
  Get_ACTC_Junior(ACTC_ID: number): Observable<IGetPartBSectionFourData> {
    return this.api.getACTC('PartC/Get_ACTC_Junior?ACTC_ID=' + ACTC_ID)
  }

  Save_ACTC_Junior(user_id: number, year: number, sportId: number, ACTC_ID: number, formData: any,) {
    return this.api.postACTC('PartC/Save_ACTC_Junior?user_id=' + user_id + '&sport=' + sportId + '&year=' + year + '&ACTC_ID=' + ACTC_ID,
      formData)
  }

}
