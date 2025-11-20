import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PropertyService } from 'src/app/builder/services/property.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { FinanceService } from '../../services/finance.service';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { environment } from 'src/environments/environment';
import { CommonService, UtilService } from 'src/app/shared/services';
import { catchError, forkJoin, of } from 'rxjs';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-apply-for-finance',
  templateUrl: './apply-for-finance.component.html',
  styleUrls: ['./apply-for-finance.component.scss'],
})
export class ApplyForFinanceComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public MEDIA_BUCKET_DOCUSIGN = environment.MEDIA_BUCKET_DOCUSIGN;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  MOBILE_REGEX = new RegExp(
    /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im
  );
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  financeForm: FormGroup;
  submitted: boolean = false;
  property_id: any;
  project_id: any;
  user_id: any;
  agent_id: any;
  propertyDetails: any;
  brokers: any = [];
  customers: any = [];
  loginUserDetails: any;
  success: boolean = false;
  successData: any;
  timeline: any = [];
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private propertyService: PropertyService,
    private authSrvc: AuthService,
    private financeService: FinanceService,
    public commonSrvc: CommonService,
    private util: UtilService,
    private notificationSrvc: NotificationService
  ) {
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
    this.financeForm = this.fb.group({
      broker_id: ['', [Validators.required]],
      customer_id: [''],
      property_name: [
        { value: '', disabled: true },
        [Validators.required, Validators.maxLength(40), noWhiteSpace],
      ],
      property_address: [
        { value: '', disabled: true },
        [Validators.required, Validators.maxLength(200), noWhiteSpace],
      ],
    });
  }

  get f(): { [key: string]: AbstractControl } {
    return this.financeForm.controls;
  }

  ngOnInit(): void {
    this.user_id = this.route.snapshot.paramMap.get('userId');
    this.property_id = this.route.snapshot.paramMap.get('propertyId');
    this.project_id = this.route.snapshot.paramMap.get('projectId');
    this.agent_id = this.route.snapshot.paramMap.get('agentId');
    forkJoin([
      this.propertyService.getPropertyDetails(
        this.property_id,
        this.project_id,
        this.commonSrvc.getFromLocal('property_category'),
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type
      ),
      this.commonSrvc.getPropertyTimeline(this.property_id),
      this.propertyService.getBrokers(this.property_id, 1),
      this.financeService.getCustomers(this.property_id),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe(([propertyRes, timelineRes, brokerRes, customerRes, notificationRes]) => {
        if (propertyRes && propertyRes.status == 200 && propertyRes.data) {
          this.propertyDetails = propertyRes.data;
          this.f['property_name']?.setValue(this.propertyDetails.name);
          this.f['property_address']?.setValue(this.propertyDetails.address);
          this.f['name']?.setValue(
            this.loginUserDetails.first_name +
              ' ' +
              this.loginUserDetails.last_name
          );
          this.f['email']?.setValue(this.loginUserDetails.email);
          this.f['mobile']?.setValue(this.loginUserDetails.mobile_no);
        }
        if (timelineRes && timelineRes.status == 200) {
          this.timeline = timelineRes.data || [];
        }
        if (brokerRes && brokerRes.status == 200) {
          this.brokers = brokerRes.data || [];
        }
        if (customerRes && customerRes.status == 200) {
          this.customers = customerRes.data || [];
        }
        if (notificationRes && notificationRes.status == 200) {
          this.notificationSrvc.setNotificationCount(notificationRes.data);
        }
      });
  }

  getPropertyDetails() {
    this.propertyService
      .getPropertyDetails(
        this.property_id,
        this.project_id,
        this.commonSrvc.getFromLocal('property_category'),
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type
      )
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.propertyDetails = res.data;
            this.f['property_name']?.setValue(this.propertyDetails.name);
            this.f['property_address']?.setValue(this.propertyDetails.address);
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  getTimeline() {
    this.commonSrvc.getPropertyTimeline(this.property_id).subscribe({
      next: (res: any) => {
        if (res.status == 200 && res.data) {
          this.timeline = res.data;
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  getBrokers() {
    this.propertyService.getBrokers(this.property_id, 1).subscribe({
      next: (res: any) => {
        if (res.status == 200 && res.data) {
          this.brokers = res.data;
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  getCustomers() {
    this.financeService.getCustomers(this.property_id).subscribe({
      next: (res: any) => {
        if (res.status == 200 && res.data) {
          this.customers = res.data;
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  submit() {
    this.submitted = true;
    if (this.financeForm.invalid) {
      return;
    }

    const data = {
      property_id: this.property_id,
      applied_by: this.agent_id,
      applied_for: this.propertyDetails?.eoi_buyer?.buyer_id,
      broker_id: this.f['broker_id'].value,
      deal_log_id: this.timeline[2]?.id,
      deal_log_status: 1
    };

    this.financeService.applyForFinance(data).subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          this.success = true;
          this.successData = res.data;
        }
      },
      error: (err: any) => {
        console.log(err);
      }
    });
  }
}
