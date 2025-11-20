import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BuilderRoutingModule } from './builder-routing.module';
import { BuilderComponent } from './builder.component';
import { ProjectsComponent } from './components/projects/projects.component';
import { ViewProjectComponent } from './components/view-project/view-project.component';
import { CreateProjectComponent } from './components/create-project/create-project.component';
import { CoreModule } from '../core/core.module';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { AddPropertyComponent } from './components/add-property/add-property.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbAccordionModule, NgbDropdownModule, NgbModule, NgbNavModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { SharedModule } from '../shared/shared.module';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { GooglePlaceModule } from 'ngx-google-places-autocomplete';
import { ViewPropertyComponent } from './components/view-property/view-property.component';
import { NgxGalleryModule } from '@kolkov/ngx-gallery';
import { AgmCoreModule } from '@agm/core';
import { AgentsComponent } from './components/agents/agents.component';
import { AgentDetailComponent } from './components/agent-detail/agent-detail.component';
import { CreateCompanyComponent } from './components/create-company/create-company.component';
import { ListCompaniesComponent } from './components/list-companies/list-companies.component';
import { LawyersComponent } from './components/lawyers/lawyers.component';
import { RequestToContactComponent } from './components/request-to-contact/request-to-contact.component';
import { RequestToContactBrokerComponent } from './components/request-to-contact-broker/request-to-contact-broker.component';
import { BrokersComponent } from './components/brokers/brokers.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { ViewEoisComponent } from './components/view-eois/view-eois.component';
import { AddContractDetailsComponent } from './components/add-contract-details/add-contract-details.component';
import { SubUsersComponent } from './components/sub-users/sub-users.component';
import { AddSubUserComponent } from './components/add-sub-user/add-sub-user.component';
import { ClientsComponent } from './components/clients/clients.component';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';


@NgModule({
  declarations: [
    BuilderComponent,
    ProjectsComponent,
    ViewProjectComponent,
    CreateProjectComponent,
    DashboardComponent,
    AddPropertyComponent,
    ViewPropertyComponent,
    AgentsComponent,
    AgentDetailComponent,
    CreateCompanyComponent,
    ListCompaniesComponent,
    LawyersComponent,
    RequestToContactComponent,
    RequestToContactBrokerComponent,
    BrokersComponent,
    ViewEoisComponent,
    AddContractDetailsComponent,
    SubUsersComponent,
    AddSubUserComponent,
    ClientsComponent
  ],
  imports: [
    CommonModule,
    BuilderRoutingModule,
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
  ]
})
export class BuilderModule { }
