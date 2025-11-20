import { Component, OnInit } from '@angular/core';
import { NgxGalleryImage, NgxGalleryOptions } from '@kolkov/ngx-gallery';
import { environment } from 'src/environments/environment';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NgxGalleryAnimation } from '@kolkov/ngx-gallery';
import { ActivatedRoute, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
@Component({
  selector: 'app-view-property',
  templateUrl: './view-property.component.html',
  styleUrls: ['./view-property.component.scss'],
})
export class ViewPropertyComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public PROJECT_LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  public MEDIA_URL_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public PROPERTY_DOCUMENT_PATH = environment.PROPERTY_DOCUMENT_PATH;
  public VALUTION_PATH = environment.VALUATION;
  public APPRAISAL_PATH = environment.APPRAISAL;
  galleryOptions!: NgxGalleryOptions[];
  galleryOptionsRegularUpdate!: NgxGalleryOptions[];
  galleryImages: NgxGalleryImage[] = [];
  noGalleryImages: NgxGalleryImage[] = [];
  isVideoOpen: boolean = false;
  property_id: any;
  project_id: any;
  propertyDetails: any;
  isMore: boolean = false;
  zoom: number = 15;
  constructor(
    private util: UtilService,
    private route: ActivatedRoute,
    private router: Router,
    public commonSrvc: CommonService,
    private cookieService: CookieService
  ) {}
  moveToEnquiryForm() {
    // this.util.showWarning('You need to login or signup for send enquiry.');
    this.router.navigate(['/auth'])
  }
  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      if (params && params['id'] && params['project_id']) {
        this.property_id = params['id'];
        this.project_id = params['project_id'];
      }
    });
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
    this.noGalleryImages.push({
      small: '../assets/images/no-image.svg',
      medium: '../assets/images/no-image.svg',
      big: '../assets/images/no-image.svg',
    });
    this.getPropertyDetails();
  }

  getPropertyDetails() {
    this.commonSrvc
      .getGuestPropertyDetails(
        this.property_id,
        this.project_id,
        this.commonSrvc.getFromLocal('property_category'),
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type,
      )
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.propertyDetails = res.data;

            if (
              this.propertyDetails &&
              this.propertyDetails.property_media.length
            ) {
              this.propertyDetails.property_media.map((item: any) => {
                this.galleryImages.push({
                  small:
                    this.MEDIA_URL + this.PROPERTY_GALLERY_PATH + item.filename,
                  medium:
                    this.MEDIA_URL + this.PROPERTY_GALLERY_PATH + item.filename,
                  big:
                    this.MEDIA_URL + this.PROPERTY_GALLERY_PATH + item.filename,
                });
              });
            }
            this.cookieService.delete('guest_navigation_data');
            this.cookieService.set('guest_navigation_data', JSON.stringify({
              project_id: this.propertyDetails.project_id,
              property_id: this.propertyDetails.id,
              property_category: this.commonSrvc.getFromLocal('property_category')
            }));
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  handleFileNotFound(event: MouseEvent, type: string, fileName: string = '') {
    let fileUrl: any;
    if (type == 'appraisal') {
      fileUrl = this.MEDIA_URL_DOCUMENT + this.PROPERTY_DOCUMENT_PATH + this.APPRAISAL_PATH + fileName;
    }

    if (type == 'valution') {
      fileUrl = this.MEDIA_URL_DOCUMENT + this.PROPERTY_DOCUMENT_PATH + this.VALUTION_PATH + fileName;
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

}
