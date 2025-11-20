import { Component, ChangeDetectorRef, AfterViewChecked } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { NgxOtpInputConfig } from 'ngx-otp-input';
import { CommonService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-set-pin',
  templateUrl: './set-pin.component.html',
  styleUrls: ['./set-pin.component.scss'],
})
export class SetPinComponent implements AfterViewChecked {
  valid!: boolean;
  pinValues: any = [];
  pinForm: FormGroup = new FormGroup({
    pin: new FormControl(''),
  });
  otpInputConfig: NgxOtpInputConfig = {
    otpLength: 4,
    autofocus: true,
    numericInputMode:true,
    // isPasswordInput: true,
    classList: {
      inputBox: 'my-super-box-class',
      input: 'my-super-class',
      inputFilled: 'my-super-filled-class',
      inputDisabled: 'my-super-disable-class',
      inputSuccess: 'my-super-success-class',
      inputError: 'my-super-error-class',
    },
  };
  constructor(
    public fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private authSrvc: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    public commonSrvc: CommonService,
    private notificationService: NotificationService,
    private cookieService: CookieService
  ) {
    this.pinForm = this.fb.group({
      pin: new FormControl('', { validators: [Validators.required] }),
    });
    this.checkToken();
  }

  ngAfterViewChecked() {
    this.valid = !!this.valid;
    this.cdr.detectChanges();
  }

  get f(): { [key: string]: AbstractControl } {
    return this.pinForm.controls;
  }

  checkToken() {
    let token = '';
    this.route.queryParams.subscribe((params) => {
      token = params['token'];
    });
    if (token) {
      this.authSrvc.checkPinToken(token).subscribe({
        next: (res: any) => {
          if (res.status == 200) {
          }
        },
        error: (err: any) => {
          // this.router.navigate(['../login'], { relativeTo: this.route });
        }
      })
    }
  }

  handePinChange(value: string[]): void {
    this.pinValues = value;
    if (this.pinValues.length) {
      if (this.pinValues.every((el: any) => el === null)) {
        this.valid = false;
      } else {
        this.valid = this.pinValues.some((el: any) => el === null || el === '');
        this.f['pin'].setValue(null);
      }
    }
  }

  handleFillEvent(value: string): void {
    this.f['pin'].setValue(value);
  }

  setPin() {
    if (!this.f['pin'].value && this.f['pin'].value.length != 4) {
      this.valid = true;
    }
    if (this.pinForm.valid) {
      let token = '';
      this.route.queryParams.subscribe((params) => {  
         token = params['token'];              
      });
      this.authSrvc.generatePin(token, this.f['pin'].value).subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.authSrvc
              .userLogin(res.data.email, this.f['pin'].value)
              .subscribe({
                next: (res: any) => {
                  if (res.status == 200) {  
                    this.authSrvc.setInLocal('currentUser', res.data);
                    let data: any;
                    if (res.data.role_id == 3) {
                      data = this.cookieService.get('guest_navigation_data');
                      if (data) {
                        data = JSON.parse(data);
                      }
                    }
                    try {
                      // Request permission for push notifications
                      this.notificationService.requestPermission();
                    } catch (error) {
                      console.error('Subscription error:', error);
                    }
                    if (res.data.first_name == null || res.data.first_name == '') {
                      this.router.navigate(['../set-profile'],{relativeTo: this.route});
                    }
                    if (
                      res.data.role_id == 3 &&
                      res.data.first_name && res.data.first_name != '' &&
                      data &&
                      data.project_id
                    ) {
                      this.commonSrvc.setInLocal(
                        'property_category',
                        data.property_category
                      );
                      this.router.navigate(['/buyer/view-property/'], {
                        queryParams: {
                          project_id: data.project_id,
                          id: data.property_id,
                        },
                      });
                      this.cookieService.delete('guest_navigation_data');
                    }
                    else if (res.data.role_id != 3) 
                    {
                      this.cookieService.delete('guest_navigation_data');
                      this.commonSrvc.navigateByRole(res.data.role_id);
                    }
                  }
                },
                error: (err: any) => {
                },
              });
          }
        },
        error: (err: any) => {
        },
      });
    }
  }
}
