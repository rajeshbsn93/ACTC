import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { IUserCredentials } from 'src/app/_common/interface/common.interface';
import { EditableStatus } from 'src/app/_common/services/manage-actc/common.service';
import { INSFInfo } from '../../manage-actc-list/manage-actc-list.component';

@Component({
  selector: 'strategic-initiative',
  templateUrl: './strategic-initiative.component.html',
  styleUrls: ['./strategic-initiative.component.scss']
})
export class StrategicInitiativeComponent implements OnInit {
  @Input() userData!:IUserCredentials
  @Input() year:any
  @Input() routeData!:INSFInfo

  
  btnTitleAndId = [
    { title: 'JUNIOR DEVELOPMENT PROGRAM UNDER KHELO INDIA', id: 1},
    { title: 'COACHES/REFEREE DEVELOPMENT PLAN', id: 2},
  ];

  constructor() { }
  editable!:boolean
  ngOnInit() {
    this.editable = EditableStatus(this.userData.role_id,this.routeData.currentUser)
  }

  navButtonDefault: number = 1;
  ToggleSection(data: any) {
    this.navButtonDefault = data.id;
  }

  @Output() dataFromChild:EventEmitter<any> = new EventEmitter()
  GoToPreviousSection(section:number){
    this.dataFromChild.emit(section)
  }

}
