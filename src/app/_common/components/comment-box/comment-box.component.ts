import {
  ChangeDetectionStrategy,Component,
  Input } from '@angular/core';
import { ACTCGetMOMComments } from '../../services/manage-actc/release-mom-service.service';

@Component({
  selector: 'actc-comment-box',
  templateUrl: './comment-box.component.html',
  styles: [
    `
      .custom-sidebar-mom {
        max-height: 735px;
        overflow-x: inherit;
        overflow-y: scroll;
      }
      .back-to-sdo{
        background-color: #ffeaa9;
        color: #080600;
        border: 1px solid #f5b708;
      }
      .approved{
        background-color: #d9f0dd;
        color: #000000;
        border: 1px solid #44935a;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommentBoxComponent {
  @Input() commentList: Array<ACTCGetMOMComments> | undefined;
}
