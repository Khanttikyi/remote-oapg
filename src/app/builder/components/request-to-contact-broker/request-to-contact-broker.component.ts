import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { environment } from 'src/environments/environment';
import { BrokerService } from '../../services/broker.service';

@Component({
  selector: 'app-request-to-contact-broker',
  templateUrl: './request-to-contact-broker.component.html',
  styleUrls: ['./request-to-contact-broker.component.scss'],
})
export class RequestToContactBrokerComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  MOBILE_REGEX = new RegExp(
    /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im
  );
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  user_id: any;
  user: any;
  loginUser: any;
  requestForm!: FormGroup;
  submitted: boolean = false;
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private commonSrvc: CommonService,
    private fb: FormBuilder,
    private brokerSrvc: BrokerService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    this.user_id = this.route.snapshot.paramMap.get('userId');
    this.loginUser = this.commonSrvc.getFromLocal('currentUser');
    this.initializeForm();
  }

  private initializeForm(): void {
    this.requestForm = this.fb.group({
      request_to: [],
      request_by: [],
      first_name: [
        '',
        [Validators.required, Validators.maxLength(20), noWhiteSpace],
      ],
      last_name: [
        '',
        [Validators.required, Validators.maxLength(20), noWhiteSpace],
      ],
      email: ['', [Validators.required, Validators.pattern(this.EMAIL_REGEX)]],
      mobile: [
        '',
        [Validators.required, Validators.pattern(this.MOBILE_REGEX)],
      ],
      contacted_by: ['email', [Validators.required]],
      broker_email: [''],
      broker_company_name: [''],
    });
  }

  get f(): { [key: string]: AbstractControl } {
    return this.requestForm.controls;
  }

  ngOnInit(): void {
    forkJoin([
      this.commonSrvc.getUserDetailsByUserId(this.user_id),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([userRes, notificationRes]) => {
        this.handleUserResponse(userRes);
        this.handleNotificationResponse(notificationRes);
      });
  }

  private handleUserResponse(userRes: any): void {
    if (userRes.status === 200) {
      this.user = userRes.data;
      this.patchUserDetails();
    }
  }

  private handleNotificationResponse(notificationRes: any): void {
    if (notificationRes && notificationRes.status === 200) {
      this.notificationService.setNotificationCount(notificationRes.data);
    }
  }

  private patchUserDetails(): void {
    this.requestForm.patchValue({
      first_name: this.loginUser.first_name,
      last_name: this.loginUser.last_name,
      email: this.loginUser.email,
      mobile: this.loginUser.mobile_no,
      contacted_by: this.f['contacted_by'].value,
    });
    this.f['email'].disable();
  }

  getUserDetails(): void {
    this.commonSrvc.getUserDetailsByUserId(this.user_id).subscribe({
      next: (res) => this.handleUserResponse(res),
      error: (err) => console.error(err),
    });
  }

  resetForm(): void {
    this.requestForm.reset({
      email: this.f['email'].value,
      contacted_by: this.f['contacted_by'].value,
    });
  }

  submitRequest(): void {
    this.submitted = true;
    if (this.requestForm.invalid) {
      return;
    }
    this.setRequestFormValues();
    this.brokerSrvc
      .contactRequestToBroker(this.requestForm.getRawValue())
      .subscribe({
        next: (res) => {
          if (res.status === 200) {
            this.router.navigate(['/builder/brokers']);
          }
        },
        error: (err) => console.error(err),
      });
  }

  private setRequestFormValues(): void {
    this.f['request_to'].setValue(this.user_id);
    this.f['request_by'].setValue(this.loginUser.id);
    this.f['broker_email'].setValue(this.user.email);
    this.f['broker_company_name'].setValue(this.user.company_name);
  }
}
