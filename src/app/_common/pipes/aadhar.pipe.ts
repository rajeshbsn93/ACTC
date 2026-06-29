import { Pipe, PipeTransform } from "@angular/core";
import { CheckForValidString } from "../services/manage-actc/common.service";

@Pipe({
    name:"aadhar",
    standalone:true,
})

export class AadharPipe implements PipeTransform {

    transform(value: string, separator:string) {
        return CheckForValidString(value) ? value.toString().match(/\d{4}/g)?.join(separator) : "";
    }
}