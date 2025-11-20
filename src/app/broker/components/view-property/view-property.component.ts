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
import { catchError, forkJoin, of } from 'rxjs';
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
  enquirySubmitted: boolean = false;
  MOBILE_REGEX = new RegExp(
    /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im
  );
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  zoom: number = 15;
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
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');

    this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationEnd) {
        if (event.url.includes('/builder/agent/view-property')) {
          this.isFromAgentDetails = true;
        }
      }
    });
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
      }
    });
  }

  private setQueryParams(params: any): void {
    this.property_id = params['id'];
    this.project_id = params['project_id'];
    this.deviceType = params['deviceType'];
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
            this.lat = parseInt(this.propertyDetails.lat);
            this.lng = parseInt(this.propertyDetails.long);
            if (
              this.propertyDetails &&
              this.propertyDetails.property_media.length
            ) {
              this.updateGalleryImages (this.propertyDetails.property_media);
            }
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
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

  openGallery(image: string): void {
    const ngbModalOptions: NgbModalOptions = {
      size: 'lg',
      backdrop: 'static',
      keyboard: false,
    };
  
    const modalRef = this.modalService.open(RegularUpdatesSlidesComponent, ngbModalOptions);
    modalRef.componentInstance.image = `${this.MEDIA_URL}${this.PROPERTY_REGULAR_UPDATE_PATH}${image}`;
  
    modalRef.result
      .then((result: any) => {
        if (result) {
          // Handle result if needed
        }
      })
      .catch((error: any) => {
        console.log('Modal dismissed:', error);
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
        fileUrl = this.propertyDetails.property_category == 1
          ? `${this.MEDIA_URL_DOCUMENT}${this.BUYER_SELLER_CONTRACT_RESIDENTIAL}${fileName}`
          : `${this.MEDIA_URL_DOCUMENT}${this.BUYER_SELLER_CONTRACT_COMMERCIAL}${fileName}`;
        break;
      case 'appraisal':
        fileUrl = `${this.MEDIA_URL_DOCUMENT}${this.PROPERTY_DOCUMENT_PATH}${this.APPRAISAL_PATH}${fileName}`;
        break;
      case 'valution':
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
  
  navigateToEois() {
    this.router.navigate(['/broker/view-eois/'], {
      queryParams: {
        project_id: this.project_id,
        property_id: this.propertyDetails.id,
      },
    });
  }

  navigateToLawyerDetail(lawyerId: any) {
    //this.router.navigate(['/broker/lawyer-detail/'],{queryParams:{lawyerId:lawyerId, deviceType:'web', e:this.loginUserDetails.encryptEmail, p:this.loginUserDetails.pin}});
  }

  navigateToBrokerDetail(brokerId: any) {
    //this.router.navigate(['/broker/broker-detail/'],{queryParams:{brokerId:brokerId, deviceType:'web', e:this.loginUserDetails.encryptEmail, p:this.loginUserDetails.pin}});
  }

  findCategory() {
    if (this.propertyDetails.property_category == 1) {
      return this.propertyDetails.residential_contract;
    } else {
      return this.propertyDetails.commercial_contract;
    }
  }

  uploadAppraisalValuation(property_id: any, is_appraisal: boolean) {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      UploadAppraisalValuationComponent,
      ngbModalOptions
    );
    modalRef.componentInstance.property_id = property_id;
    modalRef.componentInstance.is_appraisal = is_appraisal;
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

  viewFinanceStatus(project_id: any, property_id: any, id: any) {
    this.commonSrvc.setInLocal(
      'property_category',
      this.propertyDetails.property_category
    );
    this.router.navigate([
      '/broker/finance-status',
      project_id,
      property_id,
      id,
    ]);
  }

  viewProject() {
    this.commonSrvc.setInLocal(
      'property_category',
      this.propertyDetails.property_category
    );
    this.router.navigate(['/broker/view-project/', this.project_id]);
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
}
