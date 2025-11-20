import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AgentRoutingModule } from './agent-routing.module';
import { AgentComponent } from './agent.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { CoreModule } from '../core/core.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MyBuildersComponent } from './components/my-builders/my-builders.component';
import { NgbAccordionModule, NgbDropdownModule, NgbModalModule, NgbModule, NgbNavModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { LeadsComponent } from './components/leads/leads.component';
import { AppliedFinanceListComponent } from './components/applied-finance-list/applied-finance-list.component';
import { AppliedFinanceStatusComponent } from './components/applied-finance-status/applied-finance-status.component';
import { ApplyForFinanceComponent } from './components/apply-for-finance/apply-for-finance.component';
import { SharedModule } from '../shared/shared.module';
import { ViewPropertyComponent } from './components/view-property/view-property.component';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { GooglePlaceModule } from 'ngx-google-places-autocomplete';
import { NgxGalleryModule } from '@kolkov/ngx-gallery';
import { AgmCoreModule } from '@agm/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { ViewEoisComponent } from './components/view-eois/view-eois.component';
import { SearchResultComponent } from './components/search-result/search-result.component';
import { RecordASaleComponent } from './components/record-a-sale/record-a-sale.component';
import { CookieService } from 'ngx-cookie-service';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { ScheduleComponent } from './components/schedule/schedule.component';
import { FollowUpsComponent } from './components/follow-ups/follow-ups.component';

@NgModule({
  declarations: [
    AgentComponent,
    DashboardComponent,
    MyBuildersComponent,
    LeadsComponent,
    AppliedFinanceListComponent,
    AppliedFinanceStatusComponent,
    ApplyForFinanceComponent,
    ViewPropertyComponent,
    ViewEoisComponent,
    SearchResultComponent,
    RecordASaleComponent,
    ScheduleComponent,
    FollowUpsComponent
  ],
  imports: [
    CommonModule,
    AgentRoutingModule,
    CoreModule,
    FormsModule,
    ReactiveFormsModule,
    NgbAccordionModule,
    NgbDropdownModule,
    NgMultiSelectDropDownModule,
    NgbPaginationModule,
    SharedModule,
    NgbModule,
    CarouselModule,
    GooglePlaceModule,
    NgbNavModule,
    NgxGalleryModule,
    AgmCoreModule,
    NgSelectModule,
    NgxMaskDirective, 
    NgxMaskPipe
  ],
  providers:[CookieService, provideNgxMask()]
})
export class AgentModule { }
