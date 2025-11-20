import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CoreRoutingModule } from './core-routing.module';
import { CoreComponent } from './core.component';
import { LoginComponent } from './components/login/login.component';
import { LandingHeaderComponent } from './components/landing-header/landing-header.component';
import { LandingFooterComponent } from './components/landing-footer/landing-footer.component';
import { SignupComponent } from './components/signup/signup.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CheckEmailComponent } from './components/check-email/check-email.component';
import { SetPinComponent } from './components/set-pin/set-pin.component';
import { NgxOtpInputModule } from 'ngx-otp-input';
import { HeaderComponent } from './components/header/header.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { CheckForgotEmailComponent } from './components/check-forgot-email/check-forgot-email.component';
import { ResetPinComponent } from './components/reset-pin/reset-pin.component';
import { FooterComponent } from './components/footer/footer.component';


@NgModule({
  declarations: [
    CoreComponent,
    LoginComponent,
    LandingHeaderComponent,
    LandingFooterComponent,
    SignupComponent,
    CheckEmailComponent,
    SetPinComponent,
    HeaderComponent,
    ForgotPasswordComponent,
    CheckForgotEmailComponent,
    ResetPinComponent,
    FooterComponent,
  ],
  imports: [
    CommonModule,
    CoreRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    NgxOtpInputModule,
    NgbModule,
  ],
  exports: [      
    LandingHeaderComponent,     
    LandingFooterComponent,
    HeaderComponent,
    FooterComponent
  ]
})
export class CoreModule { }
