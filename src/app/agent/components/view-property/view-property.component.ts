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
import { BuyerService } from '../../services/buyer.service';
import { ConfirmationForm6Component } from 'src/app/shared/components/confirmation-form6/confirmation-form6.component';
import { AgentService } from '../../services/agent.service';
import { catchError, forkJoin, of } from 'rxjs';
import { FinanceService } from '../../services/finance.service';
import { UploadAppraisalValuationComponent } from 'src/app/shared/components/upload-appraisal-valuation/upload-appraisal-valuation.component';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-view-property',
  templateUrl: './view-property.component.html',
  styleUrls: ['./view-property.component.scss'],
})
export class ViewPropertyComponent implements OnInit {
  regularPropertyImageConfig: FileUploadConfigInterface = {
    fileTypes: environment.imageFileAllowedFormats,
    size: environment.imageFileUploadSize,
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
  regularUpdateForm: FormGroup;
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
  public DOCUSIGN_FORM6_CONTRACT_AGENT =
    environment.DOCUSIGN_FORM6_CONTRACT_AGENT;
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
  showBuyers: boolean = false;
  buyers: any = [];
  selectedBuyer: any;
  contract_agent_status: any;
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
    private buyerSrvc: BuyerService,
    private agentSrvc: AgentService,
    private financeService: FinanceService,
    private notificationSrvc: NotificationService
  ) {
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
    this.regularUpdateForm = this.fb.group({
      property_id: [],
      description: [
        '',
        [Validators.required, Validators.maxLength(4000), noWhiteSpace],
      ],
      regular_update_media: this.fb.array([]),
    });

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
  get f(): { [key: string]: AbstractControl } {
    return this.regularUpdateForm.controls;
  }
  get media() {
    return this.regularUpdateForm.get('regular_update_media') as FormArray;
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

  setSelectedRegularPropertyPhoto(event: File): void {
    if (this.media.length <= 9) {
      this.selectedNewRegularPropertyPhotosSrc.push(URL.createObjectURL(event));
      this.selectedRegularPropertyImages.push(event);
      this.media.push(
        this.fb.group({
          filename: [event.name],
        })
      );
    } else {
      this.util.showWarning('You can upload maximum 10 images at a time.');
    }
  }

  closeSelectedNewPropertyImage(index: number) {
    this.selectedNewRegularPropertyPhotosSrc.splice(index, 1);
    this.selectedRegularPropertyImages.splice(index, 1);
    this.media.removeAt(index);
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
      if (params['id'] && params['project_id'] && params['deviceType']) {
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
    this.regularUpdateForm.get('property_id')?.setValue(this.property_id);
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
    if (
      data &&
      this.findCategory() &&
      !data.property_final_extend_settlement_date
    ) {
      const settlementDate = new Date(this.findCategory().contract_date);
      const startDate = new Date(settlementDate);
      startDate.setDate(settlementDate.getDate() - 7);
      const endDate = new Date(settlementDate);
      endDate.setDate(settlementDate.getDate() - 5);
      const currentDate = new Date();
      this.show_extension_button =
        currentDate >= startDate && currentDate <= endDate;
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

  getBuyers() {
    this.showBuyers = true;
    this.buyerSrvc.getBuyers(this.propertyDetails.id).subscribe((res: any) => {
      if (res.status == 200 && res.data) {
        this.buyers = res.data.rows;
      }
    });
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
  confirmDelete(id: any) {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      ConfirmationDialogComponent,
      ngbModalOptions
    );
    modalRef.result
      .then((result: any) => {
        if (result) {
          this.deleteProperty(id);
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }

  deleteProperty(id: number) {
    this.propertyService.deleteProperty(id).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.router.navigate(['/builder/view-project', id], {
            replaceUrl: true,
          });
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  navigateToAgentDetail(agentId: any) {
    if (
      this.loginUserDetails.role_id == 1 ||
      this.loginUserDetails.role_id == 11
    ) {
      this.router.navigate(['/builder/agent-detail/'], {
        queryParams: {
          agentId: agentId,
          deviceType: 'web',
          e: this.loginUserDetails.encryptEmail,
          p: this.loginUserDetails.pin,
        },
      });
    }
  }
  assignPropertyToAgent(property_id: any) {
    this.commonSrvc.assignPropertyToAgent(property_id, (status) => {
      if (status) {
        this.getPropertyDetails();
      }
    });
  }

  addRegularUpdates() {
    this.submitted = true;
    if (this.regularUpdateForm.valid) {
      if (this.media.length > 0) {
        this.propertyService
          .addPropertyRegularUpdate(this.regularUpdateForm.value)
          .subscribe({
            next: async (res: any) => {
              if (res.status == 200) {
                this.util.showSuccess(res.message);
                if (res && res.data && res.data.length > 0) {
                  let i = 0;
                  for (i = 0; i < res.data.length; i++) {
                    await this.uploadPropertyImages(
                      res.data[i].signedRequest,
                      res.data[i].url,
                      this.selectedRegularPropertyImages[i]
                    );
                  }
                  if (i == res.data.length) {
                    this.media.clear();
                    this.regularUpdateForm.reset({
                      property_id:
                        this.regularUpdateForm.get('property_id')?.value,
                    });
                    this.submitted = false;
                    this.selectedNewRegularPropertyPhotosSrc = [];
                    this.selectedRegularPropertyImages = [];
                    this.page = 1;
                    this.regularUpdates = [];
                    this.getRegularUpdate();
                  }
                }
              }
            },
            error: (err: any) => {
              console.log(err);
            },
          });
      } else {
        this.util.showError('Please select atleast one image');
      }
    }
  }

  uploadPropertyImages(
    signedRequest: string,
    fileUrl: string,
    file: File
  ): void {
    if (file) {
      this.fileUploadService.doUpload(
        signedRequest,
        fileUrl,
        file,
        (url) => {}
      );
    }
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

  handleFileNotFound(event: MouseEvent, type: string, fileName: string = '') {
    let fileUrl: any;
    if (type == 'form6') {
      fileUrl =
        this.MEDIA_BUCKET_DOCUSIGN +
        this.DOCUSIGN_FORM6_CONTRACT_AGENT +
        fileName;
    }

    if (type == 'eoi') {
      fileUrl = this.MEDIA_BUCKET_DOCUSIGN + this.BUYER_EOI + fileName;
    }

    if (type == 'contract') {
      if (this.propertyDetails.property_category == 1) {
        fileUrl =
          this.MEDIA_URL_DOCUMENT +
          this.BUYER_SELLER_CONTRACT_RESIDENTIAL +
          fileName;
      } else {
        fileUrl =
          this.MEDIA_URL_DOCUMENT +
          this.BUYER_SELLER_CONTRACT_COMMERCIAL +
          fileName;
      }
    }

    if (type == 'receipt') {
      fileUrl = this.MEDIA_URL_DOCUMENT + this.DEPOSIT_RECEIPT + fileName;
    }

    if (type == 'appraisal') {
      fileUrl =
        this.MEDIA_URL_DOCUMENT +
        this.PROPERTY_DOCUMENT_PATH +
        this.APPRAISAL_PATH +
        fileName;
    }

    if (type == 'valution') {
      fileUrl =
        this.MEDIA_URL_DOCUMENT +
        this.PROPERTY_DOCUMENT_PATH +
        this.VALUTION_PATH +
        fileName;
    }

    const request = new XMLHttpRequest();
    request.open('HEAD', fileUrl, false);
    request.send();

    if (request.status === 404 || request.status === 403) {
      // window.location.href = 'file_not_found.html';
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
    const index = this.buyers.findIndex(
      (buyer: any) => buyer.id === this.selectedBuyer
    );
    let data = {
      buyer_id: this.selectedBuyer,
      agent_id: this.loginUserDetails.id,
      seller_id: this.propertyDetails.project.seller_id,
      property_id: this.propertyDetails.id,
      first_name: this.buyers[index].first_name,
      last_name: this.buyers[index].last_name,
      email: this.buyers[index].email,
      mobile: this.buyers[index].mobile_no,
      address: this.buyers[index].address,
      suburb: this.buyers[index].city,
      state: this.buyers[index].state,
      post_code: this.buyers[index].post_code,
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
          this.showBuyers = false;
          this.selectedBuyer = null;
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  createDeal(agent_id: any) {
    let data = {
      property_id: this.propertyDetails.id,
      agent_id: agent_id,
      seller_id: this.propertyDetails.project.seller_id,
    };
    this.buyerSrvc.createDeal(data).subscribe({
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
    }
  }

  sendForm6(property: any) {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      ConfirmationForm6Component,
      ngbModalOptions
    );
    modalRef.result
      .then((result) => {
        if (result) {
          this.sendForm6ToAdmin(property);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }

  sendForm6ToAdmin(property: any) {
    let data = {
      agent_name:
        this.loginUserDetails.first_name +
        ' ' +
        this.loginUserDetails.last_name,
      agent_email: this.loginUserDetails.email,
      project_id: property.project.id,
      property_id: property.id,
      company_name: this.loginUserDetails.company_name,
      property_description: '',
      property_address: property.address,
      property_suburb: property.city,
      property_state: property.state,
      property_postcode: property.post_code,
      property_name: property.name,
      property_price:
        property.price_type == 1
          ? property.fixed_price
          : property.min_price + ' - ' + property.max_price,
      licence_no: this.loginUserDetails.licence_no,
    };
    this.commonSrvc.sendForm6ToAdmin(data).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.inviteAgent(property);
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  inviteAgent(property: any) {
    this.agentSrvc
      .inviteAgent(
        this.loginUserDetails.email,
        this.loginUserDetails.first_name +
          ' ' +
          this.loginUserDetails.last_name,
        '',
        property.project.seller_id
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.assignAgentToProperty(property);
          } else if (res.status == 230) {
            this.util.showWarning(res.message);
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  assignAgentToProperty(property: any) {
    this.agentSrvc
      .assignPropertyToAgent(
        this.loginUserDetails.id,
        [property.id],
        property.project.seller_id
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.getPropertyDetails();
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  navigateToEois() {
    this.router.navigate(['/agent/view-eois/'], {
      queryParams: {
        project_id: this.project_id,
        property_id: this.propertyDetails.id,
      },
    });
  }

  navigateToLawyerDetail(lawyerId: any) {
    //this.router.navigate(['/agent/lawyer-detail/'],{queryParams:{lawyerId:lawyerId, deviceType:'web', e:this.loginUserDetails.encryptEmail, p:this.loginUserDetails.pin}});
  }

  navigateToBrokerDetail(brokerId: any) {
    //this.router.navigate(['/agent/broker-detail/'],{queryParams:{brokerId:brokerId, deviceType:'web', e:this.loginUserDetails.encryptEmail, p:this.loginUserDetails.pin}});
  }

  executeSellerBuyerContract(): void {
    const { property_category, id } = this.propertyDetails;
    const timelineId = this.timeline[1].id;

    const executeContract = property_category === 1
        ? this.propertyService.executeSellerBuyerContractResidential(id, timelineId, 1)
        : this.propertyService.executeSellerBuyerContractCommercial(id, timelineId, 1);

    executeContract.subscribe({
        next: (res: any) => this.handleContractResponse(res),
        error: (err: any) => console.error(err),
    });
}

private handleContractResponse(res: any): void {
    if (res.status === 200) {
        this.contract_agent_status = res.data.status;
        this.getPropertyDetails();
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

  madeDeposit(): void {
    const data = {
        property_id: this.propertyDetails.id,
        deposite: this.depositeAmount,
        agent_id: this.findCategory().agent_id,
        seller_id: this.findCategory().seller_id,
        buyer_id: this.findCategory().buyer_id,
        lawyer_id: this.findCategory().lawyer_id,
        deposite_receipt: this.selectedReceiptValue,
    };

    this.commonSrvc.madeDeposit(data).subscribe({
        next: (res: any) => this.handleDepositResponse(res),
        error: (err: any) => console.error(err),
    });
}

private handleDepositResponse(res: any): void {
    if (res.status === 200) {
        if (res.data?.signedRequest) {
            this.commonSrvc.uploadDepositReceipt(res.data.signedRequest, res.data.url, this.selectedReceiptFile);
        }
        this.getPropertyDetails();
    }
}
  isBoxOpen() {
    this.isExtentionBoxVisible = !this.isExtentionBoxVisible;
  }

  requestExtension(): void {
    this.extensionSubmitted = true;

    if (!this.extensionForm.valid) {
        return;
    }

    const category = this.findCategory();
    const formControls = this.extensionForm.controls;

    formControls['property_id'].setValue(this.propertyDetails.id);
    formControls['agent_id'].setValue(category.agent_id);
    formControls['seller_id'].setValue(category.seller_id);
    formControls['buyer_id'].setValue(category.buyer_id);
    formControls['lawyer_id'].setValue(category.lawyer_id);
    formControls['settlement_date'].setValue(category.contract_date);

    this.commonSrvc.requestExtension(this.extensionForm.value).subscribe({
        next: (res: any) => this.handleExtensionResponse(res),
        error: (err: any) => console.error(err),
    });
}

private handleExtensionResponse(res: any): void {
    if (res.status === 200) {
        this.extensionForm.reset();
        this.extensionSubmitted = false;
        this.isExtentionBoxVisible = false;

        if (res.data && res.data.signedRequest) {
            this.commonSrvc.uploadDepositReceipt(res.data.signedRequest, res.data.url, this.selectedExtensionDocFile);
            this.getPropertyDetails();
        }
    }
}

  finance_available() {
    let data = {
      property_id: this.property_id,
      applied_by: this.loginUserDetails.user_id,
      applied_for: this.propertyDetails.eoi_buyer.buyer_id, //this.f['customer_id'].getRawValue(),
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

  record_a_sale() {
    this.router.navigate([
      '/agent/record-a-sale/',
      this.property_id,
      this.project_id,
    ]);
  }

  uploadAppraisal(property_id: any) {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      UploadAppraisalValuationComponent,
      ngbModalOptions
    );
    modalRef.componentInstance.property_id = property_id;
    modalRef.componentInstance.is_appraisal = true;
    modalRef.result
      .then((result: any) => {
        if (result) {
          this.getPropertyDetails();
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }

  navigateToPoints(buyer_id: any) {
    this.router.navigate(['/points'], { queryParams: { buyer_id } });
  }
  navigateToListTitleSearch() {
    this.router.navigate(['/list-title-search'], {
      queryParams: { property_id: this.propertyDetails.id },
    });
  }

  viewFinanceStatus(project_id: any, property_id: any, id: any) {
    this.commonSrvc.setInLocal(
      'property_category',
      this.propertyDetails.property_category
    );
    this.router.navigate([
      '/agent/applied-finance-status',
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

  navigateToMeeting(id: any, name: any, project_id: any) {
    this.commonSrvc.setInLocal(
      'property_category',
      this.propertyDetails.property_category
    );
    this.router.navigate([
      '/agent/meeting',
      id,
      project_id,
      encodeURIComponent(name),
    ]);
  }
}
