import { AbstractControl, FormArray, FormGroup, ValidatorFn, Validators } from "@angular/forms"

/**
 * If nfs status is approved DO will not be able to edit anything. vice versa
 * @param roledId 
 * @param currentUser 
 * @returns boolean 
 */
export function EditableStatus(roledId: number, currentUser: number) {
    return (roledId == currentUser && (roledId == 47 || roledId == 106 || roledId == 1002)) ? true : false;
}

export const PatchFormControlValue = (formGroup: AbstractControl, formControlName: string, value: unknown) => {
    formGroup.get(formControlName)?.patchValue(value);
}

/**
 * 
 * @param formGroup FormGroup
 * @param formControlName string
 * @param validator add validator function E.g. Validators.required
 * @param type 0 for adding new validator, 1 for removing validator
 */
export const AddOrRemoveValidator = function(formGroup:AbstractControl,formControlName:string,validator:ValidatorFn,type:number) {
    if(type === 0)formGroup.get(formControlName)?.addValidators(validator);
    if(type === -1)formGroup.get(formControlName)?.removeValidators(validator)
    formGroup.get(formControlName)?.updateValueAndValidity();
}

export const DisableFormControl = (formGroup:AbstractControl,formControlName:string,status:boolean) => {
    status ? formGroup.get(formControlName)?.disable({onlySelf:true}) : formGroup.get(formControlName)?.enable({onlySelf:true});
}

export let GetFormControlValue = (formGroup: AbstractControl, formControlName: string) => {
    return formGroup.get(formControlName)?.value;
}

export let ConvertStringToCalendarDateFormat = (date: string | undefined | any) => {
    let dateTime = new Date(date);
    let result = new Intl.DateTimeFormat('ja-JP', { dateStyle: 'short', }).format(dateTime).split('/');
    console.log(result.join('-'));
    return result;
}


/******************************************************************************************************************************************************************
 * Common utility functions
 ******************************************************************************************************************************************************************/

export const CheckForInvalidNumber = (params:unknown) => {
    return (typeof params === "number") ? true : false;
}

export const CheckForValidString = (str:string) => {
    try {
        let res = str.toString();
        return (typeof res === 'string' && res.length <= 0) ? true : false;
    } catch (error) {
        return false
    }
    
}

export const CheckForNull = (str:unknown) => {
    return (typeof str === 'string' && str.length)
}

export const ConvertBooleanStringToBoolean = (status:unknown) => {
    let result;
    if(typeof status !== "boolean")result = (status === "true") ? true : false;
    else result = status;
    return result;
}

export const ConvertBooleanToBooleanString = (status: unknown): string => {

    let result;
    if (typeof status === "boolean") {
      result = status.toString();
    } else {
      result = "";
    }
    return result;
  };


/******************************************************
 * @function to add new @empty form field in @FormArray 
 ******************************************************/

/**
 * Used to add a @formgroup to @formArray
 * @fn @type FormGroup
 */
export function AddFormGroupToFormArray(formArr: FormArray, fn: FormGroup) {
    formArr.push(fn)
}

export function RemoveFormGroupFromFormArray(formArray: FormArray, index: number) {
    formArray.removeAt(index)
}

export function AddArrayFormControls(array: Array<unknown>, formArr: FormArray, fn: Function) {
    array.forEach(ele => {
        // AddFormGroupToFormArray(formArr,fn(ele))
        formArr.push(fn(ele))
    })
}