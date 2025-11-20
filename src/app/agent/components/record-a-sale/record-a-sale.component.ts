import { Component, OnInit } from '@angular/core';
import { PropertyService } from 'src/app/builder/services/property.service';
import { ActivatedRoute } from '@angular/router';
import { CommonService, UtilService } from 'src/app/shared/services';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { AgentService } from '../../services/agent.service';
import { catchError, forkJoin, of, switchMap } from 'rxjs';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-record-a-sale',
  templateUrl: './record-a-sale.component.html',
  styleUrls: ['./record-a-sale.component.scss'],
})
export class RecordASaleComponent implements OnInit {
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  MOBILE_REGEX = new RegExp(
    /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im
  );
  PRICE_PATTERN = new RegExp(/^(?=.*[1-9])\d{0,8}(\.\d{1,2})?$/);
  property_id: any;
  project_id: any;
  propertyDetails: any;
  userDetails: any;
  recordForm: FormGroup = new FormGroup({
    property_id: new FormControl(''),
    buyer_id: new FormControl(''),
    date_sold: new FormControl(''),
    offer_ammount: new FormControl(''),
    settlement_terms: new FormControl(''),
    first_name: new FormControl(''),
    last_name: new FormControl(''),
    email: new FormControl(''),
    mobile_number: new FormControl(''),
    current_address: new FormControl(''),
    investment_address: new FormControl(''),
    sale_price: new FormControl(''),
    deal_log_id: new FormControl(''),
    deal_log_status: new FormControl(''),
  });
  submitted: boolean = false;
  minDate: any;
  timeline: any = [];
  constructor(
    private propertyService: PropertyService,
    private route: ActivatedRoute,
    public commonSrvc: CommonService,
    private fb: FormBuilder,
    private agentSrvc: AgentService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    this.recordForm = this.createFormGroup();
  }

  get f(): { [key: string]: AbstractControl } {
    return this.recordForm.controls;
  }

  createFormGroup(): FormGroup {
    return this.fb.group({
      property_id: [''],
      buyer_id: [''],
      date_sold: ['', Validators.required],
      offer_ammount: ['', [Validators.required, Validators.pattern(this.PRICE_PATTERN)]],
      settlement_terms: ['', [Validators.required, Validators.maxLength(4000), noWhiteSpace]],
      first_name: ['', [Validators.required, Validators.maxLength(20), noWhiteSpace]],
      last_name: ['', [Validators.required, Validators.maxLength(20), noWhiteSpace]],
      email: ['', [Validators.required, Validators.pattern(this.EMAIL_REGEX)]],
      mobile_number: ['', [Validators.required, Validators.pattern(this.MOBILE_REGEX)]],
      current_address: ['', [Validators.required, Validators.maxLength(250), noWhiteSpace]],
      investment_address: ['', Validators.maxLength(250)],
      sale_price: ['', Validators.required],
      deal_log_id: [''],
      deal_log_status: ['']
    });
  }

  ngOnInit(): void {
    this.minDate = new Date().toISOString().split('T')[0];
    this.property_id = this.route.snapshot.paramMap.get('propertyId');
    this.project_id = this.route.snapshot.paramMap.get('projectId');
    
    this.fetchInitialData();
  }

  fetchInitialData(): void {
    forkJoin([
      this.propertyService.getPropertyDetails(
        this.property_id!,
        this.project_id!,
        this.commonSrvc.getFromLocal('property_category'),
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type
      ),
      this.commonSrvc.getPropertyTimeline(this.property_id!),
      this.commonSrvc.getNotificationCount()
    ])
    .pipe(
      switchMap(([propertyRes, timelineRes, notificationRes]) => {
        if (propertyRes.status === 200) {
          this.propertyDetails = propertyRes.data;
        }
        if (timelineRes.status === 200) {
          this.timeline = timelineRes.data;
        }
        if (notificationRes.status === 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
        
        const buyerId = this.propertyDetails.eoi_buyer.buyer_id;
        return this.commonSrvc.getUserDetailsByUserId(buyerId);
      }),
      catchError(error => this.commonSrvc.handleError(error))
    )
    .subscribe(userDetailsRes => {
      if (userDetailsRes.status === 200) {
        this.userDetails = userDetailsRes.data;
        this.setFormValues();
      }
    });
  }

  setFormValues(): void {
    const {
      id,
      eoi_buyer: { buyer_id },
      address,
      price_type,
      fixed_price,
      min_price,
      max_price,
      property_category,
      residential_contract,
      commercial_contract
    } = this.propertyDetails;

    const { first_name, last_name, email, mobile_no, address: userAddress } = this.userDetails;
    const purchase_price = property_category === 1 ? residential_contract.purchase_price : commercial_contract.purchase_price;
    
    this.recordForm.setValue({
      property_id: id,
      buyer_id,
      date_sold: new Date().toISOString().split('T')[0],
      offer_ammount: purchase_price,
      settlement_terms: '',
      first_name,
      last_name,
      email,
      mobile_number: mobile_no,
      current_address: userAddress,
      investment_address: address,
      sale_price: price_type === 1 ? fixed_price : `${min_price} - ${max_price}`,
      deal_log_id: this.timeline[4]?.id || '',
      deal_log_status: ''
    });

    this.f['investment_address'].disable();
    this.f['offer_ammount'].disable();
  }

  submit(): void {
    this.submitted = true;
    this.f['deal_log_status'].setValue(2);

    if (this.recordForm.invalid) return;

    this.agentSrvc.record_a_sale(this.recordForm.getRawValue()).subscribe({
      next: res => {
        if (res.status === 200) {
          this.commonSrvc.back();
        }
      },
      error: err => console.error(err)
    });
  }

  reset() {
    this.recordForm.reset({
      buyer_id: this.f['buyer_id'].value,
      property_id: this.f['property_id'].value,
      deal_log_id: this.f['deal_log_id'].value,
      offer_ammount: this.f['offer_ammount'].value,
      sale_price: this.f['sale_price'].value,
      investment_address: this.f['investment_address'].value,
    });
  }
}
