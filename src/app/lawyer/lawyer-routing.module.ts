import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BrokerDetailComponent } from '../components/broker-detail/broker-detail.component';
import { CalendarComponent } from '../components/calendar/calendar.component';
import { LawyerDetailComponent } from '../components/lawyer-detail/lawyer-detail.component';
import { AllDocumentsComponent } from './components/all-documents/all-documents.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { MyBuildersComponent } from './components/my-builders/my-builders.component';
import { MyBuyersComponent } from './components/my-buyers/my-buyers.component';
import { ProjectsComponent } from './components/projects/projects.component';
import { ViewEoisComponent } from './components/view-eois/view-eois.component';
import { ViewProjectComponent } from './components/view-project/view-project.component';
import { ViewPropertyComponent } from './components/view-property/view-property.component';
import { LawyerComponent } from './lawyer.component';

const routes: Routes = [
  {
    path: '',
    component: LawyerComponent,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        component: DashboardComponent,
      },
      {
        path: 'my-builders',
        component: MyBuildersComponent,
      },
      {
        path: 'my-buyers',
        component: MyBuyersComponent,
      },
      // {
      //   path: 'projects',
      //   component: ProjectsComponent,
      // },
      // {
      //   path: 'view-project/:id',
      //   component: ViewProjectComponent,
      // },
      {
        path: 'view-property',
        component: ViewPropertyComponent,
      },
      {
        path: 'view-eois',
        component: ViewEoisComponent,
      },
      {
        path: 'broker-detail',
        component: BrokerDetailComponent,
      },
      {
        path: 'lawyer-detail',
        component: LawyerDetailComponent,
      },
      {
        path: 'broker/view-property',
        component: ViewPropertyComponent,
      },
      {
        path: 'all-documents/:property_id',
        component: AllDocumentsComponent,
      },
      {
        path: 'calendar',
        component: CalendarComponent
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LawyerRoutingModule {}
