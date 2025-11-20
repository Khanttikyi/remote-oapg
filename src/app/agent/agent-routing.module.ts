import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BrokerDetailComponent } from '../components/broker-detail/broker-detail.component';
import { CalendarComponent } from '../components/calendar/calendar.component';
import { LawyerDetailComponent } from '../components/lawyer-detail/lawyer-detail.component';
import { AgentComponent } from './agent.component';
import { AppliedFinanceListComponent } from './components/applied-finance-list/applied-finance-list.component';
import { AppliedFinanceStatusComponent } from './components/applied-finance-status/applied-finance-status.component';
import { ApplyForFinanceComponent } from './components/apply-for-finance/apply-for-finance.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { FollowUpsComponent } from './components/follow-ups/follow-ups.component';
import { LeadsComponent } from './components/leads/leads.component';
import { MyBuildersComponent } from './components/my-builders/my-builders.component';
import { RecordASaleComponent } from './components/record-a-sale/record-a-sale.component';
import { ScheduleComponent } from './components/schedule/schedule.component';
import { SearchResultComponent } from './components/search-result/search-result.component';
import { ViewEoisComponent } from './components/view-eois/view-eois.component';
import { ViewPropertyComponent } from './components/view-property/view-property.component';

const routes: Routes = [
  {
    path: '',
    component: AgentComponent,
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
        path: 'view-property', //'view-property/:projectId/:propertyId'
        component: ViewPropertyComponent,
      },
      {
        path: 'lawyer/view-property',
        component: ViewPropertyComponent,
      },
      {
        path: 'leads',
        component: LeadsComponent,
      },
      {
        path: 'apply-for-finance/:userId/:projectId/:propertyId/:agentId',
        component: ApplyForFinanceComponent
      },
      {
        path: 'applied-finances',
        component: AppliedFinanceListComponent
      },
      {
        path: 'applied-finance-status/:projectId/:propertyId/:finance_id',
        component: AppliedFinanceStatusComponent
      },
      {
        path:'view-eois',
        component: ViewEoisComponent
      },
      {
        path: 'search-result',
        component: SearchResultComponent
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
        path: 'broker/view-property',
        component: ViewPropertyComponent,
      },
      {
        path: 'record-a-sale/:propertyId/:projectId',
        component: RecordASaleComponent
      },
      {
        path: 'meeting/:property_id/:project_id/:property_name',
        component: ScheduleComponent
      },
      {
        path: 'calendar',
        component: CalendarComponent
      },
      {
        path: 'follow-ups',
        component: FollowUpsComponent
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AgentRoutingModule { }
