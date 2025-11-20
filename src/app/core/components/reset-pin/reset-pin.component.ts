import { ChangeDetectorRef, Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxOtpInputConfig } from 'ngx-otp-input';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reset-pin',
  templateUrl: './reset-pin.component.html',
  styleUrls: ['./reset-pin.component.scss']
})
export class ResetPinComponent {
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
  token:any;
  constructor(
    public fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private authSrvc: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.pinForm = this.fb.group({
      pin: new FormControl('', { validators: [Validators.required] }),
    });
    this.route.queryParams.subscribe((params) => {
      this.token = params['token'];
    });
  }

  ngAfterViewChecked() {
    this.valid = !!this.valid;
    this.cdr.detectChanges();
  }

  get f(): { [key: string]: AbstractControl } {
    return this.pinForm.controls;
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
  resetPin() {
    if (!this.f['pin'].value && this.f['pin'].value.length != 4) {
      this.valid = true;
    }
    if (this.pinForm.valid) {
      this.authSrvc.resetPassword(this.token, this.f['pin'].value).subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.router.navigate(['/auth/login']);
          }
        },
        error: (err) => {
          console.log(err);
        }
      });
    }
  }
}
