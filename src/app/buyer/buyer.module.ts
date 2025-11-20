import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BuyerRoutingModule } from './buyer-routing.module';
import { BuyerComponent } from './buyer.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { LawyersComponent } from './components/lawyers/lawyers.component';
import { RequestToContactComponent } from './components/request-to-contact/request-to-contact.component';
import { CoreModule } from '../core/core.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbAccordionModule, NgbDropdownModule, NgbModule, NgbNavModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { SharedModule } from '../shared/shared.module';
import { BrokersComponent } from './components/brokers/brokers.component';
import { RequestBrokerToContactComponent } from './components/request-broker-to-contact/request-broker-to-contact.component';
import { ApplyForFinanceComponent } from './components/apply-for-finance/apply-for-finance.component';
import { AppliedFinanceListComponent } from './components/applied-finance-list/applied-finance-list.component';
import { AppliedFinanceStatusComponent } from './components/applied-finance-status/applied-finance-status.component';
import { ViewPropertyComponent } from './components/view-property/view-property.component';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { GooglePlaceModule } from 'ngx-google-places-autocomplete';
import { NgxGalleryModule } from '@kolkov/ngx-gallery';
import { AgmCoreModule } from '@agm/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { AssignAgentToDealComponent } from './modals/assign-agent-to-deal/assign-agent-to-deal.component';
import { InfiniteScrollModule } from 'ngx-infinite-scroll';
import { FindAAgentComponent } from './components/find-a-agent/find-a-agent.component';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { FavouritesComponent } from './components/favourites/favourites.component';


@NgModule({
  declarations: [
    BuyerComponent,
    DashboardComponent,
    LawyersComponent,
    RequestToContactComponent,
    BrokersComponent,
    RequestBrokerToContactComponent,
    ApplyForFinanceComponent,
    AppliedFinanceListComponent,
    AppliedFinanceStatusComponent,
    ViewPropertyComponent,
    AssignAgentToDealComponent,
    FindAAgentComponent,
    FavouritesComponent
  ],
  imports: [
    CommonModule,
    BuyerRoutingModule,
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
    InfiniteScrollModule,
    NgxMaskDirective, 
    NgxMaskPipe
  ],
  providers: [
    provideNgxMask()
  ]
})
export class BuyerModule { }
