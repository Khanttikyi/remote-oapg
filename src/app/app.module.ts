import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CoreModule } from './core/core.module';
import { LandingComponent } from './components/landing/landing.component';
import {
  NgbModule,
  NgbNavModule,
  NgbPaginationModule,
} from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from './shared/shared.module';
import { ToastrModule } from 'ngx-toastr';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { TokenInterceptor } from './utility/token.interceptor';
import { NgxSpinnerModule } from 'ngx-spinner';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { GooglePlaceModule } from 'ngx-google-places-autocomplete';
import { NgxGalleryModule } from '@kolkov/ngx-gallery';
import { AgmCoreModule } from '@agm/core';
import { SetProfileComponent } from './components/set-profile/set-profile.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MyProfileComponent } from './components/my-profile/my-profile.component';
import { ChangePasswordComponent } from './components/change-password/change-password.component';
import { NgxOtpInputModule } from 'ngx-otp-input';
import { SearchResultComponent } from './components/search-result/search-result.component';
import { SignDeedComponent } from './components/sign-deed/sign-deed.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { InfiniteScrollModule } from 'ngx-infinite-scroll';
import { LawyerDetailComponent } from './components/lawyer-detail/lawyer-detail.component';
import { BrokerDetailComponent } from './components/broker-detail/broker-detail.component';
import { ViewAgentPropertiesComponent } from './components/view-agent-properties/view-agent-properties.component';
import { ManagePointsComponent } from './components/manage-points/manage-points.component';
import { ManageTitleSearchComponent } from './components/manage-title-search/manage-title-search.component';
import { ListTitleSearchDocumentsComponent } from './components/list-title-search-documents/list-title-search-documents.component';
import { environment } from 'src/environments/environment';
import { ServiceWorkerModule } from '@angular/service-worker';
import { CallComponent } from './components/call/call.component';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { CalendarComponent } from './components/calendar/calendar.component';
import { FullCalendarModule } from '@fullcalendar/angular';
import { UnsubscribeMailComponent } from './components/unsubscribe-mail/unsubscribe-mail.component';

@NgModule({
  declarations: [
    AppComponent,
    LandingComponent,
    SetProfileComponent,
    MyProfileComponent,
    ChangePasswordComponent,
    SearchResultComponent,
    SignDeedComponent,
    LawyerDetailComponent,
    BrokerDetailComponent,
    ViewAgentPropertiesComponent,
    ManagePointsComponent,
    ManageTitleSearchComponent,
    ListTitleSearchDocumentsComponent,
    CallComponent,
    CalendarComponent,
    UnsubscribeMailComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    FormsModule,
    ReactiveFormsModule,
    CoreModule,
    SharedModule,
    NgbModule,
    CarouselModule,
    HttpClientModule,
    NgxSpinnerModule,
    ToastrModule.forRoot({
      timeOut: 3000, // 3 seconds
      closeButton: true,
      progressBar: true,
      maxOpened: 1,
      newestOnTop: true,
    }),
    NgMultiSelectDropDownModule.forRoot(),
    GooglePlaceModule,
    NgxGalleryModule,
    AgmCoreModule.forRoot({
      apiKey: 'AIzaSyAUvOnevpNCXu1X-CYZy-gehROkDTNZ7MA',
      libraries: ['places'],
    }),
    InfiniteScrollModule,
    NgxOtpInputModule,
    NgbNavModule,
    NgbPaginationModule,
    NgSelectModule,
    ServiceWorkerModule.register('/my-service-worker.js', {
      enabled: true,
      // Register the ServiceWorker as soon as the application is stable
      // or after 30 seconds (whichever comes first).
      registrationStrategy: 'registerWhenStable:30000'
    }),
    NgxMaskDirective, 
    NgxMaskPipe,
    FullCalendarModule
  ],
  exports: [NgxSpinnerModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: TokenInterceptor,
      multi: true,
    },
    provideNgxMask()
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
