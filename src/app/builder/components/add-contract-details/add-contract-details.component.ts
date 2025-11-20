import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService, UtilService } from 'src/app/shared/services';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { ProjectService } from '../../services/project.service';
import { PropertyService } from '../../services/property.service';
import { Options } from 'ngx-google-places-autocomplete/objects/options/options';
import { AuthService } from 'src/app/core/services/auth.service';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { catchError, forkJoin, of } from 'rxjs';

@Component({
  selector: 'app-add-contract-details',
  templateUrl: './add-contract-details.component.html',
  styleUrls: ['./add-contract-details.component.scss'],
})
export class AddContractDetailsComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  minDate: any;
  contractForm: FormGroup;
  project_id: any;
  property_id: any;
  propertyDetails: any;
  PRICE_PATTERN = new RegExp(/^(?=.*[1-9])\d{0,8}(\.\d{1,2})?$/);
  NUMBER_PATTERN = new RegExp(/^(?=.*[1-9])\d{0,6}(\.\d{1,2})?$/);
  POST_CODE_PATTERN = new RegExp(/^(?=.*\d).{4,8}$/);
  URL_PATTERN = new RegExp(
    /^((http|https):\/\/.)[-a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)$/
  );
  MOBILE_REGEX = new RegExp(
    /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im
  );
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  YEAR_REGEX = new RegExp(/^[0-9]{0,2}$/im);
  CAR_NO_REGEX = new RegExp(/^( ?[a-zA-Z0-9]){1,9}$/g);
  submitted: boolean = false;
  options: Options = new Options({
    componentRestrictions: { country: 'AU' },
  });
  loginUserDetails: any = this.authSrvc.getFromLocal('currentUser');
  constructor(
    private fb: FormBuilder,
    public commonSrvc: CommonService,
    private route: ActivatedRoute,
    private router: Router,
    private projectSrvc: ProjectService,
    private propertyService: PropertyService,
    private authSrvc: AuthService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    this.contractForm = this.createContractForm();

    this.route.queryParams.subscribe(params => {
      this.project_id = params['project_id'];
      this.property_id = params['property_id'];
      this.contractForm.controls['property_id'].setValue(this.property_id);
    });

    this.initializeLeaseItems();
  }

  // Add an option item to a lease item
  addOption(leaseIndex: number): void {
    const optionsArray = (this.contractForm.get('lease') as FormArray).at(leaseIndex).get('options') as FormArray;
    optionsArray.push(this.fb.group({
      id: [0],
      terms: ['', [Validators.maxLength(100)]],
      year: ['', [Validators.pattern(this.YEAR_REGEX)]],
    }));
  }
  get f(): { [key: string]: AbstractControl } {
    return this.contractForm.controls;
  }
  get leaseItems() {
    return this.contractForm.get('lease') as FormArray;
  }

  ngAfterViewInit(): void {
    this.preventManualInput(['datePickerStart', 'datePickerEnd', 'commencement_date']);
  }

  ngOnInit(): void {
    this.minDate = new Date().toISOString().split('T')[0];
    this.loadInitialData();
  }
  

  createContractForm(): FormGroup {
    return this.fb.group({
      id: [0],
      property_id: [],
      property_category: [''],
      buyer_id: [''],
      address: ['', [Validators.maxLength(250)]],
      suburb: ['', [Validators.maxLength(50)]],
      state: ['', [Validators.maxLength(50)]],
      postcode: ['', [Validators.pattern(this.POST_CODE_PATTERN)]],
      land_type: [''],
      description_lot: ['', [Validators.maxLength(500)]],
      description_on: ['', [Validators.maxLength(500)]],
      title_reference: ['', [Validators.maxLength(150)]],
      area: ['', [Validators.pattern(this.NUMBER_PATTERN)]],
      land_sold_as: ['1'],
      present_use: ['', [Validators.maxLength(100)]],
      local_government: ['', [Validators.maxLength(100)]],
      excluded_fixtures: ['', [Validators.maxLength(500)]],
      included_chattels: ['', [Validators.maxLength(500)]],
      title_encumbrances: ['', [Validators.maxLength(50)]],
      tenants_name: ['', [Validators.maxLength(50)]],
      tenants_terms_and_options: ['', [Validators.maxLength(100)]],
      tenants_starting_date_of_terms: [''],
      tenants_ending_date_of_terms: [''],
      tenants_rent: ['', [Validators.pattern(this.PRICE_PATTERN)]],
      tenants_bond: ['', [Validators.pattern(this.PRICE_PATTERN)]],
      agency_name: ['', [Validators.maxLength(50)]],
      property_manager: ['', [Validators.maxLength(50)]],
      agent_address: ['', [Validators.maxLength(250)]],
      agent_suburb: ['', [Validators.maxLength(50)]],
      agent_state: ['', [Validators.maxLength(50)]],
      agent_postcode: ['', [Validators.pattern(this.POST_CODE_PATTERN)]],
      agent_phone: ['', [Validators.pattern(this.MOBILE_REGEX)]],
      agent_fax: [''],
      agent_mobile: ['', [Validators.pattern(this.MOBILE_REGEX)]],
      agent_email: ['', [Validators.pattern(this.EMAIL_REGEX)]],
      pool_safety_question1_answer: [''],
      pool_safety_question2_answer: [''],
      electrical_safety_question1_answer: [''],
      electrical_safety_question2_answer: [''],
      neighbourhood_disputes_question1_answer_option1: [''],
      neighbourhood_disputes_question1_answer_option2: [''],
      gst_withholding_question1_answer: [''],
      gst_withholding_question2_answer_option1: [''],
      gst_withholding_question2_answer_option2: [''],
      lease: this.fb.array([]),
    });
  }

  initializeLeaseItems() {
    for (let i = 0; i < 2; i++) {
      this.leaseItems.push(this.fb.group({
        id: [0],
        tenant_name: ['', [Validators.maxLength(50)]],
        use: ['', [Validators.maxLength(100)]],
        location_tenancy_no: ['', [Validators.maxLength(50)]],
        area_of_tenancy: ['', [Validators.pattern(this.NUMBER_PATTERN)]],
        current_rent_per_annum: ['', [Validators.pattern(this.PRICE_PATTERN)]],
        outgoings_type: [''],
        current_commencement_date: [''],
        current_term: ['', [Validators.maxLength(100)]],
        tenant_car_no: ['', [Validators.pattern(this.CAR_NO_REGEX)]],
        tenant_car_rate: ['', [Validators.pattern(this.PRICE_PATTERN)]],
        tenant_car_duration: [''],
        lease_documents: [''],
        lease_incentives: ['', [Validators.maxLength(100)]],
        options: this.fb.array([]),
      }));

      for (let j = 0; j < 3; j++) {
        this.addOption(i);
      }
    }
  }

  preventManualInput(elementsIds: string[]): void {
    elementsIds.forEach(id => {
      const element = document.getElementById(id);
      element?.addEventListener('keydown', (event) => event.preventDefault());
    });
  }

  loadInitialData(): void {
    forkJoin([
      this.propertyService.getPropertyDetails(
        this.property_id,
        this.project_id,
        this.commonSrvc.getFromLocal('property_category'),
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type
      ),
      this.commonSrvc.getNotificationCount(),
      this.propertyService.getPrefilledContractDetails(
        this.property_id,
        this.commonSrvc.getFromLocal('property_category')
      ),
    ])
    .pipe(
      catchError((error) => this.commonSrvc.handleError(error))
    )
    .subscribe(([propertyRes, notificationRes, contractDetails]) => {
      if (propertyRes?.status === 200) {
        this.propertyDetails = propertyRes.data;
        this.setFormValues();
      }
      if (notificationRes?.status === 200) {
        this.notificationService.setNotificationCount(notificationRes.data);
      }
      if (contractDetails?.status === 200) {
        this.contractForm.patchValue(contractDetails.data);
      }
    });

    this.contractForm.controls['property_category'].setValue(this.commonSrvc.getFromLocal('property_category'));
    this.contractForm.controls['buyer_id'].setValue(this.commonSrvc.getFromLocal('buyer_id'));
  }

  submit(): void {
    this.submitted = true;
    if (this.contractForm.invalid) return;

    this.propertyService.property_contract(this.contractForm.getRawValue()).subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          this.router.navigate(['/manage-title-search'], {
            queryParams: {
              project_id: this.project_id,
              property_id: this.property_id,
              seller_id: this.loginUserDetails.id,
              upload_by_id: this.loginUserDetails.id,
            },
          });
        }
      },
      error: (err: any) => console.error('Submission error:', err)
    });
  }

  find(value: any) {
    return value.controls;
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
            this.setFormValues();
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  setFormValues(): void {
    const { address, city, state, post_code, name, external_size } = this.propertyDetails;
    this.contractForm.patchValue({
      address, suburb: city, state, postcode: post_code, title_reference: name, area: external_size
    });
  }
  searchedAddress: any;
  handleAddressChange(address: any) {
    this.f['agent_address'].setValue(address.formatted_address);
    this.searchedAddress = address.formatted_address;
    for (let i = 1; i < address.address_components.length; i++) {
      let mapAddress = address.address_components[i];
      let houseNumber;
      let street;
      let mapCity;
      let mapState;
      let mapcountry;
      let mapPaostalCode;
      if (mapAddress.long_name != '') {
        if (mapAddress.types[0] == 'street_number') {
          houseNumber = mapAddress.long_name;
        } else {
          houseNumber = '';
        }
        if (mapAddress.types[0] == 'route') {
          street = mapAddress.long_name;
        } else {
          street = '';
        }

        if (mapAddress.types[0] == 'locality') {
          mapCity = mapAddress.long_name;
          this.f['agent_suburb'].setValue(mapCity);
        } else {
          mapCity = '';
        }
        if (mapAddress.types[0] == 'administrative_area_level_1') {
          mapState = mapAddress.long_name;
          this.f['agent_state'].setValue(mapState);
        } else {
          mapState = '';
        }
        if (mapAddress.types[0] == 'country') {
          mapcountry = mapAddress.long_name;
          // this.f['country'].setValue(mapcountry);
        } else {
          mapcountry = '';
        }
        if (mapAddress.types[0] == 'postal_code') {
          mapPaostalCode = mapAddress.long_name + ',';
          this.f['agent_postcode'].setValue(mapPaostalCode.replace(/,/g, ''));
        } else {
          mapPaostalCode = '';
        }
        let streets = street && houseNumber ? houseNumber + ', ' + street : '';
        mapAddress = streets ? streets : street;
      }
    }
  }

  ngOnDestroy(): void {
    this.commonSrvc.removeItemFromLocal('buyer_id');
  }
}
