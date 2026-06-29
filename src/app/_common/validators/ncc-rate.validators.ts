import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";

export function NccRateValidator(frmCntrlName:string, ):ValidatorFn {
    return (control:AbstractControl):ValidationErrors => {
        let frmValue = control.get(frmCntrlName)?.value
        console.log(frmValue)
        return { 'outOfRange':true }
    }
}