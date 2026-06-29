import { Pipe, PipeTransform } from "@angular/core";
import { differenceInHours, eachMonthOfInterval, getDaysInMonth } from 'date-fns';

@Pipe({
    name:"expenditure"
})

export class EstimateExpenditurePipe implements PipeTransform{

    transform(fromDate:string, toDate:string, salaryPerMonth?:any) {
        let contractStartDate,contractEndDate, salary
        
        if(contractStartDate != (""||null) || contractEndDate != (""||null) || salaryPerMonth != (""||null)){
            contractStartDate = fromDate
            contractEndDate = toDate
            salary = parseInt(salaryPerMonth)
        }
    
        let from = new Date(fromDate)
        let to = new Date(toDate)
        let result

        if(fromDate == "" || toDate == "" || to < from){
            result = null           
        }else{
            const numberOfMonths = eachMonthOfInterval({
                start: new Date(fromDate),
                end: new Date(toDate)
            })

            let totalNumberOfMonths = numberOfMonths.length
            //To ignore DST and only measure exact 24-hour periods
            const totalDays = Math.floor(differenceInHours(new Date(toDate), new Date(fromDate))/24)| 1
            let totalDaysInMonth = this.GetTotalDaysOfAllMonth(numberOfMonths)
            result =  parseFloat(this.GetEstimatedExpenditure(totalNumberOfMonths,salaryPerMonth,totalDays,totalDaysInMonth)) 
        }
        return result
    }

    CalculateEstimatedExpenditure(remainingDaysOfMonth:any,totalDaysInAMonth:any,salaryPerMonth:any){
        return  remainingDaysOfMonth * (salaryPerMonth / totalDaysInAMonth)
    }

    GetTotalDaysOfAllMonth(numberMonthArray:Array<any>){
        let daysinMonthArray:Array<any> = [] , result
        numberMonthArray.forEach( (element) => {
            let days = getDaysInMonth(element)
            daysinMonthArray.push(days)
        })
        result = daysinMonthArray.reduce( (a,b) => a + b,0)
        return result
    }

    GetEstimatedExpenditure(numberOfMonths:number,salary:number,totalWorkingDays:number,totalNumberOfDaysInMonth:number){
        return ((totalWorkingDays / totalNumberOfDaysInMonth) * (salary * numberOfMonths)).toFixed(2)
    }

}