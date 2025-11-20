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
import { PropertyService } from '../../services/property.service';
import { catchError, forkJoin, of } from 'rxjs';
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
  regularUpdateForm!: FormGroup;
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
  enquiryForm!: FormGroup;
  enquirySubmitted: boolean = false;
  MOBILE_REGEX = new RegExp(
    /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im
  );
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  zoom: number = 15;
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
    private notificationSrvc: NotificationService
  ) {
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
    this.initializeForms();
    this.setupRouterEvents();
    this.loadInitialData();
    this.setupGalleryOptions();
    this.setupRegularUpdateGalleryOptions();
    this.setupNoGalleryImages();
  }

  private initializeForms(): void {
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
    this.regularUpdateForm = this.fb.group({
      property_id: [],
      description: ['', [Validators.required, Validators.maxLength(4000), noWhiteSpace]],
      regular_update_media: this.fb.array([])
    });

    this.enquiryForm = this.fb.group({
      property_id: [],
      message: ['', [Validators.required, Validators.maxLength(200), noWhiteSpace]],
      name: ['', [Validators.required, Validators.maxLength(40), noWhiteSpace]],
      email: ['', [Validators.required, Validators.pattern(this.EMAIL_REGEX)]],
      mobile: ['', [Validators.required, Validators.pattern(this.MOBILE_REGEX)]],
      scheduling_inspection: [0],
      price_info: [0],
      rate_fee: [0],
      similiar_property: [0]
    });

    this.setEnquiryFormValues();
  }

  private setupRouterEvents(): void {
    this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationEnd && event.url.includes('/builder/agent/view-property')) {
        this.isFromAgentDetails = true;
      }
    });
  }

  private loadInitialData(): void {
    this.route.queryParams.subscribe((params) => {
      if (params && params['id'] && params['project_id'] && params['deviceType']) {
        this.property_id = params['id'];
        this.project_id = params['project_id'];
        this.deviceType = params['deviceType'];
        this.setFormPropertyIds();
        this.setEnquiryFormDefaults();
        this.disableEnquiryFormControls();
      }
    });

    this.fetchInitialData();
  }

  private fetchInitialData(): void {
    forkJoin([
      this.propertyService.getPropertyDetails(this.property_id, this.project_id, this.commonSrvc.getFromLocal('property_category'), this.commonSrvc.lat, this.commonSrvc.long, this.commonSrvc.device_type),
      this.commonSrvc.getPropertyTimeline(this.property_id),
      this.propertyService.getAgents(this.property_id),
      this.propertyService.getLawyers(this.property_id),
      this.propertyService.getBrokers(this.property_id),
      this.propertyService.getRegularUpdates(this.property_id, this.page),
      this.commonSrvc.getNotificationCount()
    ]).pipe(
      catchError((error) => this.commonSrvc.handleError(error))
    ).subscribe(([propertyDetailsRes, timelineRes, agentsRes, lawyersRes, brokersRes, regularUpdatesRes, notificationCountRes]) => {
      this.handlePropertyDetailsResponse(propertyDetailsRes);
      this.handleTimelineResponse(timelineRes);
      this.handleAgentsResponse(agentsRes);
      this.handleLawyersResponse(lawyersRes);
      this.handleBrokersResponse(brokersRes);
      this.handleRegularUpdatesResponse(regularUpdatesRes);
      this.handleNotificationCountResponse(notificationCountRes);
    });
  }

  private handlePropertyDetailsResponse(propertyDetailsRes: any): void {
    if (propertyDetailsRes && propertyDetailsRes.data) {
      this.propertyDetails = propertyDetailsRes.data;
      this.lat = parseInt(this.propertyDetails.lat);
      this.lng = parseInt(this.propertyDetails.long);
      this.loadGalleryImages();
    }
  }

  private loadGalleryImages(): void {
    if (this.propertyDetails && this.propertyDetails.property_media.length) {
      this.propertyDetails.property_media.forEach((item: any) => {
        this.galleryImages.push({
          small: this.MEDIA_URL + this.PROPERTY_GALLERY_PATH + item.filename,
          medium: this.MEDIA_URL + this.PROPERTY_GALLERY_PATH + item.filename,
          big: this.MEDIA_URL + this.PROPERTY_GALLERY_PATH + item.filename,
        });
      });
    }
  }

  private handleTimelineResponse(timelineRes: any): void {
    if (timelineRes && timelineRes.data) {
      this.timeline = timelineRes.data;
    }
  }

  private handleAgentsResponse(agentsRes: any): void {
    if (agentsRes && agentsRes.data) {
      this.agents = agentsRes.data;
    }
  }

  private handleLawyersResponse(lawyersRes: any): void {
    if (lawyersRes && lawyersRes.data) {
      this.lawyers = lawyersRes.data;
    }
  }

  private handleBrokersResponse(brokersRes: any): void {
    if (brokersRes && brokersRes.data) {
      this.brokers = brokersRes.data;
    }
  }

  private handleRegularUpdatesResponse(regularUpdatesRes: any): void {
    if (regularUpdatesRes && regularUpdatesRes.data) {
      this.regularUpdates = regularUpdatesRes.data.results || [];
      this.regularUpdateCount = regularUpdatesRes.data.totalPages || 0;
    }
  }

  private handleNotificationCountResponse(notificationCountRes: any): void {
    if (notificationCountRes && notificationCountRes.status === 200) {
      this.notificationSrvc.setNotificationCount(notificationCountRes.data);
    }
  }

  private setupGalleryOptions(): void {
    this.galleryOptions = [
      { width: '100px', height: '100px', imagePercent: 85, thumbnailsPercent: 12, thumbnailsMargin: 10, thumbnailMargin: 10, thumbnailsColumns: 9, imageAnimation: NgxGalleryAnimation.Slide },
      { breakpoint: 800, width: '100%', height: '600px', imagePercent: 85, thumbnailsPercent: 15, thumbnailsMargin: 15, thumbnailMargin: 15, thumbnailsColumns: 5 },
      { breakpoint: 991, width: '100%', height: '600px', imagePercent: 85, thumbnailsPercent: 12, thumbnailsMargin: 10, thumbnailMargin: 10, thumbnailsColumns: 6 },
      { breakpoint: 1199, width: '100%', height: '600px', imagePercent: 85, thumbnailsPercent: 15, thumbnailsMargin: 10, thumbnailMargin: 10, thumbnailsColumns: 8 },
      { breakpoint: 400, preview: false }
    ];
  }

  private setupRegularUpdateGalleryOptions(): void {
    this.galleryOptionsRegularUpdate = [
      { width: '100px', height: '100px', imagePercent: 85, imageAnimation: NgxGalleryAnimation.Slide },
      { breakpoint: 800, width: '100%', height: '600px', imagePercent: 85 },
      { breakpoint: 991, width: '100%', height: '600px', imagePercent: 85 },
      { breakpoint: 1199, width: '100%', height: '600px', imagePercent: 85 },
      { breakpoint: 400, preview: false, thumbnails: false, imageArrows: false }
    ];
  }

  private setupNoGalleryImages(): void {
    this.noGalleryImages.push({
      small: '../assets/images/no-image.svg',
      medium: '../assets/images/no-image.svg',
      big: '../assets/images/no-image.svg',
    });
  }

  private setFormPropertyIds(): void {
    this.regularUpdateForm.get('property_id')?.setValue(this.property_id);
    this.enquiryForm.get('property_id')?.setValue(this.property_id);
  }

  setEnquiryFormValues(): void {
    // Assuming this.loginUserDetails contains user details
    this.enquiryForm.patchValue({
      name: this.loginUserDetails.first_name + ' ' + this.loginUserDetails.last_name,
      email: this.loginUserDetails.email,
      mobile: this.loginUserDetails.mobile_no,
    });
  }

  private setEnquiryFormDefaults(): void {
    this.enquiryForm.get('name')?.setValue(`${this.loginUserDetails.first_name} ${this.loginUserDetails.last_name}`);
    this.enquiryForm.get('email')?.setValue(this.loginUserDetails.email);
    this.enquiryForm.get('mobile')?.setValue(this.loginUserDetails.mobile_no);
  }

  private disableEnquiryFormControls(): void {
    ['name', 'email', 'mobile'].forEach(control => {
      this.ef[control].disable();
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
        this.fetchInitialData();
      }
    });
  }

  assignPropertyToLawyer(property_id: any) {
    this.commonSrvc.assignPropertyToLawyer(property_id, (status) => {
      if (status) {
        forkJoin([
          this.propertyService.getPropertyDetails(this.property_id, this.project_id, this.commonSrvc.getFromLocal('property_category'), this.commonSrvc.lat, this.commonSrvc.long, this.commonSrvc.device_type),
          this.propertyService.getLawyers(this.property_id),
        ])
          .pipe(
            catchError((error) => this.commonSrvc.handleError(error))
          )
          .subscribe(([propertyDetailsRes, lawyersRes]) => {
            if (propertyDetailsRes && propertyDetailsRes.data) {
              this.lawyers = lawyersRes.data || [];
              this.propertyDetails = propertyDetailsRes.data;
              this.lat = parseInt(this.propertyDetails.lat);
              this.lng = parseInt(this.propertyDetails.long);
              this.loadGalleryImages();
            }
          });
      }
    });
  }

  assignPropertyToBroker(property_id: any) {
    this.commonSrvc.assignPropertyToBroker(property_id, (status) => {
      if (status) {
        forkJoin([
          this.propertyService.getPropertyDetails(this.property_id, this.project_id, this.commonSrvc.getFromLocal('property_category'), this.commonSrvc.lat, this.commonSrvc.long, this.commonSrvc.device_type),
          this.propertyService.getBrokers(this.property_id)
        ])
        .pipe(
          catchError((error) => this.commonSrvc.handleError(error))
        )
        .subscribe(([propertyDetailsRes, brokersRes]) => {
          if (propertyDetailsRes && propertyDetailsRes.data) {
            this.brokers = brokersRes.data || [];
            this.propertyDetails = propertyDetailsRes.data;
            this.lat = parseInt(this.propertyDetails.lat);
            this.lng = parseInt(this.propertyDetails.long);
            this.loadGalleryImages();
          }
        });
      }
    });
  }

  addRegularUpdates() {
    this.submitted = true;
    if (this.regularUpdateForm.valid) {
      if (this.media.length > 0) {
        this.propertyService.addPropertyRegularUpdate(this.regularUpdateForm.value).subscribe({
          next: async (res: any) => {
            if (res.status == 200) {
              this.util.showSuccess(res.message);
              await this.uploadRegularUpdateImages(res.data);
              this.resetRegularUpdateForm();
              this.submitted = false;
              this.selectedNewRegularPropertyPhotosSrc = [];
              this.selectedRegularPropertyImages = [];
              this.page = 1;
              this.regularUpdates = [];
              this.getRegularUpdate();
            }
          },
          error: (err: any) => {
            console.log(err);
          },
        });
      } else {
        this.util.showError('Please select at least one image');
      }
    }
  }

  resetRegularUpdateForm(): void {
    // Get the current value of property_id
    const currentPropertyId = this.regularUpdateForm.get('property_id')?.value;
  
    // Reset the form excluding property_id
    this.regularUpdateForm.reset({
      property_id: currentPropertyId // Set property_id back to its current value
    });
  }

  private async uploadRegularUpdateImages(updateData: any): Promise<void> {
    for (let i = 0; i < updateData.length; i++) {
      await this.uploadPropertyImages(updateData[i].signedRequest, updateData[i].url, this.selectedRegularPropertyImages[i]);
    }
  }

  uploadPropertyImages(signedRequest: string, fileUrl: string, file: File): void {
    if (file) {
      this.fileUploadService.doUpload(signedRequest, fileUrl, file, (url) => {
        // Handle success callback if needed
      });
    }
  }

  getRegularUpdate() {
    this.propertyService.getRegularUpdates(this.property_id, this.page).subscribe({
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
    const modalRef = this.modalService.open(RegularUpdatesSlidesComponent, ngbModalOptions);
    modalRef.componentInstance.image = this.MEDIA_URL + this.PROPERTY_REGULAR_UPDATE_PATH + image;
    modalRef.result
      .then((result: any) => {
        // Handle result if needed
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }

  handleFileNotFound(event: MouseEvent, type: string, fileName: string = '') {
    let fileUrl: string;
  
    switch (type) {
      case 'form6':
        fileUrl = this.MEDIA_BUCKET_DOCUSIGN + this.DOCUSIGN_FORM6_CONTRACT_SALES + fileName;
        break;
      case 'eoi':
        fileUrl = this.MEDIA_BUCKET_DOCUSIGN + this.BUYER_EOI + fileName;
        break;
      case 'contract':
        if (this.propertyDetails.property_category === 1) {
          fileUrl = this.MEDIA_URL_DOCUMENT + this.BUYER_SELLER_CONTRACT_RESIDENTIAL + fileName;
        } else {
          fileUrl = this.MEDIA_URL_DOCUMENT + this.BUYER_SELLER_CONTRACT_COMMERCIAL + fileName;
        }
        break;
      case 'appraisal':
        fileUrl = this.MEDIA_URL_DOCUMENT + this.PROPERTY_DOCUMENT_PATH + this.APPRAISAL_PATH + fileName;
        break;
      case 'valution':
        fileUrl = this.MEDIA_URL_DOCUMENT + this.PROPERTY_DOCUMENT_PATH + this.VALUTION_PATH + fileName;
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

  navigateToEois() {
    this.router.navigate(['/builder/view-eois/'], {
      queryParams: {
        project_id: this.project_id,
        property_id: this.propertyDetails.id,
      },
    });
  }

  navigateToLawyerDetail(lawyerId: any) {
    this.router.navigate(['/builder/lawyer-detail/'],{queryParams:{lawyerId:this.commonSrvc.encryptQueryParams(lawyerId)}});
  }

  navigateToBrokerDetail(brokerId: any) {
    this.router.navigate(['/builder/broker-detail/'],{queryParams:{brokerId:this.commonSrvc.encryptQueryParams(brokerId)}});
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

  navigateToListTitleSearch() {
    this.router.navigate(['/list-title-search'], {
      queryParams: { property_id: this.propertyDetails.id },
    });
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
    return assignedByRoles.includes('1');
  }

  terminateContract() {
    this.commonSrvc.terminateContract(this.propertyDetails.id).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.router.navigate(['/list-title-search']);
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }
}
