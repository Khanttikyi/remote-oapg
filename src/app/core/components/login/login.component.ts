import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { lastValueFrom } from 'rxjs';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit, AfterViewInit {
  @ViewChild('emailInput') emailInput!: ElementRef;
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  loginForm: FormGroup = new FormGroup({
    email: new FormControl(''),
    password: new FormControl(''),
  });
  rememberForm: FormGroup = new FormGroup({
    remember: new FormControl(false),
  });
  submitted: boolean = false;
  constructor(
    public fb: FormBuilder,
    public authSrvc: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private commonSrvc: CommonService,
    private util: UtilService,
    private cookieService: CookieService,
    private notificationService: NotificationService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.pattern(this.EMAIL_REGEX)]],
      password: ['', [Validators.required]],
    });
    this.rememberForm = this.fb.group({
      remember: [false],
    });
  }

  ngAfterViewInit(): void {
    this.emailInput.nativeElement.focus();
  }

  ngOnInit(): void {
    let data: any = this.authSrvc.getFromLocal('rememberData');
    if (data) {
      this.f['email'].setValue(data.email);
      this.f['password'].setValue(data.password);
      this.fremember['remember'].setValue(data.remember);
    }
  }

  get f(): { [key: string]: AbstractControl } {
    return this.loginForm.controls;
  }

  get fremember(): { [key: string]: AbstractControl } {
    return this.rememberForm.controls;
  }

  async login(): Promise<void> {
    this.submitted = true;
    if (this.loginForm.invalid) {
      return;
    }
    if (this.fremember['remember'].value != false) {
      let rememberData = {
        email: this.f['email'].value,
        password: this.f['password'].value,
        remember: this.fremember['remember'].value,
      };
      this.authSrvc.setInLocal('rememberData', rememberData);
    } else {
      let data: any = this.authSrvc.getFromLocal('rememberData');
      if (data) {
        this.authSrvc.removeItemFromLocal('rememberData');
      }
    }
    if (this.loginForm.valid) {
      this.authSrvc
        .userLogin(this.f['email'].value, this.f['password'].value)
        .subscribe({
          next: async (res: any) => {
            let data: any;
            if (res.data.role_id == 3) {
              data = this.cookieService.get('guest_navigation_data');
              if (data) {
                data = JSON.parse(data);
              }
            }

            if (res.status == 200) {
              this.authSrvc.setInLocal('currentUser', res.data);
              this.commonSrvc.setUser(res.data);

              try {
                // Request permission for push notifications
                this.notificationService.requestPermission();
              } catch (error) {
                console.error('Subscription error:', error);
              }
              if (res.data.first_name == null || res.data.first_name == '') {
                this.router.navigate(['../set-profile'], {
                  relativeTo: this.route,
                });
              } else if (res.data.role_id == 2 && res.data.first_name) {
                this.commonSrvc.getAgentDeedStatus().subscribe({
                  next: (deedres: any) => {
                    if (deedres.status == 200) {
                      if (!deedres.data) {
                        res.data.deed_status = null;
                        this.authSrvc.setInLocal('currentUser', res.data);
                        this.router.navigate(['../sign-deed'], {
                          relativeTo: this.route,
                        });
                      } else if (
                        deedres.data &&
                        deedres.data.admin_status != 'completed' &&
                        deedres.data.agent_status != 'completed'
                      ) {
                        this.router.navigate(['../sign-deed'], {
                          relativeTo: this.route,
                        });
                      } else if (
                        deedres.data &&
                        deedres.data.admin_status != 'completed' &&
                        deedres.data.agent_status == 'completed'
                      ) {
                        this.router.navigate(['../sign-deed'], {
                          relativeTo: this.route,
                        });
                      } else if (
                        deedres.data &&
                        deedres.data.admin_status == 'completed' &&
                        deedres.data.agent_status == 'completed'
                      ) {
                        res.data.deed_status = deedres.data;
                        this.commonSrvc.setInLocal('currentUser', res.data);
                        this.commonSrvc.setUser(res.data);
                        this.commonSrvc.navigateByRole(res.data.role_id);
                      }
                    }
                  },
                  error: (err: any) => {},
                });
              } else 
              if (
                res.data.role_id == 3 &&
                res.data.first_name &&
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
              else {
                this.cookieService.delete('guest_navigation_data');
                this.commonSrvc.navigateByRole(res.data.role_id);
              }
            }
          },
          error: (err: any) => {},
        });
    }
  }
}
