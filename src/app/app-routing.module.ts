import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AboutUsComponent } from './shared/components/about-us/about-us.component';
import { LandingComponent } from './components/landing/landing.component';
import { ContactUsComponent } from './shared/components/contact-us/contact-us.component';
import { InvalidPageComponent } from './shared/components/invalid-page/invalid-page.component';
import { userRole } from './shared/models';
import { AuthGuard } from './utility/auth.guard';
import { LandingGuard } from './utility/landing.guard';
import { SetProfileComponent } from './components/set-profile/set-profile.component';
import { MyProfileComponent } from './components/my-profile/my-profile.component';
import { ChangePasswordComponent } from './components/change-password/change-password.component';
import { FileNotFoundComponent } from './shared/components/file-not-found/file-not-found.component';
import { SearchResultComponent } from './components/search-result/search-result.component';
import { PrivacyPolicyComponent } from './shared/components/privacy-policy/privacy-policy.component';
import { DisclaimerComponent } from './shared/components/disclaimer/disclaimer.component';
import { TermsOfServiceComponent } from './shared/components/terms-of-service/terms-of-service.component';
import { ViewAgentPropertiesComponent } from './components/view-agent-properties/view-agent-properties.component';
import { ManagePointsComponent } from './components/manage-points/manage-points.component';
import { ManageTitleSearchComponent } from './components/manage-title-search/manage-title-search.component';
import { ListTitleSearchDocumentsComponent } from './components/list-title-search-documents/list-title-search-documents.component';
import { CallComponent } from './components/call/call.component';
import { NotificationListComponent } from './shared/components/notification-list/notification-list.component';
import { BrokerDetailComponent } from './components/broker-detail/broker-detail.component';
import { LawyerDetailComponent } from './components/lawyer-detail/lawyer-detail.component';
import { UnsubscribeMailComponent } from './components/unsubscribe-mail/unsubscribe-mail.component';

const routes: Routes = [
  {
    path: '',
    component: LandingComponent,
    canActivate: [LandingGuard],
  },
  {
    path: 'search-result',
    component: SearchResultComponent,
    canActivate: [LandingGuard],
  },
  {
    path: '404',
    component: InvalidPageComponent,
  },
  {
    path: 'file-not-found',
    component: FileNotFoundComponent,
  },
  {
    path: 'contact-us',
    component: ContactUsComponent,
  },
  {
    path: 'about-us',
    component: AboutUsComponent,
  },
  {
    path: 'privacy-policy',
    component: PrivacyPolicyComponent,
  },
  {
    path: 'disclaimer',
    component: DisclaimerComponent,
  },
  {
    path: 'terms-services',
    component: TermsOfServiceComponent,
  },
  {
    path: 'auth',
    loadChildren: () => import('./core/core.module').then((m) => m.CoreModule),
  },
  {
    path: 'view-agent-properties',
    component: ViewAgentPropertiesComponent,
    data: {
      roles: [userRole.BUYER],
    },
  },
  {
    path: 'view-broker-properties',
    component: BrokerDetailComponent,
    data: {
      roles: [userRole.BUYER],
    },
  },
  {
    path: 'view-lawyer-properties',
    component: LawyerDetailComponent,
    data: {
      roles: [userRole.BUYER],
    },
  },
  {
    path: 'builder',
    loadChildren: () =>
      import('./builder/builder.module').then((m) => m.BuilderModule),
    canActivate: [AuthGuard],
    data: {
      roles: [userRole.BUILDER, userRole.SUB_USER],
    },
  },
  {
    path: 'agent',
    loadChildren: () =>
      import('./agent/agent.module').then((m) => m.AgentModule),
    canActivate: [AuthGuard],
    data: {
      roles: [userRole.AGENT],
    },
  },
  {
    path: 'buyer',
    loadChildren: () =>
      import('./buyer/buyer.module').then((m) => m.BuyerModule),
    canActivate: [AuthGuard],
    data: {
      roles: [userRole.BUYER],
    },
  },
  {
    path: 'lawyer',
    loadChildren: () =>
      import('./lawyer/lawyer.module').then((m) => m.LawyerModule),
    canActivate: [AuthGuard],
    data: {
      roles: [userRole.LAWYER],
    },
  },
  {
    path: 'broker',
    loadChildren: () =>
      import('./broker/broker.module').then((m) => m.BrokerModule),
    canActivate: [AuthGuard],
    data: {
      roles: [userRole.BROKER],
    },
  },
  {
    path: 'guest',
    loadChildren: () =>
      import('./guest/guest.module').then((m) => m.GuestModule),
    canActivate: [LandingGuard],
  },
  {
    path: 'profile',
    component: SetProfileComponent,
    canActivate: [AuthGuard],
    data: {
      roles: [
        userRole.BUILDER,
        userRole.AGENT,
        userRole.BUYER,
        userRole.LAWYER,
        userRole.BROKER,
      ],
    },
  },
  {
    path: 'my-profile/:userRole',
    component: MyProfileComponent,
    canActivate: [AuthGuard],
    data: {
      roles: [
        userRole.BUILDER,
        userRole.AGENT,
        userRole.BUYER,
        userRole.LAWYER,
        userRole.BROKER,
      ],
    },
  },
  {
    path: 'points',
    component: ManagePointsComponent,
    canActivate: [AuthGuard],
    data: {
      roles: [userRole.AGENT, userRole.BUYER],
    },
  },
  {
    path: 'manage-title-search',
    component: ManageTitleSearchComponent,
    canActivate: [AuthGuard],
    data: {
      roles: [userRole.BUILDER, userRole.LAWYER],
    },
  },
  {
    path: 'list-title-search',
    component: ListTitleSearchDocumentsComponent,
    canActivate: [AuthGuard],
    data: {
      roles: [userRole.BUILDER, userRole.LAWYER, userRole.AGENT],
    },
  },
  {
    path: 'change-password',
    component: ChangePasswordComponent,
    canActivate: [AuthGuard],
    data: {
      roles: [
        userRole.BUILDER,
        userRole.AGENT,
        userRole.BUYER,
        userRole.LAWYER,
        userRole.BROKER,
      ],
    },
  },
  {
    path: 'call/:call_type',
    component: CallComponent,
    canActivate: [AuthGuard],
    data: {
      roles: [
        userRole.BUILDER,
        userRole.AGENT,
        userRole.BUYER,
        userRole.LAWYER,
        userRole.BROKER,
      ],
    },
  },
  {
    path: 'notification',
    component: NotificationListComponent,
    canActivate: [AuthGuard],
    data: {
      roles: [
        userRole.BUILDER,
        userRole.AGENT,
        userRole.BUYER,
        userRole.LAWYER,
        userRole.BROKER,
      ],
    },
  },
  {
    path: 'unsubscribe-mails',
    component: UnsubscribeMailComponent,
  },
  { path: '**', redirectTo: '404', pathMatch: 'full' },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled' }),
  ],
  exports: [RouterModule],
  providers: [AuthGuard, LandingGuard],
})
export class AppRoutingModule {}
