import { Component, OnInit } from '@angular/core';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { CommonService, UtilService } from 'src/app/shared/services';
import { catchError, forkJoin, Observable, of } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { FilterComponent } from 'src/app/shared/components/filter/filter.component';

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.scss'],
})
export class LandingComponent implements OnInit {
  search: string = '';
  customOptions: OwlOptions = {
    loop: false,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: false,
    navSpeed: 700,
    margin: 20,
    navText: ['', ''],
    responsive: {
      0: {
        items: 2,
      },
      400: {
        items: 2,
      },
      740: {
        items: 4,
      },
      1199: {
        items: 6,
      },
    },
    nav: true,
  };
  propertyNews: OwlOptions = {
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
    },
    nav: true,
  };
  recentProperty: OwlOptions = {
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
  recentpropertyInnerSlider: OwlOptions = {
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
  bannerSlider: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: true,
    navSpeed: 700,
    nav: false,
    navText: ['', ''],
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
  };
  readonly RECENT_PROPERTY_PAGE = 1;
  readonly RECENT_PROPERTY_RECORD_PER_PAGE = 9;
  readonly SELLER_RECORD_PER_PAGE = 9;
  readonly AGENT_RECORD_PER_PAGE = 9;
  readonly CLIENT_RECORD_PER_PAGE = 9;
  readonly LAWYER_RECORD_PER_PAGE = 9;
  sellers: any = [];
  agents: any = [];
  clients: any = [];
  lawyers: any = [];
  recent_properties: any = [];
  analytics: any;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  public MEDIA_URL_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public PROPERTY_DOCUMENT_PATH = environment.PROPERTY_DOCUMENT_PATH;
  public VALUTION_PATH = environment.VALUATION;
  public APPRAISAL_PATH = environment.APPRAISAL;
  constructor(
    public commonSrvc: CommonService,
    private router: Router,
    private util: UtilService,
    private modalService: NgbModal
  ) {}

  handleApiError(error: any): Observable<any> {
    console.error('API Error:', error);
    return of(null); // Return a placeholder value or handle the error as needed
  }

  ngOnInit(): void {
    debugger
    const sellerApi = this.commonSrvc
      .guest_sellers(1, this.SELLER_RECORD_PER_PAGE)
      .pipe(catchError(this.handleApiError));
    
    const agentApi = this.commonSrvc
      .guest_agents(1, this.AGENT_RECORD_PER_PAGE)
      .pipe(catchError(this.handleApiError));
    
    const lawyerApi = this.commonSrvc
      .guest_lawyers(1, this.LAWYER_RECORD_PER_PAGE)
      .pipe(catchError(this.handleApiError));
    
    const clientApi = this.commonSrvc
      .guest_clients(1, this.CLIENT_RECORD_PER_PAGE)
      .pipe(catchError(this.handleApiError));
    
    const recentPropertiesApi = this.commonSrvc
      .guest_recent_properties(this.RECENT_PROPERTY_PAGE, this.RECENT_PROPERTY_RECORD_PER_PAGE, '', '')
      .pipe(catchError(this.handleApiError));
    
    const analyticsApi = this.commonSrvc
      .guest_analytics()
      .pipe(catchError(this.handleApiError));
    
    forkJoin([
      sellerApi,
      agentApi,
      lawyerApi,
      clientApi,
      recentPropertiesApi,
      analyticsApi,
    ]).subscribe({
      next: (results: any[]) => {
        this.sellers = results[0]?.data?.results || [];
        this.agents = results[1]?.data?.results || [];
        this.lawyers = results[2]?.data?.results || [];
        this.clients = results[3]?.data?.results || [];
        this.recent_properties = results[4]?.data?.results || [];
        this.analytics = results[5]?.data || null;
      },
      error: (err) => {
        // Handle errors here
      },
    });
  }

  generateCarouselOptions(items: number): OwlOptions {
    return {
      loop: false,
      mouseDrag: true,
      touchDrag: true,
      pullDrag: true,
      dots: false,
      margin: 20,
      navSpeed: 700,
      navText: ['', ''],
      responsive: {
        0: { items: 1 },
        576: { items: 2 },
        740: { items: items },
        940: { items: items },
        1199: { items: items + 1 },
      },
      nav: true,
    };
  }

  searchByText() {
    this.router.navigate(['/guest/search'], {
      queryParams: {
        category: '',
        search: this.search,
      },
    });
  }

  viewProperty(id: number, project_id: number, property_category: any) {
    this.commonSrvc.setInLocal('property_category', property_category);
    this.router.navigate(['/guest/view-property/'], {
      queryParams: {
        project_id: project_id,
        id: id,
      },
    });
  }

  addRemoveFavorite(index: any) {
    this.router.navigate(['/auth']);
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
          this.router.navigate(['/guest/search'], {
            queryParams: {
              category: result.property_category,
              search: this.search,
              property_type_name: result.property_type_name,
              min_price: result.min_price,
              max_price: result.max_price,
              min_bedrooms: result.min_bedrooms.replace(/^\s+/, ""),
              max_bedrooms: result.max_bedrooms,
              bathroom: result.bathroom,
              car_space: result.car_space,
              other_features: result.other_features,
              new_or_established: result.new_or_established,
              tenure_type: result.tenure_type,
              nabers_energy_rating: result.nabers_energy_rating,
            },
          });
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }

  handleFileNotFound(event: MouseEvent, type: string, fileName: string = '') {
    let fileUrl: any;
    if (type === 'appraisal') {
      fileUrl = `${this.MEDIA_URL_DOCUMENT}${this.PROPERTY_DOCUMENT_PATH}${this.APPRAISAL_PATH}${fileName}`;
    }

    if (type === 'valuation') {
      fileUrl = `${this.MEDIA_URL_DOCUMENT}${this.PROPERTY_DOCUMENT_PATH}${this.VALUTION_PATH}${fileName}`;
    }

    const request = new XMLHttpRequest();
    request.open('HEAD', fileUrl, false);
    request.send();

    if (request.status === 404 || request.status === 403) {
      this.router.navigate(['/file-not-found']);
      event.preventDefault(); // Prevent the default link behavior
    }
  }

}
