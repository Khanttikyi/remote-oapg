import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BrokerDetailComponent } from '../components/broker-detail/broker-detail.component';
import { CalendarComponent } from '../components/calendar/calendar.component';
import { LawyerDetailComponent } from '../components/lawyer-detail/lawyer-detail.component';
import { MyProfileComponent } from '../components/my-profile/my-profile.component';
import { SearchResultComponent } from '../components/search-result/search-result.component';
import { BuyerComponent } from './buyer.component';
import { AppliedFinanceListComponent } from './components/applied-finance-list/applied-finance-list.component';
import { AppliedFinanceStatusComponent } from './components/applied-finance-status/applied-finance-status.component';
import { ApplyForFinanceComponent } from './components/apply-for-finance/apply-for-finance.component';
import { BrokersComponent } from './components/brokers/brokers.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { FavouritesComponent } from './components/favourites/favourites.component';
import { FindAAgentComponent } from './components/find-a-agent/find-a-agent.component';
import { LawyersComponent } from './components/lawyers/lawyers.component';
import { RequestBrokerToContactComponent } from './components/request-broker-to-contact/request-broker-to-contact.component';
import { RequestToContactComponent } from './components/request-to-contact/request-to-contact.component';
import { ViewPropertyComponent } from './components/view-property/view-property.component';

const routes: Routes = [
  {
    path: '',
    component: BuyerComponent,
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
        path: 'my-profile/:userRole',
        component: MyProfileComponent,
      },
      {
        path: 'search-result',
        component: SearchResultComponent,
      },
      {
        path: 'view-property',
        component: ViewPropertyComponent,
      },
      {
        path: 'lawyer/view-property',
        component: ViewPropertyComponent,
      },
      {
        path: 'lawyers',
        component: LawyersComponent
      },
      {
        path: 'brokers',
        component: BrokersComponent
      },
      {
        path: 'request-to-contact/:userId',
        component: RequestToContactComponent
      },
      {
        path: 'request-broker-to-contact/:userId',
        component: RequestBrokerToContactComponent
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
        path: 'agents',
        component: FindAAgentComponent
      },
      {
        path: 'favourites',
        component: FavouritesComponent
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
export class BuyerRoutingModule {}
