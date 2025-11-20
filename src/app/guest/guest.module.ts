import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GuestRoutingModule } from './guest-routing.module';
import { GuestComponent } from './guest.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { GuestAgentsComponent } from './components/guest-agents/guest-agents.component';
import { GuestSellersComponent } from './components/guest-sellers/guest-sellers.component';
import { GuestLawyersComponent } from './components/guest-lawyers/guest-lawyers.component';
import { GuestBrokersComponent } from './components/guest-brokers/guest-brokers.component';
import { GuestSearchComponent } from './components/guest-search/guest-search.component';
import { CoreModule } from '../core/core.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ViewPropertyComponent } from './components/view-property/view-property.component';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { NgxGalleryModule } from '@kolkov/ngx-gallery';
import { AgmCoreModule } from '@agm/core';


@NgModule({
  declarations: [
    GuestComponent,
    GuestSellersComponent,
    GuestAgentsComponent,
    GuestLawyersComponent,
    GuestBrokersComponent,
    GuestSearchComponent,
    ViewPropertyComponent
  ],
  imports: [
    CommonModule,
    GuestRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    CoreModule,
    NgbModule,
    CarouselModule,
    NgxGalleryModule,
    AgmCoreModule,
  ]
})
export class GuestModule { }
