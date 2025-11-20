import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GuestAgentsComponent } from './components/guest-agents/guest-agents.component';
import { GuestBrokersComponent } from './components/guest-brokers/guest-brokers.component';
import { GuestLawyersComponent } from './components/guest-lawyers/guest-lawyers.component';
import { GuestSearchComponent } from './components/guest-search/guest-search.component';
import { GuestSellersComponent } from './components/guest-sellers/guest-sellers.component';
import { ViewPropertyComponent } from './components/view-property/view-property.component';
import { GuestComponent } from './guest.component';

const routes: Routes = [
  {
    path: '',
    component: GuestComponent,
    children: [
      {
        path: '',
        redirectTo: 'sellers',
        pathMatch: 'full',
      },
      {
        path: 'sellers',
        component: GuestSellersComponent,
      },
      {
        path: 'lawyers',
        component: GuestLawyersComponent,
      },
      {
        path: 'agents',
        component: GuestAgentsComponent,
      },
      {
        path: 'brokers',
        component: GuestBrokersComponent,
      },
      {
        path: 'search',
        component: GuestSearchComponent,
      },
      {
        path: 'view-property',
        component: ViewPropertyComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GuestRoutingModule { }
