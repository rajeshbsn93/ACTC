import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALIDATORS, NG_VALUE_ACCESSOR } from '@angular/forms';

// export const CALENDAR_CONTROL_VALUEACCESSOR = {

// }
@Component({
  selector: 'actc-calendar',
  standalone: true,
  imports: [],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers:[
    {
      provide:NG_VALUE_ACCESSOR,
      useClass:CalendarComponent,
      multi:true
    },
  ]
})
export class CalendarComponent implements ControlValueAccessor {

  @Input() minDate:string = '';
  @Input() maxdate:string = '';

  onChange = () => {};
  onTouch = () => {};

  writeValue(obj: any): void {
    this.onChange = obj;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  
  registerOnTouched(fn: any): void {
    this.onTouch = fn;
  }

  disabled:boolean = false
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
  
  DateChange(date:string){
    this.onChange;
    this.onTouch;
    console.log(date);
  }

}
