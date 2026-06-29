import { ElementRef } from '@angular/core';
import * as XLSX from 'xlsx'

export function GetLastFourYears(year:number){
    let response:Array<number> = []
    for(let i =0 ; i < 4 ;  i++ )response.push(--year)
    return response
}

export function exportExcel(nativeElement:ElementRef, fileName:string){
    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(nativeElement);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    XLSX.writeFile(wb, fileName+'.xlsx');
}