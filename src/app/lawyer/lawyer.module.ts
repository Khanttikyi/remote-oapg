import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LawyerRoutingModule } from './lawyer-routing.module';
import { LawyerComponent } from './lawyer.component';
import { CoreModule } from '../core/core.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbAccordionModule, NgbDropdownModule, NgbModule, NgbNavModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '../shared/shared.module';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { MyBuildersComponent } from './components/my-builders/my-builders.component';
import { MyBuyersComponent } from './components/my-buyers/my-buyers.component';
import { ViewPropertyComponent } from './components/view-property/view-property.component';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { GooglePlaceModule } from 'ngx-google-places-autocomplete';
import { NgxGalleryModule } from '@kolkov/ngx-gallery';
import { AgmCoreModule } from '@agm/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { ProjectsComponent } from './components/projects/projects.component';
import { ViewProjectComponent } from './components/view-project/view-project.component';
import { ViewEoisComponent } from './components/view-eois/view-eois.component';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { AllDocumentsComponent } from './components/all-documents/all-documents.component';


@NgModule({
  declarations: [
    LawyerComponent,
    DashboardComponent,
    MyBuildersComponent,
    MyBuyersComponent,
    ViewPropertyComponent,
    ProjectsComponent,
    ViewProjectComponent,
    ViewEoisComponent,
    AllDocumentsComponent
  ],
  imports: [
    CommonModule,
    LawyerRoutingModule,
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
export class LawyerModule { }
