import { Pipe, PipeTransform } from "@angular/core";
import { DateDifference } from "../utilities/nsf.util";

@Pipe({
    name:'dateDifference',
    standalone:false
})

export class DateDifferencePipe implements PipeTransform{

    transform(fromDate:any, toDate:any) {
        let res = DateDifference(fromDate,toDate)
        if(res === ""){
            return ""
        }
        return +res + 1
    }

}

