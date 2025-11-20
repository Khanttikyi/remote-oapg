import { ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { NgxOtpInputComponent, NgxOtpInputConfig } from 'ngx-otp-input';
import { CommonService } from 'src/app/shared/services';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.scss'],
})
export class ChangePasswordComponent {
  @ViewChild('oldInput') oldInput!: NgxOtpInputComponent;
  user:any;
  oldValid!: boolean;
  newValid!: boolean;
  oldPinValues: any = [];
  newPinValues: any = [];
  changeForm: FormGroup = new FormGroup({
    oldPin: new FormControl(''),
    newPin: new FormControl(''),
  });
  otpOldInputConfig: NgxOtpInputConfig = {
    otpLength: 4,
    autofocus: true,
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
  otpNewInputConfig: NgxOtpInputConfig = {
    otpLength: 4,
    autofocus: false,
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
    private commonSrvc: CommonService,
  ) {
    this.changeForm = this.fb.group({
      oldPin: new FormControl('', { validators: [Validators.required] }),
      newPin: new FormControl('', { validators: [Validators.required] }),
    });
    this.user = this.commonSrvc.getFromLocal('currentUser');
  }

  ngAfterViewChecked() {
    this.oldValid = !!this.oldValid;
    this.newValid = !!this.newValid;
    this.cdr.detectChanges();
  }

  get f(): { [key: string]: AbstractControl } {
    return this.changeForm.controls;
  }

  handeOldPinChange(value: string[]): void {
    this.oldPinValues = value;
    if (this.oldPinValues.length) {
      if (this.oldPinValues.every((el: any) => el === null)) {
        this.oldValid = false;
      } else {
        this.oldValid = this.oldPinValues.some(
          (el: any) => el === null || el === ''
        );
        this.f['oldPin'].setValue(null);
      }
    }
  }
  handleOldFillEvent(value: string): void {
    this.f['oldPin'].setValue(value);
  }
  handeNewPinChange(value: string[]): void {
    this.newPinValues = value;
    if (this.newPinValues.length) {
      if (this.newPinValues.every((el: any) => el === null)) {
        this.newValid = false;
      } else {
        this.newValid = this.newPinValues.some(
          (el: any) => el === null || el === ''
        );
        this.f['newPin'].setValue(null);
      }
    }
  }
  handleNewFillEvent(value: string): void {
    this.f['newPin'].setValue(value);
  }
  submit() {
    if (!this.f['oldPin'].value && this.f['oldPin'].value.length != 4) {
      this.oldValid = true;
    }
    if (!this.f['newPin'].value && this.f['newPin'].value.length != 4) {
      this.newValid = true;
    }
    if (this.changeForm.valid && this.f['oldPin'].value != this.f['newPin'].value) {
      this.commonSrvc
        .changePassword(this.f['oldPin'].value, this.f['newPin'].value)
        .subscribe({
          next: (res) => {
            this.commonSrvc.logout();
            // this.navigateByRole();
          },
          error: (err) => {
            console.log(err);
          },
        });
    }
  }

  navigateByRole() {
    this.commonSrvc.navigateByRole(this.user.role_id);
  }
}
