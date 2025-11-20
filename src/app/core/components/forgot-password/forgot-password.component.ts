import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
})
export class ForgotPasswordComponent implements AfterViewInit {
  @ViewChild('emailInput') emailInput!: ElementRef;
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  forgotForm: FormGroup;
  submitted: boolean = false;
  deviceType: any='web';
  constructor(private fb: FormBuilder, private authSrvc: AuthService, private router:Router, private route:ActivatedRoute) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.pattern(this.EMAIL_REGEX)]],
    });
    this.deviceType = this.route.snapshot.paramMap.get('deviceType');
  }
  get f(): { [key: string]: AbstractControl } {
    return this.forgotForm.controls;
  }

  ngAfterViewInit(): void {
    this.emailInput.nativeElement.focus();
  }

  submit() {
    this.submitted = true;
    if (this.forgotForm.invalid) {
      return;
    }
    this.authSrvc.forgotPassword(this.f['email'].value).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.submitted = false;
          this.router.navigate(['/auth/check-forgot-email',this.f['email'].value, this.deviceType],{skipLocationChange:true});
          this.forgotForm.reset();
        }
      },
      error: (err) => {
        console.log(err);
      }
    });
  }
}
