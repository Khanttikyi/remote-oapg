import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { FilterComponent } from 'src/app/shared/components/filter/filter.component';
import { CommonService, UtilService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-guest-search',
  templateUrl: './guest-search.component.html',
  styleUrls: ['./guest-search.component.scss'],
})
export class GuestSearchComponent implements OnInit {
  page: number = 1;
  totalItems: number = 0;
  record_per_page: number = 9;
  category: any = '';
  search: string = '';
  property_type_name: any;
  min_price: any;
  max_price: any;
  min_bedrooms: any;
  max_bedrooms: any;
  bathroom: any;
  car_space: any;
  other_features: any;
  new_or_established: any;
  tenure_type: any = '0';
  nabers_energy_rating: any = '0';
  properties: any = [];
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  public MEDIA_URL_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public PROPERTY_DOCUMENT_PATH = environment.PROPERTY_DOCUMENT_PATH;
  public VALUTION_PATH = environment.VALUATION;
  public APPRAISAL_PATH = environment.APPRAISAL;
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
  constructor(
    private route: ActivatedRoute,
    public commonSrvc: CommonService,
    private util: UtilService,
    private router: Router,
    private modalService: NgbModal
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.category = params['category'];
      this.search = params['search'];
      this.property_type_name = params['property_type_name'];
      this.min_price = params['min_price'];
      this.max_price = params['max_price'];
      this.min_bedrooms = params['min_bedrooms'];
      this.max_bedrooms = params['max_bedrooms'];
      this.bathroom = params['bathroom'];
      this.car_space = params['car_space'];
      this.other_features = params['other_features'];
      this.new_or_established = params['new_or_established'];
      this.tenure_type = params['tenure_type'];
      this.nabers_energy_rating = params['nabers_energy_rating']
      this.getGuestProperties();
    });
  }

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
    this.getGuestProperties();
  }

  getGuestProperties() {
    this.commonSrvc
      .guest_recent_properties(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.category,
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
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.properties = res.data.results || [];
            this.totalItems = res.data.totalItems || 0;
          } else {
            this.properties = [];
            this.totalItems = 0;
          }
        },
        error: (err) => {},
      });
  }

  loadPage(page: number) {
    this.page = page;
    window.scrollTo(0, 0);
    this.getGuestProperties();
  }

  getEndIndex() {
    return Math.min(this.page * this.record_per_page, this.totalItems);
  }

  getStartIndex() {
    return this.totalItems > 0 ? (this.page - 1) * this.record_per_page + 1 : 0;
  }

  addRemoveFavorite(index: any) {
    // this.util.showWarning(
    //   'You need to login or signup for add properties in favorite list.'
    // );
    this.router.navigate(['/auth']);
  }

  viewProperty(id: number, project_id: number, category: any) {
    this.commonSrvc.setInLocal('property_category', category);
    this.router.navigate(['/guest/view-property/'], {
      queryParams: {
        project_id: project_id,
        id: id,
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

  openFilter() {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(FilterComponent, ngbModalOptions);

    modalRef.result
      .then((result: any) => {
        if (result) {
              this.category= result.property_category;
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
              this.getGuestProperties();
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }

}
