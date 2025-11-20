import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BrokerDetailComponent } from '../components/broker-detail/broker-detail.component';
import { CalendarComponent } from '../components/calendar/calendar.component';
import { LawyerDetailComponent } from '../components/lawyer-detail/lawyer-detail.component';
import { userRole } from '../shared/models';
import { AuthGuard } from '../utility/auth.guard';
import { BuilderComponent } from './builder.component';
import { AddContractDetailsComponent } from './components/add-contract-details/add-contract-details.component';
import { AddPropertyComponent } from './components/add-property/add-property.component';
import { AgentDetailComponent } from './components/agent-detail/agent-detail.component';
import { AgentsComponent } from './components/agents/agents.component';
import { BrokersComponent } from './components/brokers/brokers.component';
import { ClientsComponent } from './components/clients/clients.component';
import { CreateCompanyComponent } from './components/create-company/create-company.component';
import { CreateProjectComponent } from './components/create-project/create-project.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { LawyersComponent } from './components/lawyers/lawyers.component';
import { ListCompaniesComponent } from './components/list-companies/list-companies.component';
import { ProjectsComponent } from './components/projects/projects.component';
import { RequestToContactBrokerComponent } from './components/request-to-contact-broker/request-to-contact-broker.component';
import { RequestToContactComponent } from './components/request-to-contact/request-to-contact.component';
import { SubUsersComponent } from './components/sub-users/sub-users.component';
import { ViewEoisComponent } from './components/view-eois/view-eois.component';
import { ViewProjectComponent } from './components/view-project/view-project.component';
import { ViewPropertyComponent } from './components/view-property/view-property.component';

const routes: Routes = [
  {
    path: '',
    component: BuilderComponent,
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
        path: 'projects/:entityId',
        component: ProjectsComponent,
      },
      {
        path: 'view-project/:id',
        component: ViewProjectComponent,
      },
      {
        path: 'create-project/:id/:companyId',
        component: CreateProjectComponent,
      },
      {
        path: 'update-project/:id/:companyId',
        component: CreateProjectComponent,
      },
      {
        path: 'add-property/:projectId/:propertyId',
        component: AddPropertyComponent,
      },
      {
        path: 'update-property/:projectId/:propertyId',
        component: AddPropertyComponent,
      },
      {
        path: 'agent/view-property',
        component: ViewPropertyComponent,
      },
      {
        path: 'lawyer/view-property',
        component: ViewPropertyComponent,
      },
      {
        path: 'broker/view-property',
        component: ViewPropertyComponent,
      },
      {
        path: 'view-property', //'view-property/:projectId/:propertyId'
        component: ViewPropertyComponent,
      },
      {
        path: 'agents',
        component: AgentsComponent,
      },
      {
        path: 'agent-detail',
        component: AgentDetailComponent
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
        path: 'create-company/:id',
        component: CreateCompanyComponent,
      },
      {
        path: 'companies',
        component: ListCompaniesComponent,
      },
      {
        path: 'lawyers',
        component: LawyersComponent,
      },
      {
        path: 'request-to-contact-lawyer/:userId',
        component: RequestToContactComponent,
      },
      {
        path: 'brokers',
        component: BrokersComponent,
      },
      {
        path: 'request-to-contact-broker/:userId',
        component: RequestToContactBrokerComponent,
      },
      {
        path:'view-eois',
        component: ViewEoisComponent
      },
      {
        path:'add-contract-details',
        component: AddContractDetailsComponent
      },
      {
        path:'sub-users',
        component: SubUsersComponent,
        canActivate: [AuthGuard],
        data: {
          roles: [userRole.BUILDER]
        }
      },
      {
        path:'clients',
        component: ClientsComponent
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
export class BuilderRoutingModule { }
