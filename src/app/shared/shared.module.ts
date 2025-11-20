import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';

import {SharedRoutingModule} from './shared-routing.module';
import {HttpClientModule} from '@angular/common/http';
import {ToastrModule} from 'ngx-toastr';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import { HttpErrRespHandlerService} from "./services";
import {FileUploadComponent} from './components/file-upload/file-upload.component';
import {FileUploadTriggerDirective} from "./directives/file-upload-trigger-directive";
import { SafeUrlPipePipe } from './pipes/safe-url-pipe.pipe';
import { SortPipe } from './pipes/sort.pipe';
import { VideoFileUploadComponent } from './components/video-file-upload/video-file-upload.component';
import { VideoFileUploadTriggerDirective } from './directives';
import { ConfirmationDialogComponent } from './components/confirmation-dialog/confirmation-dialog.component';
// import { DataTablesModule } from 'angular-datatables';
import { InvalidPageComponent } from './components/invalid-page/invalid-page.component';
import { ContactUsComponent } from './components/contact-us/contact-us.component';
import { CoreModule } from '../core/core.module';
import { AboutUsComponent } from './components/about-us/about-us.component';
import { InviteAgentComponent } from './components/invite-agent/invite-agent.component';
import { AssignPropertyToAgentComponent } from './components/assign-property-to-agent/assign-property-to-agent.component';
import { NgbAccordionModule, NgbDropdownModule, NgbModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { AssignAgentToPropertyComponent } from './components/assign-agent-to-property/assign-agent-to-property.component';
import { RegularUpdatesSlidesComponent } from './components/regular-updates-slides/regular-updates-slides.component';
import { NgxGalleryModule } from '@kolkov/ngx-gallery';
import { FileNotFoundComponent } from './components/file-not-found/file-not-found.component';
import { PropertiesForForm6Component } from './components/properties-for-form6/properties-for-form6.component';
import { ConfirmationForm6Component } from './components/confirmation-form6/confirmation-form6.component';
import { InviteLawyerComponent } from './components/invite-lawyer/invite-lawyer.component';
import { AssignPropertyToLawyerComponent } from './components/assign-property-to-lawyer/assign-property-to-lawyer.component';
import { AssignPropertyToBrokerComponent } from './components/assign-property-to-broker/assign-property-to-broker.component';
import { InviteBrokerComponent } from './components/invite-broker/invite-broker.component';
import { AgentPropertiesComponent } from './components/agent-properties/agent-properties.component';
import { LawyerPropertiesComponent } from './components/lawyer-properties/lawyer-properties.component';
import { BrokerPropertiesComponent } from './components/broker-properties/broker-properties.component';
import { AssignLawyerToPropertyComponent } from './components/assign-lawyer-to-property/assign-lawyer-to-property.component';
import { AssignBrokerToPropertyComponent } from './components/assign-broker-to-property/assign-broker-to-property.component';
import { TimerComponent } from './components/timer/timer.component';
import { PrivacyPolicyComponent } from './components/privacy-policy/privacy-policy.component';
import { DisclaimerComponent } from './components/disclaimer/disclaimer.component';
import { TermsOfServiceComponent } from './components/terms-of-service/terms-of-service.component';
import { UploadAppraisalValuationComponent } from './components/upload-appraisal-valuation/upload-appraisal-valuation.component';
import { FilterComponent } from './components/filter/filter.component';
import { InfiniteScrollModule } from 'ngx-infinite-scroll';
import { AudioCallComponent } from './components/audio-call/audio-call.component';
import { VideoCallComponent } from './components/video-call/video-call.component';
import { IncomingCallComponent } from './components/incoming-call/incoming-call.component';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { NotificationListComponent } from './components/notification-list/notification-list.component';
import { WriteReviewComponent } from './components/write-review/write-review.component';

@NgModule({
  declarations: [
    FileUploadComponent,
    FileUploadTriggerDirective,
    VideoFileUploadTriggerDirective,
    SafeUrlPipePipe,
    SortPipe,
    VideoFileUploadComponent,
    ConfirmationDialogComponent,
    InvalidPageComponent,
    ContactUsComponent,
    AboutUsComponent,
    InviteAgentComponent,
    AssignPropertyToAgentComponent,
    AssignAgentToPropertyComponent,
    RegularUpdatesSlidesComponent,
    FileNotFoundComponent,
    PropertiesForForm6Component,
    ConfirmationForm6Component,
    InviteLawyerComponent,
    AssignPropertyToLawyerComponent,
    AssignPropertyToBrokerComponent,
    InviteBrokerComponent,
    AgentPropertiesComponent,
    LawyerPropertiesComponent,
    BrokerPropertiesComponent,
    AssignLawyerToPropertyComponent,
    AssignBrokerToPropertyComponent,
    TimerComponent,
    PrivacyPolicyComponent,
    DisclaimerComponent,
    TermsOfServiceComponent,
    UploadAppraisalValuationComponent,
    FilterComponent,
    AudioCallComponent,
    VideoCallComponent,
    IncomingCallComponent,
    NotificationListComponent,
    WriteReviewComponent
   ],
  imports: [
    CommonModule,
    ToastrModule.forRoot({timeOut: 7000}),
    SharedRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    CoreModule,
    NgbDropdownModule,
    NgbAccordionModule,
    NgxGalleryModule,
    NgbPaginationModule,
    NgbModule,
    InfiniteScrollModule,
    NgxMaskDirective, 
    NgxMaskPipe
  ],
  exports: [
    FileUploadComponent,
    FileUploadTriggerDirective,
    VideoFileUploadTriggerDirective,
    SafeUrlPipePipe,
    SortPipe,
    VideoFileUploadComponent,
    ConfirmationDialogComponent,
    TimerComponent,
    AudioCallComponent,
    VideoCallComponent,
  ],
  providers: [
    HttpErrRespHandlerService,
    provideNgxMask()
  ]
})
export class SharedModule {
}
