import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { InvalidPageComponent } from '../shared/components/invalid-page/invalid-page.component';
import { AuthGuard } from '../utility/auth.guard';
import LoginGuard from '../utility/loginGuard';
import { CheckEmailComponent } from './components/check-email/check-email.component';
import { LoginComponent } from './components/login/login.component';
import { SetPinComponent } from './components/set-pin/set-pin.component';
import { SetProfileComponent } from '../components/set-profile/set-profile.component';
import { SignupComponent } from './components/signup/signup.component';
import { CoreComponent } from './core.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { CheckForgotEmailComponent } from './components/check-forgot-email/check-forgot-email.component';
import { ResetPinComponent } from './components/reset-pin/reset-pin.component';
import { SignDeedComponent } from '../components/sign-deed/sign-deed.component';

const routes: Routes = [
  {
    path: '',
    component: CoreComponent,

    children: [
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      },
      {
        path: 'login',
        component: LoginComponent,
        canActivate: [LoginGuard]
      },
      {
        path: '404',
        component: InvalidPageComponent
      },
      {
        path: 'signup/:userType',
        component: SignupComponent,
        canActivate: [LoginGuard]
      },
      {
        path: 'check-email/:email/:deviceType',
        component: CheckEmailComponent,
        canActivate: [LoginGuard]
      },
      {
        path: 'set-pin',
        component: SetPinComponent,
        canActivate: [LoginGuard]
      },
      {
        path: 'set-profile',
        component: SetProfileComponent,
        canActivate: [AuthGuard]
      },
      {
        path: 'sign-deed',
        component: SignDeedComponent
      },
      {
        path: 'forgot-password/:deviceType',
        component: ForgotPasswordComponent,
        canActivate: [LoginGuard]
      },
      {
        path: 'check-forgot-email/:email/:deviceType',
        component: CheckForgotEmailComponent,
        canActivate: [LoginGuard]
      },
      {
        path: 'reset-password',
        component: ResetPinComponent,
        canActivate: [LoginGuard]
      },
      { path: '', redirectTo: 'auth', pathMatch: 'full' },
      { path: '**', redirectTo: '404', pathMatch: 'full' },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
  providers: [
    LoginGuard
  ]
})
export class CoreRoutingModule { }
