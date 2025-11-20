import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { AuthService } from 'src/app/core/services/auth.service';
import { CommonService, UtilService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';
import { AgentService } from '../../services/agent.service';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmationForm6Component } from 'src/app/shared/components/confirmation-form6/confirmation-form6.component';
import { FilterComponent } from 'src/app/shared/components/filter/filter.component';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-search-result',
  templateUrl: './search-result.component.html',
  styleUrls: ['./search-result.component.scss'],
})
export class SearchResultComponent implements OnInit {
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
  public MEDIA_URL_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public PROPERTY_DOCUMENT_PATH = environment.PROPERTY_DOCUMENT_PATH;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  public MEDIA_BUCKET_DOCUSIGN = environment.MEDIA_BUCKET_DOCUSIGN;
  public DOCUSIGN_FORM6_CONTRACT_AGENT = environment.DOCUSIGN_FORM6_CONTRACT_AGENT;
  public VALUTION_PATH = environment.VALUATION;
  public APPRAISAL_PATH = environment.APPRAISAL;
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
    private agentSrvc: AgentService,
    public commonSrvc: CommonService,
    private router: Router,
    private route: ActivatedRoute,
    private authSrvc: AuthService,
    private modalService: NgbModal,
    private util: UtilService,
    private notificationService: NotificationService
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
      this.searchProperties();
      this.getNotificationCount();
    });
  }

  getNotificationCount() {
    this.commonSrvc.getNotificationCount().subscribe({
      next: (response: any) => {
        if (response.status == 200) {
          this.notificationService.setNotificationCount(response.data);
        }
      },
      error: (error: any) => {
        console.log(error);
      },
    });
  }

  searchProperties() {
    this.agentSrvc
      .searchPropertiesForAgent(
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
    this.commonSrvc.setInLocal('property_category',this.property_category);
    this.router.navigate(['/agent/view-property/'], {
      queryParams: {
        project_id: project_id,
        id: id,
        deviceType: 'web',
        e: this.loginUserDetails.encryptEmail,
        p: this.loginUserDetails.pin,
      },
    });
  }

  handleFileNotFound(event: MouseEvent, type: string, fileName: string = ''): void {
    let fileUrl: string;

    switch (type) {
      case 'form6':
        fileUrl = `${this.MEDIA_BUCKET_DOCUSIGN}${this.DOCUSIGN_FORM6_CONTRACT_AGENT}${fileName}`;
        break;
      case 'appraisal':
        fileUrl = `${this.MEDIA_URL_DOCUMENT}${this.PROPERTY_DOCUMENT_PATH}${this.APPRAISAL_PATH}${fileName}`;
        break;
      case 'valuation':
        fileUrl = `${this.MEDIA_URL_DOCUMENT}${this.PROPERTY_DOCUMENT_PATH}${this.VALUTION_PATH}${fileName}`;
        break;
      default:
        console.error('Unsupported file type:', type);
        this.router.navigate(['/file-not-found']);
        event.preventDefault(); // Prevent the default link behavior
        return; // Exit the function early
    }
  
    const request = new XMLHttpRequest();
    request.open('HEAD', fileUrl, false);
    request.send();
  
    if (request.status === 404 || request.status === 403) {
      this.router.navigate(['/file-not-found']);
      event.preventDefault(); // Prevent the default link behavior
    }
  }

  sendForm6(property:any) {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      ConfirmationForm6Component,
      ngbModalOptions
    );
    modalRef.result.then((result) => {
      if (result) {
        this.sendForm6ToAdmin(property);
      }
    }).catch((error) => {
      console.log(error);
    });
  }

  sendForm6ToAdmin(property:any) {
    let data = {
      agent_name: this.loginUserDetails.first_name + ' ' + this.loginUserDetails.last_name,
      agent_email: this.loginUserDetails.email,
      project_id: property.project_id,
      seller_id: property.seller_id,
      property_id: property.id,
      company_name: this.loginUserDetails.company_name,
      property_description: "",
      property_address: property.address,
      property_suburb: property.city,
      property_state: property.state,
      property_postcode: property.post_code,
      property_name: property.name,
      property_price: property.price_type == 1 ? property.fixed_price : property.min_price + ' - ' + property.max_price,
      licence_no: this.loginUserDetails.licence_no,
    }
    this.commonSrvc.sendForm6ToAdmin(data).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.inviteAgent(property);
        }
      },
      error: (err) => {
        console.log(err);
      }
    })
  }

  inviteAgent(property:any){
    this.agentSrvc.inviteAgent(this.loginUserDetails.email, this.loginUserDetails.first_name + ' ' + this.loginUserDetails.last_name, '', property.seller_id).subscribe({
      next: (res) => {
        if (res.status == 200) {
         this.assignAgentToProperty(property);
        }else if (res.status == 230) {
          this.util.showWarning(res.message);
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }


  assignAgentToProperty(property:any) {
    this.agentSrvc.assignPropertyToAgent(this.loginUserDetails.id, [property.id], property.seller_id).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.searchProperties();
        }
      },
      error: (err) => {
        console.log(err);
      }
    })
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

}
