import { NgModule } from '@angular/core';
import { ManageActcCategoriesComponent } from './manage-actc-categories/manage-actc-categories.component';
import { ActcListComponent } from './manage-actc-list/manage-actc-list.component';
import { ManageActcComponent } from './manage-actc.component';
import { PresentPerformanceComponent } from './manage-actc-categories/present-performance/present-performance.component';
import { FundingPatternComponent } from './manage-actc-categories/funding-pattern/funding-pattern.component';
import { BudgetSynopsisComponent } from './manage-actc-categories/proposed-actc/budget-synopsis-proposed-actc/budget-synopsis-proposed-actc.component';
import { ProposedActcComponent } from './manage-actc-categories/proposed-actc/proposed-actc.component';
import { SharedModule } from 'src/app/_common/shared.module';
import { KraMilestonesComponent } from './manage-actc-categories/kra-milestones/kra-milestones.component';
import { SeniorComponent } from './manage-actc-categories/proposed-actc/senior/senior.component';
import { JuniorComponent } from './manage-actc-categories/proposed-actc/junior/junior.component';
import { JuniorDevelopmentProgramComponent } from './manage-actc-categories/strategic-initiative/junior-development-program-strategic-initiative/junior-development-program-strategic-initiative.component';
import { CoachesDevelopmentProgramComponent } from './manage-actc-categories/strategic-initiative/coaches-development-program-strategic-initiative/coaches-development-program-strategic-initiative.component';
import { ReleaseMomComponent } from './release-mom/release-mom.component';
import { ManageActcRoutingModule } from './manage-actc.routing';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { StrategicInitiativeComponent } from './manage-actc-categories/strategic-initiative/strategic-initiative.component';
import { TypeOfPipe } from 'src/app/_common/pipes/typeof.pipe';
import { PreviewMomComponent } from './preview-mom/preview-mom.component';
import { CommentBoxComponent } from 'src/app/_common/components/comment-box/comment-box.component';
import { MultiplicationPipe } from 'src/app/_common/pipes/multiplication.pipe';

@NgModule({
  declarations: [
    ManageActcComponent,
    ManageActcCategoriesComponent,
    ActcListComponent,
    PresentPerformanceComponent,
    FundingPatternComponent,
    KraMilestonesComponent,
    BudgetSynopsisComponent,
    ProposedActcComponent,
    SeniorComponent,
    JuniorComponent,
    JuniorDevelopmentProgramComponent,
    CoachesDevelopmentProgramComponent,
    ReleaseMomComponent,
    StrategicInitiativeComponent,
    TypeOfPipe,
    PreviewMomComponent,
    CommentBoxComponent
  ],
  imports: [
    SharedModule,
    ManageActcRoutingModule,
    AngularEditorModule,
    MultiplicationPipe
  ],
  exports: [],
})
export class ManageActcModule {}
