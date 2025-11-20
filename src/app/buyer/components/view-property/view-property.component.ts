import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { NgxGalleryOptions } from '@kolkov/ngx-gallery';
import { NgxGalleryImage } from '@kolkov/ngx-gallery';
import { NgxGalleryAnimation } from '@kolkov/ngx-gallery';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from 'src/app/core/services/auth.service';
import { ConfirmationDialogComponent } from 'src/app/shared/components/confirmation-dialog/confirmation-dialog.component';
import { RegularUpdatesSlidesComponent } from 'src/app/shared/components/regular-updates-slides/regular-updates-slides.component';
import { FileUploadConfigInterface } from 'src/app/shared/models';
import {
  CommonService,
  UploadFileService,
  UtilService,
} from 'src/app/shared/services';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { environment } from 'src/environments/environment';
import { PropertyService } from 'src/app/builder/services/property.service';
import { AssignAgentToDealComponent } from '../../modals/assign-agent-to-deal/assign-agent-to-deal.component';
import { AgentService } from '../../services/agent.service';
import { catchError, forkJoin, of, throwError } from 'rxjs';
import { FinanceService } from '../../services/finance.service';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-view-property',
  templateUrl: './view-property.component.html',
  styleUrls: ['./view-property.component.scss'],
})
export class ViewPropertyComponent implements OnInit {
  similarProperty: OwlOptions = {
    loop: false,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: false,
    margin: 20,
    navSpeed: 700,
    navText: ['', ''],
    responsive: {
      0: {
        items: 1,
      },
      576: {
        items: 2,
      },
      740: {
        items: 2,
      },
      940: {
        items: 3,
      },
      1199: {
        items: 4,
      },
    },
    nav: true,
  };
  similarpropertyInnerSlider: OwlOptions = {
    loop: false,
    mouseDrag: false,
    touchDrag: false,
    pullDrag: false,
    dots: true,
    navSpeed: 700,
    //navText: ['', ''],
    responsive: {
      0: {
        items: 1,
      },
      400: {
        items: 1,
      },
      740: {
        items: 1,
      },
      940: {
        items: 1,
      },
    },
    nav: true,
  };
  isMore: boolean = false;
  galleryOptions!: NgxGalleryOptions[];
  galleryOptionsRegularUpdate!: NgxGalleryOptions[];
  galleryImages: NgxGalleryImage[] = [];
  regularGalleryImages: NgxGalleryImage[] = [];
  noGalleryImages: NgxGalleryImage[] = [];
  property_id: any;
  project_id: any;
  propertyDetails: any;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public PROJECT_LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public MEDIA_URL_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  public PROPERTY_DOCUMENT_PATH = environment.PROPERTY_DOCUMENT_PATH;
  public VALUTION_PATH = environment.VALUATION;
  public APPRAISAL_PATH = environment.APPRAISAL;
  public PROPERTY_REGULAR_UPDATE_PATH =
    environment.PROPERTY_REGULAR_UPDATE_PATH;
  public MEDIA_BUCKET_DOCUSIGN = environment.MEDIA_BUCKET_DOCUSIGN;
  public DOCUSIGN_FORM6_CONTRACT_SALES =
    environment.DOCUSIGN_FORM6_CONTRACT_SALES;
  public BUYER_EOI = environment.BUYER_EOI;
  public BUYER_SELLER_CONTRACT_RESIDENTIAL =
    environment.BUYER_SELLER_CONTRACT_RESIDENTIAL;
  public BUYER_SELLER_CONTRACT_COMMERCIAL =
    environment.BUYER_SELLER_CONTRACT_COMMERCIAL;
  public DEPOSIT_RECEIPT = environment.DEPOSIT_RECEIPT;
  isVideoOpen: boolean = false;
  lat: any;
  lng: any;
  deviceType: any = 'web';
  agents: any = [];
  lawyers: any = [];
  brokers: any = [];
  loginUserDetails: any;
  selectedNewRegularPropertyPhotosSrc: any = [];
  selectedRegularPropertyImages: any = [];
  submitted: boolean = false;
  regularUpdates: any = [];
  regularUpdateCount: any = 0;
  page: number = 1;
  isFromAgentDetails: boolean = false;
  enquiryForm: FormGroup;
  enquirySubmitted: boolean = false;
  MOBILE_REGEX = new RegExp(
    /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im
  );
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  zoom: number = 15;
  selectedAgentId: any = '';
  propertyDepositeReceiptConfig: FileUploadConfigInterface = {
    fileTypes: environment.imageFileAllowedFormats,
    size: environment.imageFileUploadSize,
  };
  selectedReceiptValue: any = '';
  selectedReceiptFile!: File;
  depositeAmount: any;
  isExtentionBoxVisible: boolean = false;
  extensionForm: FormGroup;
  extensionSubmitted: boolean = false;
  selectedExtensionDocValue: any = '';
  selectedExtensionDocFile!: File;
  show_extension_button: boolean = false;
  expired: boolean = false;
  timeline: any = [];
  similar_properties: any = [];
  showSimilar: boolean = false;
  constructor(
    private route: ActivatedRoute,
    private propertyService: PropertyService,
    private router: Router,
    private modalService: NgbModal,
    private authSrvc: AuthService,
    public commonSrvc: CommonService,
    private fb: FormBuilder,
    private util: UtilService,
    private fileUploadService: UploadFileService,
    private agentSrvc: AgentService,
    private financeService: FinanceService,
    private notificationSrvc: NotificationService
  ) {
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');

    this.extensionForm = this.fb.group({
      property_id: [],
      agent_id: [],
      seller_id: [],
      buyer_id: [],
      lawyer_id: [],
      reason_of_extend: [
        '',
        [Validators.required, Validators.maxLength(500), noWhiteSpace],
      ],
      days: ['', [Validators.required]],
      settlement_date: [],
      extension_doc: ['', [Validators.required]],
    });

    this.enquiryForm = this.fb.group({
      property_id: [],
      message: [
        '',
        [Validators.required, Validators.maxLength(200), noWhiteSpace],
      ],
      name: ['', [Validators.required, Validators.maxLength(40), noWhiteSpace]],
      email: ['', [Validators.required, Validators.pattern(this.EMAIL_REGEX)]],
      mobile: [
        '',
        [Validators.required, Validators.pattern(this.MOBILE_REGEX)],
      ],
      scheduling_inspection: [0],
      price_info: [0],
      rate_fee: [0],
      similiar_property: [0],
    });

    this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationEnd) {
        if (event.url.includes('/builder/agent/view-property')) {
          this.isFromAgentDetails = true;
        }
      }
    });
  }

  get ef(): { [key: string]: AbstractControl } {
    return this.enquiryForm.controls;
  }

  get formExtension(): { [key: string]: AbstractControl } {
    return this.extensionForm.controls;
  }

  handleExpiration(expired: boolean) {
    this.expired = expired;
  }

  ngOnInit(): void {
    this.initializeQueryParams();
    this.initializeGalleryOptions();
    this.initializeGalleryOptionsRegularUpdate();
    this.loadNoGalleryImages();
    this.loadPropertyData();
  }

  private initializeQueryParams(): void {
    this.route.queryParams.subscribe((params) => {
      if (params['id'] && params['project_id']) {
        this.setQueryParams(params);
        this.setEnquiryFormValues();
        this.disableEnquiryFormFields();
      }
    });
  }

  private setQueryParams(params: any): void {
    this.property_id = params['id'];
    this.project_id = params['project_id'];
    this.deviceType = params['deviceType'];
  }

  private setEnquiryFormValues(): void {
    this.enquiryForm.get('property_id')?.setValue(this.property_id);
    this.enquiryForm
      .get('name')
      ?.setValue(
        `${this.loginUserDetails.first_name} ${this.loginUserDetails.last_name}`
      );
    this.enquiryForm.get('email')?.setValue(this.loginUserDetails.email);
    this.enquiryForm.get('mobile')?.setValue(this.loginUserDetails.mobile_no);
  }

  private disableEnquiryFormFields(): void {
    this.ef['name'].disable();
    this.ef['email'].disable();
    this.ef['mobile'].disable();
  }

  private initializeGalleryOptions(): void {
    this.galleryOptions = [
      {
        width: '100px',
        height: '100px',
        imagePercent: 85,
        thumbnailsPercent: 12,
        thumbnailsMargin: 10,
        thumbnailMargin: 10,
        thumbnailsColumns: 9,
        imageAnimation: NgxGalleryAnimation.Slide,
      },
      {
        breakpoint: 800,
        width: '100%',
        height: '600px',
        imagePercent: 85,
        thumbnailsPercent: 15,
        thumbnailsMargin: 15,
        thumbnailMargin: 15,
        thumbnailsColumns: 5,
      },
      {
        breakpoint: 991,
        width: '100%',
        height: '600px',
        imagePercent: 85,
        thumbnailsPercent: 12,
        thumbnailsMargin: 10,
        thumbnailMargin: 10,
        thumbnailsColumns: 6,
      },
      {
        breakpoint: 1199,
        width: '100%',
        height: '600px',
        imagePercent: 85,
        thumbnailsPercent: 15,
        thumbnailsMargin: 10,
        thumbnailMargin: 10,
        thumbnailsColumns: 8,
      },
      {
        breakpoint: 400,
        preview: false,
      },
    ];
  }

  private initializeGalleryOptionsRegularUpdate(): void {
    this.galleryOptionsRegularUpdate = [
      {
        width: '100px',
        height: '100px',
        imagePercent: 85,
        imageAnimation: NgxGalleryAnimation.Slide,
      },
      {
        breakpoint: 800,
        width: '100%',
        height: '600px',
        imagePercent: 85,
      },
      {
        breakpoint: 991,
        width: '100%',
        height: '600px',
        imagePercent: 85,
      },
      {
        breakpoint: 1199,
        width: '100%',
        height: '600px',
        imagePercent: 85,
      },
      {
        breakpoint: 400,
        preview: false,
        thumbnails: false,
        imageArrows: false,
      },
    ];
  }

  private loadNoGalleryImages(): void {
    this.noGalleryImages.push({
      small: '../assets/images/no-image.svg',
      medium: '../assets/images/no-image.svg',
      big: '../assets/images/no-image.svg',
    });
  }

  private loadPropertyData(): void {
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
      this.propertyService.getAgents(this.property_id),
      this.propertyService.getLawyers(this.property_id),
      this.propertyService.getBrokers(this.property_id),
      this.propertyService.getRegularUpdates(this.property_id, this.page),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(this.handlePropertyDataResponse.bind(this));
  }

  private handlePropertyDataResponse(responses: any[]): void {
    const [
      propertyDetailsRes,
      timelineRes,
      agentsRes,
      lawyersRes,
      brokersRes,
      regularUpdatesRes,
      notificationRes,
    ] = responses;

    if (propertyDetailsRes?.status === 200 && propertyDetailsRes.data) {
      this.updatePropertyDetails(propertyDetailsRes.data);
      this.updatePropertyRelatedData(
        timelineRes,
        agentsRes,
        lawyersRes,
        brokersRes,
        regularUpdatesRes
      );
      this.updateGalleryImages(propertyDetailsRes.data.property_media);
      this.updateSettlementDate(propertyDetailsRes.data);
      this.updateDepositAmount(propertyDetailsRes.data);
    }
    if (notificationRes?.status === 200) {
      this.notificationSrvc.setNotificationCount(notificationRes.data);
    }
  }

  private updatePropertyDetails(data: any): void {
    this.propertyDetails = data;
    this.lat = parseInt(data.lat);
    this.lng = parseInt(data.long);
  }

  private updatePropertyRelatedData(
    timelineRes: any,
    agentsRes: any,
    lawyersRes: any,
    brokersRes: any,
    regularUpdatesRes: any
  ): void {
    this.timeline = timelineRes?.data || [];
    this.agents = agentsRes?.data || [];
    this.lawyers = lawyersRes?.data || [];
    this.brokers = brokersRes?.data || [];
    this.regularUpdates = regularUpdatesRes?.data?.results || [];
    this.regularUpdateCount = regularUpdatesRes?.data?.totalPages || 0;
  }

  private updateGalleryImages(propertyMedia: any[]): void {
    if (propertyMedia?.length) {
      propertyMedia.forEach((item) => {
        this.galleryImages.push({
          small: `${this.MEDIA_URL}${this.PROPERTY_GALLERY_PATH}${item.filename}`,
          medium: `${this.MEDIA_URL}${this.PROPERTY_GALLERY_PATH}${item.filename}`,
          big: `${this.MEDIA_URL}${this.PROPERTY_GALLERY_PATH}${item.filename}`,
        });
      });
    }
  }

  private updateSettlementDate(data: any): void {
    // if (
    //   data &&
    //   this.findCategory() &&
    //   !data.property_final_extend_settlement_date
    // ) {
    //   const settlementDate = new Date(this.findCategory().contract_date);
    //   const startDate = new Date(settlementDate);
    //   startDate.setDate(settlementDate.getDate() - 7);
    //   const endDate = new Date(settlementDate);
    //   endDate.setDate(settlementDate.getDate() - 5);
    //   const currentDate = new Date();
    //   this.show_extension_button =
    //     currentDate >= startDate && currentDate <= endDate;
    // }
    if (
      data &&
      this.findCategory() &&
      data.property_final_extend_settlement_date
    ) {
      let targetDateStr =
      data.property_final_extend_settlement_date.settlement_date;
    let targetDate:any = new Date(targetDateStr);
    let currentDate:any = new Date();

    // Calculate the time difference in milliseconds
    let timeDifference = targetDate - currentDate;

    // Convert the time difference from milliseconds to days
    let daysDifference = timeDifference / (1000 * 3600 * 24);

    // Check if the current date is within 3 days before the target date
    let isWithinThreeDays = daysDifference <= 3 && daysDifference >= 0;
    this.show_extension_button = isWithinThreeDays;
    }
  }

  private updateDepositAmount(data: any): void {
    if (!data.property_final_deposit && data.eoi_buyer && this.findCategory()) {
      this.depositeAmount = data.eoi_buyer.deposite || 0;
    } else if (
      data.property_final_deposit &&
      data.eoi_buyer &&
      this.findCategory()
    ) {
      this.depositeAmount = data.property_final_deposit.deposite || 0;
    }
  }

  getPropertyDetails(): void {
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
        next: (res: any) => this.handlePropertyDetailsResponse(res),
        error: (err: any) => console.error(err),
      });
  }

  private handlePropertyDetailsResponse(res: any): void {
    if (res.status === 200 && res.data) {
      this.propertyDetails = res.data;
      this.lat = parseInt(this.propertyDetails.lat);
      this.lng = parseInt(this.propertyDetails.long);
      this.updateDepositAmount(res.data);
      this.updateGalleryImages(res.data.property_media);
      this.updateSettlementDate(res.data);
    }
  }

  getPropertyTimeline() {
    this.commonSrvc.getPropertyTimeline(this.property_id).subscribe({
      next: (res: any) => {
        if (res.status == 200 && res.data) {
          if (res.data.length) {
            this.timeline = res.data;
          }
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  getAgents() {
    this.propertyService.getAgents(this.property_id).subscribe({
      next: (res: any) => {
        if (res.status == 200 && res.data) {
          this.agents = res.data;
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }
  getLawyers() {
    this.propertyService.getLawyers(this.property_id).subscribe({
      next: (res: any) => {
        if (res.status == 200 && res.data) {
          this.lawyers = res.data;
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }
  getBrokers() {
    this.propertyService.getBrokers(this.property_id).subscribe({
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

  openGallery(image: any) {
    let ngbModalOptions: NgbModalOptions = {
      size: 'lg',
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      RegularUpdatesSlidesComponent,
      ngbModalOptions
    );
    modalRef.componentInstance.image =
      this.MEDIA_URL + this.PROPERTY_REGULAR_UPDATE_PATH + image;
    modalRef.result
      .then((result: any) => {
        if (result) {
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }

  handleFileNotFound(event: MouseEvent, type: string, fileName: string = ''): void {
    let fileUrl: string;

    switch (type) {
      case 'form6':
        fileUrl = `${this.MEDIA_BUCKET_DOCUSIGN}${this.DOCUSIGN_FORM6_CONTRACT_SALES}${fileName}`;
        break;
      case 'eoi':
        fileUrl = `${this.MEDIA_BUCKET_DOCUSIGN}${this.BUYER_EOI}${fileName}`;
        break;
      case 'contract':
        fileUrl = this.propertyDetails.property_category === 1
          ? `${this.MEDIA_URL_DOCUMENT}${this.BUYER_SELLER_CONTRACT_RESIDENTIAL}${fileName}`
          : `${this.MEDIA_URL_DOCUMENT}${this.BUYER_SELLER_CONTRACT_COMMERCIAL}${fileName}`;
        break;
      case 'receipt':
        fileUrl = `${this.MEDIA_URL_DOCUMENT}${this.DEPOSIT_RECEIPT}${fileName}`;
        break;
      case 'appraisal':
        fileUrl = `${this.MEDIA_URL_DOCUMENT}${this.PROPERTY_DOCUMENT_PATH}${this.APPRAISAL_PATH}${fileName}`;
        break;
      case 'valuation':
        fileUrl = `${this.MEDIA_URL_DOCUMENT}${this.PROPERTY_DOCUMENT_PATH}${this.VALUTION_PATH}${fileName}`;
        break;
      default:
        return;
    }

    const request = new XMLHttpRequest();
    request.open('HEAD', fileUrl, false);
    request.send();

    if (request.status === 404 || request.status === 403) {
      this.router.navigate(['/file-not-found']);
      event.preventDefault(); // Prevent the default link behavior
    }
  }

  sendEnquiry() {
    this.enquirySubmitted = true;
    let data = this.enquiryForm.getRawValue();
    data.scheduling_inspection = data.scheduling_inspection ? 1 : 0;
    data.price_info = data.price_info ? 1 : 0;
    data.rate_fee = data.rate_fee ? 1 : 0;
    data.similiar_property = data.similiar_property ? 1 : 0;
    data.enquiry_count = this.propertyDetails.enquiry_count;
    if (this.enquiryForm.valid) {
      this.propertyService.sendEnquiry(data).subscribe({
        next: (res: any) => {
          if (res.status == 200) {
            this.enquiryForm.reset({
              name: this.ef['name'].value,
              email: this.ef['email'].value,
              mobile: this.ef['mobile'].value,
            });
            this.enquirySubmitted = false;
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
    }
  }

  submitEOI() {
    let data = {
      seller_id: this.propertyDetails.project.seller_id,
      property_id: this.propertyDetails.id,
      first_name: this.loginUserDetails.first_name,
      last_name: this.loginUserDetails.last_name,
      email: this.loginUserDetails.email,
      mobile: this.loginUserDetails.mobile_no,
      address: this.loginUserDetails.address,
      suburb: this.loginUserDetails.city,
      state: this.loginUserDetails.state,
      post_code: this.loginUserDetails.post_code,
      property_name: this.propertyDetails.name,
      price_offered:
        this.propertyDetails.price_type == 1
          ? this.propertyDetails.fixed_price
          : this.propertyDetails.min_price +
            ' - ' +
            this.propertyDetails.max_price,
    };

    this.propertyService.submitEOI(data).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.getPropertyDetails();
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  navigateToApplyFinance(
    loginUserId: any,
    project_id: any,
    property_id: any,
    agent_id: any
  ) {
    if (this.loginUserDetails.role_id == 2) {
      this.router.navigate([
        '/agent/apply-for-finance/' +
          loginUserId +
          '/' +
          project_id +
          '/' +
          property_id +
          '/' +
          agent_id,
      ]);
    } else if (this.loginUserDetails.role_id == 3) {
      this.router.navigate([
        '/buyer/apply-for-finance/' +
          loginUserId +
          '/' +
          project_id +
          '/' +
          property_id +
          '/' +
          agent_id,
      ]);
    }
  }

  agentChange(event: any) {
    this.selectedAgentId = event.target.value;
  }

  assignPropertyToLawyer(property_id: any) {
    this.commonSrvc.assignPropertyToLawyer(property_id, (status) => {
      if (status) {
        forkJoin([
          this.propertyService.getPropertyDetails(
            this.property_id,
            this.project_id,
            this.commonSrvc.getFromLocal('property_category'),
            this.commonSrvc.lat,
            this.commonSrvc.long,
            this.commonSrvc.device_type
          ),
          this.propertyService.getLawyers(this.property_id),
        ])
          .pipe(
            catchError((error) => this.commonSrvc.handleError(error))
          )
          .subscribe(([propertyDetailsRes, lawyersRes]) => {
            if (
              propertyDetailsRes &&
              propertyDetailsRes.status == 200 &&
              propertyDetailsRes.data
            ) {
              this.lawyers = lawyersRes.data || [];
              this.propertyDetails = propertyDetailsRes.data;
              this.lat = parseInt(this.propertyDetails.lat);
              this.lng = parseInt(this.propertyDetails.long);
              if (
                !this.propertyDetails.property_final_deposit &&
                this.propertyDetails.eoi_buyer &&
                this.findCategory()
              ) {
                this.depositeAmount = this.propertyDetails.eoi_buyer.deposite
                  ? this.propertyDetails.eoi_buyer.deposite
                  : 0;
              } else if (
                this.propertyDetails.property_final_deposit &&
                this.propertyDetails.eoi_buyer &&
                this.findCategory()
              ) {
                this.depositeAmount = this.propertyDetails
                  .property_final_deposit.deposite
                  ? this.propertyDetails.property_final_deposit.deposite
                  : 0;
              }

              if (
                this.propertyDetails &&
                this.propertyDetails.property_media.length
              ) {
                this.propertyDetails.property_media.map((item: any) => {
                  this.galleryImages.push({
                    small:
                      this.MEDIA_URL +
                      this.PROPERTY_GALLERY_PATH +
                      item.filename,
                    medium:
                      this.MEDIA_URL +
                      this.PROPERTY_GALLERY_PATH +
                      item.filename,
                    big:
                      this.MEDIA_URL +
                      this.PROPERTY_GALLERY_PATH +
                      item.filename,
                  });
                });
              }
              if (
                this.propertyDetails &&
                this.findCategory() &&
                !this.propertyDetails.property_final_extend_settlement_date
              ) {
                const settlementDate = new Date(
                  this.findCategory().contract_date
                );

                const startDate = new Date(settlementDate);
                startDate.setDate(settlementDate.getDate() - 7);

                const endDate = new Date(settlementDate);
                endDate.setDate(settlementDate.getDate() - 5);

                const currentDate = new Date();

                this.show_extension_button =
                  currentDate >= startDate && currentDate <= endDate;
              }
            }
          });
      }
    });
  }

  assignPropertyToBroker(property_id: any) {
    this.commonSrvc.assignPropertyToBroker(property_id, (status) => {
      if (status) {
        forkJoin([
          this.propertyService.getPropertyDetails(
            this.property_id,
            this.project_id,
            this.commonSrvc.getFromLocal('property_category'),
            this.commonSrvc.lat,
            this.commonSrvc.long,
            this.commonSrvc.device_type
          ),
          this.propertyService.getBrokers(this.property_id),
        ])
          .pipe(
            catchError((error) => this.commonSrvc.handleError(error))
          )
          .subscribe(([propertyDetailsRes, brokersRes]) => {
            if (
              propertyDetailsRes &&
              propertyDetailsRes.status == 200 &&
              propertyDetailsRes.data
            ) {
              this.brokers = brokersRes.data || [];
              this.propertyDetails = propertyDetailsRes.data;
              this.lat = parseInt(this.propertyDetails.lat);
              this.lng = parseInt(this.propertyDetails.long);
              if (
                !this.propertyDetails.property_final_deposit &&
                this.propertyDetails.eoi_buyer &&
                this.findCategory()
              ) {
                this.depositeAmount = this.propertyDetails.eoi_buyer.deposite
                  ? this.propertyDetails.eoi_buyer.deposite
                  : 0;
              } else if (
                this.propertyDetails.property_final_deposit &&
                this.propertyDetails.eoi_buyer &&
                this.findCategory()
              ) {
                this.depositeAmount = this.propertyDetails
                  .property_final_deposit.deposite
                  ? this.propertyDetails.property_final_deposit.deposite
                  : 0;
              }

              if (
                this.propertyDetails &&
                this.propertyDetails.property_media.length
              ) {
                this.propertyDetails.property_media.map((item: any) => {
                  this.galleryImages.push({
                    small:
                      this.MEDIA_URL +
                      this.PROPERTY_GALLERY_PATH +
                      item.filename,
                    medium:
                      this.MEDIA_URL +
                      this.PROPERTY_GALLERY_PATH +
                      item.filename,
                    big:
                      this.MEDIA_URL +
                      this.PROPERTY_GALLERY_PATH +
                      item.filename,
                  });
                });
              }
              if (
                this.propertyDetails &&
                this.findCategory() &&
                !this.propertyDetails.property_final_extend_settlement_date
              ) {
                const settlementDate = new Date(
                  this.findCategory().contract_date
                );

                const startDate = new Date(settlementDate);
                startDate.setDate(settlementDate.getDate() - 7);

                const endDate = new Date(settlementDate);
                endDate.setDate(settlementDate.getDate() - 5);

                const currentDate = new Date();

                this.show_extension_button =
                  currentDate >= startDate && currentDate <= endDate;
              }
            }
          });
      }
    });
  }

  assignPropertyToAgent(property_id: any) {
    this.commonSrvc.assignPropertyToAgent(property_id, (status) => {
      if (status) {
        this.getPropertyDetails();
      }
    });
  }
  navigateToAgentDetail(agentId: any) {
    let encryptedAgentId:any = this.commonSrvc.encryptQueryParams(agentId);
    this.router.navigate(['/view-agent-properties'], {
      queryParams: { agentId: encryptedAgentId },
    });
  }
  navigateToLawyerDetail(lawyerId: any, assignedByRoles: any) {
    if (this.checkAssignedBy(assignedByRoles)) {
      this.router.navigate(['/buyer/lawyer-detail/'], {
        queryParams: {
          lawyerId: this.commonSrvc.encryptQueryParams(lawyerId)
        },
      });
    }
  }
  navigateToBrokerDetail(brokerId: any) {
    this.router.navigate(['/buyer/broker-detail/'], {
      queryParams: {
        brokerId: this.commonSrvc.encryptQueryParams(brokerId)
      },
    });
  }
  moveToEnquiryForm() {
    const element = document.getElementById('enquiry_form');

    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
      });
    }
  }
  assignAgentToDeal() {
    let ngbModalOptions: NgbModalOptions = {
      size: 'lg',
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      AssignAgentToDealComponent,
      ngbModalOptions
    );
    modalRef.componentInstance.property_id = this.propertyDetails.id;
    modalRef.result
      .then((result: any) => {
        if (result) {
          this.createDeal(result);
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }
  createDeal(agent_id: any) {
    let data = {
      property_id: this.propertyDetails.id,
      deal_id: this.propertyDetails.deals ? this.propertyDetails.deals.id : '',
      agent_id: agent_id,
      seller_id: this.propertyDetails.project.seller_id,
    };
    this.agentSrvc.createDeal(data).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.getPropertyDetails();
          this.getAgents();
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }
  getRegularUpdate() {
    this.propertyService
      .getRegularUpdates(this.property_id, this.page)
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.regularUpdates.push(...res.data.results);
            this.regularUpdateCount = res.data.totalPages;
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  showMore() {
    this.page++;
    this.getRegularUpdate();
  }
  mapNumberToLabel(num: string): string {
    switch (num) {
      case '10':
        return "OAPG's";
      case '1':
        return "Seller's";
      case '3':
        return "Buyer's";
      default:
        return '';
    }
  }

  findCategory() {
    if (this.propertyDetails.property_category == 1) {
      return this.propertyDetails.residential_contract;
    } else {
      return this.propertyDetails.commercial_contract;
    }
  }

  setSelectedPropertyDepositeReceipt(event: File): void {
    this.selectedReceiptValue = event.name;
    this.selectedReceiptFile = event;
  }

  setSelectedExtensionDoc(event: File): void {
    this.selectedExtensionDocValue = event.name;
    this.selectedExtensionDocFile = event;
    this.extensionForm.controls['extension_doc'].setValue(
      this.selectedExtensionDocValue
    );
  }

  madeDeposit() {
    let data = {
      property_id: this.propertyDetails.id,
      deposite: this.depositeAmount,
      agent_id: this.findCategory().agent_id,
      seller_id: this.findCategory().seller_id,
      buyer_id: this.findCategory().buyer_id,
      lawyer_id: this.findCategory().lawyer_id,
      deposite_receipt: this.selectedReceiptValue,
    };
    this.commonSrvc.madeDeposit(data).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          if (res.data && res.data.signedRequest) {
            let url: any = this.commonSrvc.uploadDepositReceipt(
              res.data.signedRequest,
              res.data.url,
              this.selectedReceiptFile
            );
          }
          this.getPropertyDetails();
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  isBoxOpen() {
    this.isExtentionBoxVisible = !this.isExtentionBoxVisible;
    if(this.isExtentionBoxVisible){
      document.getElementById('extention_form')!.scrollIntoView();
    }
  }

  requestExtension() {
    this.extensionSubmitted = true;
    if (!this.extensionForm.valid) {
      return;
    }
    this.extensionForm.controls['property_id'].setValue(
      this.propertyDetails.id
    );
    this.extensionForm.controls['agent_id'].setValue(
      this.findCategory().agent_id
    );
    this.extensionForm.controls['seller_id'].setValue(
      this.findCategory().seller_id
    );
    this.extensionForm.controls['buyer_id'].setValue(
      this.findCategory().buyer_id
    );
    this.extensionForm.controls['lawyer_id'].setValue(
      this.findCategory().lawyer_id
    );
    this.extensionForm.controls['settlement_date'].setValue(
      this.findCategory().contract_date
    );
    this.commonSrvc.requestExtension(this.extensionForm.value).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.extensionForm.reset();
          this.extensionSubmitted = false;
          this.isExtentionBoxVisible = false;
          if (res.data && res.data.signedRequest) {
            let url: any = this.commonSrvc.uploadDepositReceipt(
              res.data.signedRequest,
              res.data.url,
              this.selectedExtensionDocFile
            );
            this.getPropertyDetails();
          }
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  requestAccountDetails() {
    this.propertyService
      .requestAccountDetails(
        this.findCategory().lawyer_id,
        this.propertyDetails.id
      )
      .subscribe({
        next: (res: any) => {
          if (res.status == 200) {
            this.getPropertyDetails();
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  finance_available() {
    let data = {
      property_id: this.property_id,
      applied_by: this.propertyDetails.deals.agent_id,
      applied_for: this.loginUserDetails.user_id, //this.f['customer_id'].getRawValue(),
      broker_id: null,
      deal_log_id: this.timeline[2].id,
      deal_log_status: 2,
      is_unconditional: 1,
    };
    this.financeService.applyForFinance(data).subscribe({
      next: (res: any) => {
        if (res.status == 200 && res.data) {
          this.ngOnInit();
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  payRemainingAmount(id: any) {
    this.commonSrvc
      .madeDeposit({
        id,
        status: 2,
        settlement_status: 1,
        deal_log_id: this.timeline[3].id,
        deal_log_status: 1,
        settlement: this.findCategory().balance,
        property_id: this.propertyDetails.id,
      })
      .subscribe({
        next: (res: any) => {
          if (res.status == 200) {
            this.getPropertyDetails();
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  getSimilarProperties() {
    this.showSimilar = true;
    let price =
      this.propertyDetails.price_type == 1
        ? this.propertyDetails.fixed_price
        : this.propertyDetails.min_price;
    this.commonSrvc
      .getSimilarProperties(
        this.propertyDetails.property_category,
        this.propertyDetails.city,
        this.propertyDetails.type,
        price
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.similar_properties = res.data.results;
            document.getElementById('similar')!.scrollIntoView();
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  viewProperty(id: number, project_id: number, property_category: any) {
    this.commonSrvc.setInLocal('property_category', property_category);
    this.router.navigate(['/buyer/view-property/'], {
      queryParams: {
        project_id: project_id,
        id: id,
      },
    });
  }

  viewFinanceStatus(project_id: any, property_id: any, id: any) {
    this.commonSrvc.setInLocal(
      'property_category',
      this.propertyDetails.property_category
    );
    this.router.navigate([
      '/buyer/applied-finance-status',
      project_id,
      property_id,
      id,
    ]);
  }

  async call(
    isAudio: number = 1,
    id: string | null = null,
    firstName: string | null = null,
    lastName: string | null = null
  ): Promise<void> {
    try {
      const available = await this.checkDeviceAvailability(isAudio);
      if (!available) {
        this.util.showError(
          isAudio === 0
            ? 'Unable to access camera. Please make sure you have a camera attached.'
            : 'Unable to access microphone. Please make sure you have a microphone attached.'
        );
        return;
      }

      const name = `${firstName ?? ''} ${lastName ?? ''}`.trim();
      this.commonSrvc.call({ user_id: id, name, isAudio }).subscribe({
        next: (res) => this.handleCallResponse(res, isAudio),
        error: (err) => console.error(err),
      });
    } catch (error) {
      console.error('Error checking device availability:', error);
    }
  }

  private async checkDeviceAvailability(isAudio: number): Promise<boolean> {
    if (isAudio === 0) {
      return await this.notificationSrvc.checkCameraAvailability();
    } else {
      return await this.notificationSrvc.checkMicrophoneAvailability();
    }
  }

  private handleCallResponse(res: any, isAudio: number): void {
    console.log(res);
    if (res.status === 200) {
      this.notificationSrvc.callData = {
        payload: {
          token: res.data.token,
          channelName: res.data.channelName,
        },
      };
      console.log('service call data*****', this.notificationSrvc.callData);
      this.notificationSrvc.playDialTone();
      this.router.navigate(['/call', isAudio]);
    }
  }

  checkAssignedBy(assignedByRoles: any) {
    return assignedByRoles.includes('3');
  }
}
