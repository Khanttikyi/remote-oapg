import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { AuthService } from 'src/app/core/services/auth.service';
import { CommonService, UtilService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { FilterComponent } from 'src/app/shared/components/filter/filter.component';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { catchError, forkJoin, of } from 'rxjs';

@Component({
  selector: 'app-search-result',
  templateUrl: './search-result.component.html',
  styleUrls: ['./search-result.component.scss'],
})
export class SearchResultComponent implements OnInit, OnDestroy {
  user: any;
  searchedPropertyInnerSlider: OwlOptions = {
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
  search: string = '';
  page: number = 1;
  totalItems: number = 0;
  record_per_page: number = 9;
  properties: any = [];
  loginUserDetails: any;
  property_category: any;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  public MEDIA_URL_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public PROPERTY_DOCUMENT_PATH = environment.PROPERTY_DOCUMENT_PATH;
  public VALUTION_PATH = environment.VALUATION;
  public APPRAISAL_PATH = environment.APPRAISAL;
  isInProgress: boolean = false;
  property_type_name: any;
  min_price: any;
  max_price: any;
  min_bedrooms: any;
  max_bedrooms: any;
  bathroom: any;
  car_space: any;
  other_features: any;
  new_or_established: any;
  tenure_type: any;
  nabers_energy_rating: any;
  constructor(
    public commonSrvc: CommonService,
    private router: Router,
    private route: ActivatedRoute,
    private authSrvc: AuthService,
    private modalService: NgbModal,
    private util: UtilService,
    private notificatinSrvc: NotificationService
  ) {}

  resetFilters(){
    this.search = '';
    this.property_type_name = undefined;
    this.min_price = undefined;
    this.max_price = undefined;
    this.min_bedrooms = undefined;
    this.max_bedrooms = undefined;
    this.bathroom = undefined;
    this.car_space = undefined;
    this.other_features = undefined;
    this.new_or_established = undefined;
    this.tenure_type = undefined;
    this.nabers_energy_rating = undefined;
  }

  onCategoryChange(ev: any) {
    this.resetFilters();
    this.searchProperties();
  }

  ngOnInit(): void {
    this.commonSrvc.getUser().subscribe((data: any) => {
      this.user = data;
    });
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
    this.route.queryParams.subscribe((params) => {
      this.property_category = params['property_category'];
      forkJoin([
        this.commonSrvc
        .searchPropertiesForBuyer(
          this.page,
          this.record_per_page,
          encodeURIComponent(this.search),
          this.property_category,
          this.property_type_name,
          this.min_price,
          this.max_price,
          this.min_bedrooms,
          this.max_bedrooms,
          this.bathroom,
          this.car_space,
          this.other_features,
          this.new_or_established,
          this.tenure_type,
          this.nabers_energy_rating
        ),
        this.commonSrvc.getNotificationCount(),
      ])
        .pipe(
          catchError((error) => {
            // Handle error, e.g., hide loader
            console.error('Error in one of the requests:', error);
            // You can return an observable here, like throwError() to propagate the error
            this.util.hideSpinner();
            return of([]);
          })
        )
        .subscribe(([SearchRes, notificationRes]) => {
          if (SearchRes.status == 200 && SearchRes.data) {
            this.totalItems = SearchRes.data.totalItems || 0;
            this.properties = SearchRes.data.results || [];
          }else{
            this.totalItems = 0;
            this.properties = [];
          }
          if (notificationRes && notificationRes.status == 200) {
            this.notificatinSrvc.setNotificationCount(
              notificationRes.data
            );
          }
        });
    });
  }

  searchProperties() {
    this.commonSrvc
      .searchPropertiesForBuyer(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.property_category,
        this.property_type_name,
        this.min_price,
        this.max_price,
        this.min_bedrooms,
        this.max_bedrooms,
        this.bathroom,
        this.car_space,
        this.other_features,
        this.new_or_established,
        this.tenure_type,
        this.nabers_energy_rating
      )
      .subscribe({
        next: (response: any) => {
          if (response.status == 200 && response.data) {
            this.totalItems = response.data.totalItems || 0;
            this.properties = response.data.results || [];
          }else{
            this.totalItems = 0;
            this.properties = [];
          }
        },
        error: (error: any) => {
          console.log(error);
        },
      });
  }

  loadPage(page: number) {
    this.page = page;
    window.scrollTo(0, 0);
    this.searchProperties();
  }

  getEndIndex() {
    return Math.min(this.page * this.record_per_page, this.totalItems);
  }

  getStartIndex() {
    return this.totalItems > 0 ? (this.page - 1) * this.record_per_page + 1 : 0;
  }

  viewProperty(id: number, project_id: number) {
    this.commonSrvc.setInLocal('property_category', this.property_category);
    this.router.navigate(['/buyer/view-property/'], {
      queryParams: {
        project_id: project_id,
        id: id,
        deviceType: 'web',
        e: this.loginUserDetails.encryptEmail,
        p: this.loginUserDetails.pin,
      },
    });
  }

  addRemoveFavorite(index: any) {
    if (this.isInProgress) {
      return;
    }
    this.isInProgress = true;
    this.properties[index].favourite = !this.properties[index].favourite;
    this.commonSrvc
      .addRemoveFavorite({
        property_id: this.properties[index].id,
        status: this.properties[index].favourite,
      })
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.isInProgress = false;
          }
        },
        error: (err) => {
          console.log(err);
          this.properties[index].favourite = !this.properties[index].favourite;
          this.isInProgress = false;
        },
      });
  }

  openFilter() {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(FilterComponent, ngbModalOptions);

    modalRef.result
      .then((result: any) => {
        if (result) {
              this.property_category= result.property_category;
              this.property_type_name=result.property_type_name;
              this.min_price=result.min_price;
              this.max_price=result.max_price;
              this.min_bedrooms=result.min_bedrooms;
              this.max_bedrooms=result.max_bedrooms;
              this.bathroom=result.bathroom;
              this.car_space=result.car_space;
              this.other_features=result.other_features;
              this.new_or_established=result.new_or_established;
              this.tenure_type=result.tenure_type && result.tenure_type == 0 ? '' : result.tenure_type;
              this.nabers_energy_rating= result.nabers_energy_rating && result.nabers_energy_rating == 0 ? '' : result.nabers_energy_rating;
              this.searchProperties();
        }
      })
      .catch((result) => {
        console.log('cancelling');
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

  ngOnDestroy(): void {
  }
}
