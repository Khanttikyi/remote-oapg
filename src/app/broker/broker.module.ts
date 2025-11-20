import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BrokerRoutingModule } from './broker-routing.module';
import { BrokerComponent } from './broker.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { NgbAccordionModule, NgbDropdownModule, NgbModule, NgbNavModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '../shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CoreModule } from '../core/core.module';
import { MyBuyersComponent } from './components/my-buyers/my-buyers.component';
import { FinanceApplicationsComponent } from './components/finance-applications/finance-applications.component';
import { FinanceStatusComponent } from './components/finance-status/finance-status.component';
import { MyBuildersComponent } from './components/my-builders/my-builders.component';
import { ViewPropertyComponent } from './components/view-property/view-property.component';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { GooglePlaceModule } from 'ngx-google-places-autocomplete';
import { NgxGalleryModule } from '@kolkov/ngx-gallery';
import { AgmCoreModule } from '@agm/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { ViewEoisComponent } from './components/view-eois/view-eois.component';
import { ProjectsComponent } from './components/projects/projects.component';
import { ViewProjectComponent } from './components/view-project/view-project.component';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';


@NgModule({
  declarations: [
    BrokerComponent,
    DashboardComponent,
    MyBuyersComponent,
    FinanceApplicationsComponent,
    FinanceStatusComponent,
    MyBuildersComponent,
    ViewPropertyComponent,
    ViewEoisComponent,
    ProjectsComponent,
    ViewProjectComponent
  ],
  imports: [
    CommonModule,
    BrokerRoutingModule,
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
  providers: [
    provideNgxMask()
  ],
})
export class BrokerModule { }
