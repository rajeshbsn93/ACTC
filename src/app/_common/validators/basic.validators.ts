import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";

export function MobileNumberValidator(){

}

export function AlphanumericValidator(control:AbstractControl):ValidationErrors | null {
    let regEx = /^[A-Za-z0-9]+$/
    let controlValue = control.value

    return (controlValue === null || controlValue === " " || controlValue === "") ? null : CheckForError()
    
    function CheckForError(){
        return (!regEx.test(controlValue))?{ 'invalidAlphaNum' : true } : null
    }

}

export function CustomAlphanumericValidator(upto:number):ValidatorFn{
    return (control:AbstractControl):ValidationErrors|null =>{
        let regEx = AlphanumericCase(upto);
        let controlValue = control.value
        
        return (controlValue === null || controlValue === " " || controlValue === "") ? null : CheckValidRegEx(regEx,controlValue)
    }
}

function AlphanumericCase(upto:number){
    let response;
    switch (upto) {
        case 100:
            response = /^[\w\s]{0,100}$/;
            break;
        default:
            response = /^[\w\s]+$/
            break;
    }
    return response;
}

/**********************************************************************************************************************************************************************
 * 
 * @param upto => param for validation upto specific length
 * @returns 
 **********************************************************************************************************************************************************************/

export function CustomNumericValidator(upto:number){
    return (control:AbstractControl):ValidationErrors|null =>{
        let regEx = NumericCase(upto);
        let controlValue = control.value
        
        return (controlValue === null || controlValue === " " || controlValue === "") ? null : CheckValidRegEx(regEx,controlValue)
    }
}

function NumericCase(upto:number){
    let response;
    switch (upto) {
        case 3:
            response = /^[\d]{0,3}$/;
            break;
        case 2:
            response = /^[\d]{0,2}$/;
            break;
        case 4:
            response = /^[\d]{0,4}$/;
            break;
        case 10:
            response = /^[\d]{0,10}$/;
            break;
        default:
            response = /^[\d]+$/
            break;
    }
    return response;
}


export function CustomFloatValidation(predecimanl:number,postDecimal:number){
    
}

/********************************************************************************************************************************************************************/

export function CustomNumericLengthValidator(control:AbstractControl):ValidationErrors | null{
    console.log(control.value);
    return {"pattern":false}
}

export function NumericLengthValidatorUptoTwo(control:AbstractControl):ValidationErrors | null{
    let regEx = /^[0-9]{0,2}$/
    let controlValue = control.value

    return (controlValue === null || controlValue === " " || controlValue === "") ? null : CheckForError()

    function CheckForError(){
        return (!regEx.test(controlValue))?{ 'numExceedsTwo' : true } : null
    }
}

export function GenericNumericLengthValidator(from:number,to:number):ValidatorFn{
    let regEx:RegExp,controlValue
    return (control:AbstractControl):ValidationErrors | null => {
        if(from == 1 && to == 2) regEx = /^(?!(0))[0-9]{1,2}$/
        if(from == 1 && to == 3) regEx = /^(?!(0))[0-9]{1,3}$/
        controlValue = control.value

        if(controlValue == (null||undefined) || controlValue == "" )CheckForError(regEx,controlValue);
        return null;
    } 
}


 function CheckForError(regEx:RegExp,controlValue:any){
    return (!regEx.test(controlValue))?{ 'invalid' : true } : null;
}

function CheckValidRegEx(regEx:RegExp,controlValue:any){
    return (!regEx.test(controlValue))?{ 'invalid' : true } : null;
}

