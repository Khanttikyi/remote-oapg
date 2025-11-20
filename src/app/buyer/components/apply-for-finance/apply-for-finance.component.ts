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
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { FinanceService } from '../../services/finance.service';
import { CommonService, UtilService } from 'src/app/shared/services';
import { catchError, forkJoin, of, switchMap } from 'rxjs';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-apply-for-finance',
  templateUrl: './apply-for-finance.component.html',
  styleUrls: ['./apply-for-finance.component.scss'],
})
export class ApplyForFinanceComponent implements OnInit {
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
      property_name: [
        { value: '', disabled: true },
        [Validators.required, Validators.maxLength(40), noWhiteSpace],
      ],
      property_address: [
        { value: '', disabled: true },
        [Validators.required, Validators.maxLength(200), noWhiteSpace],
      ],
      name: [
        { value: '', disabled: true },
        [Validators.required, Validators.maxLength(40), noWhiteSpace],
      ],
      email: [
        { value: '', disabled: true },
        [Validators.required, Validators.pattern(this.EMAIL_REGEX)],
      ],
      mobile: [
        { value: '', disabled: true },
        [Validators.required, Validators.pattern(this.MOBILE_REGEX)],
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

    this.fetchData();
  }

  fetchData(): void {
    this.propertyService.getPropertyDetails(
      this.property_id,
      this.project_id,
      this.commonSrvc.getFromLocal('property_category'),
      this.commonSrvc.lat,
      this.commonSrvc.long,
      this.commonSrvc.device_type
    ).pipe(
      switchMap(propertyRes => {
        this.propertyDetails = propertyRes.data;
        this.f['property_name'].setValue(this.propertyDetails.name);
        this.f['property_address'].setValue(this.propertyDetails.address);
        this.f['name'].setValue(`${this.loginUserDetails.first_name} ${this.loginUserDetails.last_name}`);
        this.f['email'].setValue(this.loginUserDetails.email);
        this.f['mobile'].setValue(this.loginUserDetails.mobile_no);
        
        return this.commonSrvc.getPropertyTimeline(this.property_id);
      }),
      switchMap(timelineRes => {
        this.timeline = timelineRes.data || [];
        return this.propertyService.getBrokers(this.property_id, 1);
      })
    ).pipe(
      catchError(error => this.commonSrvc.handleError(error))
    ).subscribe(brokerRes => {
      this.brokers = brokerRes.data || [];
    });
  }
  submit(): void {
    this.submitted = true;
    if (this.financeForm.invalid) {
      return;
    }

    const data = {
      property_id: this.property_id,
      applied_by: this.agent_id,
      applied_for: this.loginUserDetails.id,
      broker_id: this.f['broker_id'].value,
      deal_log_id: this.timeline[2]?.id,
      deal_log_status: 1,
    };

    this.financeService.applyForFinance(data).subscribe({
      next: (res: any) => {
        if (res.status == 200 && res.data) {
          this.success = true;
          this.successData = res.data;
        }
      },
      error: (err: any) => {
        console.error('Error in submitting finance application:', err);
      },
    });
  }
}
