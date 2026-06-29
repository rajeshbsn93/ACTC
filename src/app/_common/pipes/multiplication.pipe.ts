import { Pipe, PipeTransform, ɵɵsetComponentScope } from '@angular/core';

@Pipe({
    name:'multiplication',
    standalone:true
})

export class MultiplicationPipe implements PipeTransform {

    transform(...arrayOfNumbers:Array<any>) {
        let result, valueType
        const newArray = arrayOfNumbers.flat()
        valueType = newArray.map( element => parseInt(element)).every(element => (typeof element === "number" && isNaN(element) === false));
        // if(valueType) result = Math.fround(newArray.reduce( (accumulatedValue,currentValue) => accumulatedValue * currentValue)).toFixed(2)
        result = valueType ? newArray.reduce( (accumulatedValue,currentValue) => accumulatedValue * currentValue).toFixed(2) : ''
        return result
    }

} 