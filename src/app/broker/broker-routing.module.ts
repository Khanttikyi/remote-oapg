import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BrokerDetailComponent } from '../components/broker-detail/broker-detail.component';
import { CalendarComponent } from '../components/calendar/calendar.component';
import { LawyerDetailComponent } from '../components/lawyer-detail/lawyer-detail.component';
import { BrokerComponent } from './broker.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { FinanceApplicationsComponent } from './components/finance-applications/finance-applications.component';
import { FinanceStatusComponent } from './components/finance-status/finance-status.component';
import { MyBuildersComponent } from './components/my-builders/my-builders.component';
import { MyBuyersComponent } from './components/my-buyers/my-buyers.component';
import { ProjectsComponent } from './components/projects/projects.component';
import { ViewEoisComponent } from './components/view-eois/view-eois.component';
import { ViewProjectComponent } from './components/view-project/view-project.component';
import { ViewPropertyComponent } from './components/view-property/view-property.component';

const routes: Routes = [
  {
    path: '',
    component: BrokerComponent,
    children: [
      {
        path: '',
        redirectTo: 'finance-applications',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        component: DashboardComponent
      },
      {
        path: 'brokers',
        component: BrokerComponent
      },
      {
        path: 'my-buyers',
        component: MyBuyersComponent
      },
      {
        path: 'finance-applications',
        component: FinanceApplicationsComponent
      },
      {
        path: 'finance-status/:projectId/:propertyId/:finance_id',
        component: FinanceStatusComponent
      },
      {
        path: 'my-builders',
        component: MyBuildersComponent,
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
        path: 'lawyer/view-property',
        component: ViewPropertyComponent,
      },
      {
        path:'view-eois',
        component: ViewEoisComponent
      },
      {
        path: 'lawyer-detail',
        component: LawyerDetailComponent
      },
      {
        path: 'broker-detail',
        component: BrokerDetailComponent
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
  exports: [RouterModule]
})
export class BrokerRoutingModule { }
