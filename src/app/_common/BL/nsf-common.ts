// export function GetCompetitionListAgOg(masterarray:Array<any>,year:any,isAgOg:boolean):Array<any>{
//     let response:Array<any> = masterarray.filter(ele => ele.tournament_year == year && 
//         ele.tournament_level == 'International' && ele.is_AgOgCG == isAgOg)
//     return response    
// }

export class NsfCommonBL {

    GetCompetitionListAgOg(masterarray: Array<any>, year: any, isAgOg: boolean, ageCategory: string,sectionName:string): Array<any> {
        if(sectionName=='firstStep' ||sectionName == 'secondStep') return this.FilterArrayAgOg(masterarray, year, isAgOg, ageCategory)
        else return this.FilterArray(masterarray, year, ageCategory)
    }

    private FilterArrayAgOg(masterarray: Array<any>, year: any, isAgOg: boolean, ageCategory: string): Array<any> {
        let response: Array<any> = masterarray.filter(ele => ele.tournament_year == year &&
            ele.tournament_level == 'International' && ele.is_AgOgCG == isAgOg && ele.age_category == ageCategory)
        return response
    }
    private FilterArray(masterarray: Array<any>, year: any, ageCategory: string): Array<any> {
        let response: Array<any> = masterarray.filter(ele => ele.tournament_year == year &&
            ele.tournament_level == 'International' && ele.age_category == ageCategory)
        return response
    }
}