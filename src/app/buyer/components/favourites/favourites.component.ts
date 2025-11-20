import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbNav } from '@ng-bootstrap/ng-bootstrap';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { catchError, forkJoin, of } from 'rxjs';
import { AgentService } from 'src/app/agent/services/agent.service';
import { PropertyService } from 'src/app/builder/services/property.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-favourites',
  templateUrl: './favourites.component.html',
  styleUrls: ['./favourites.component.scss']
})
export class FavouritesComponent implements OnInit {
  @ViewChild('nav') nav!: NgbNav;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public AGENT_QR_PATH = environment.AGENT_QR_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  public MEDIA_BUCKET_DOCUSIGN = environment.MEDIA_BUCKET_DOCUSIGN;
  public DOCUSIGN_FORM6_CONTRACT_AGENT =
    environment.DOCUSIGN_FORM6_CONTRACT_AGENT;
  public MEDIA_URL_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public PROPERTY_DOCUMENT_PATH = environment.PROPERTY_DOCUMENT_PATH;
  public VALUTION_PATH = environment.VALUATION;
  public APPRAISAL_PATH = environment.APPRAISAL;
  profileData: any;
  projects: any = [];
  project_id: any = '';
  properties: any = [];
  page = 1;
  record_per_page: number = 6;
  totalItems: any = 0;
  search: string = '';
  active: any = 1;
  userRole: any;
  review_rating_page: number = 1;
  review_rating_record_per_page: number = 10;
  review_rating_totalItems: any = 0;
  review_rating: any = [];
  statusMaster: any = [];
  status: any = '';
  filterProjects: any = [];
  allProperties: any = [];
  propertiesInnerConfig: OwlOptions = {
    autoplay: true,
    loop: true,
    mouseDrag: false,
    touchDrag: false,
    pullDrag: false,
    dots: true,
    navSpeed: 700,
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
  loginUserDetails: any;
  project_category: any = '1';
  property_category: any = '1';
  constructor(
    public commonSrvc: CommonService,
    private route: ActivatedRoute,
    private modalService: NgbModal,
    private router: Router,
    private authSrvc: AuthService,
    private agentSrvc: AgentService,
    private util: UtilService,
    private notificationService: NotificationService,
    private propertySrvc: PropertyService
  ) {
    this.userRole = this.route.snapshot.paramMap.get('userRole');
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
  }

  ngOnInit(): void {
    this.fetchInitialData();
  }

  fetchInitialData(): void {
    forkJoin([
      this.commonSrvc.getProjectTypeMasters(this.property_category),
      this.commonSrvc.getNotificationCount()
    ])
    .pipe(
      catchError((error) => this.commonSrvc.handleError(error))
    )
    .subscribe(([project_type_res, notificationRes]) => {
      if (project_type_res.status == 200) {
        this.filterProjects = project_type_res.data.projectList;
        this.statusMaster = project_type_res.data.statusMaster;
        this.filterProjects.unshift({ project_id: '', project_name: 'All' });
        this.project_id = '';
        this.statusMaster.unshift({ id: '', name: 'All' });
        this.status = '';
        this.getBuyerProfilePropertiesList();
      }
      if (notificationRes && notificationRes.status == 200) {
        this.notificationService.setNotificationCount(notificationRes.data);
      }
    });
  }

  onCategoryChange(ev: any) {
    this.getBuyerProfilePropertiesList();
  }
  onPropertyCategoryChange(ev: any) {
    this.getBuyerProfilePropertiesList();
  }
  onStatusChange(ev: any) {
    this.status = ev.target.value;
    this.getBuyerProfilePropertiesList();
  }

  getBuyerProfilePropertiesList() {
    this.commonSrvc
      .getBuyerProfilePropertiesList(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.property_category
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.properties = res.data.results;
            this.totalItems = res.data.totalItems;
          } else {
            this.properties = [];
            this.totalItems = 0;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  loadPage(page: number) {
    this.page = page;
        this.getBuyerProfilePropertiesList();
      document.getElementById('my-properties')!.scrollIntoView();
  }

  searchByText() {
        this.getBuyerProfilePropertiesList();
      document.getElementById('my-properties')!.scrollIntoView();
  }

  navigateByRole() {
    this.commonSrvc.navigateByRole(this.profileData.role_id);
  }

  navigateToPropertyDetail(project_id: any, property_id: any) {
    this.commonSrvc.setInLocal('property_category', this.property_category);
      this.router.navigate(['/buyer/view-property/'], {
        queryParams: {
          project_id: project_id,
          id: property_id,
          deviceType: 'web',
          e: this.loginUserDetails.encryptEmail,
          p: this.loginUserDetails.pin,
        },
      });

  }

  handleFileNotFound(event: MouseEvent, type: string, fileName = ''): void {
    let fileUrl: string;
    
    switch (type) {
      case 'form6':
        fileUrl = `${this.MEDIA_BUCKET_DOCUSIGN}${this.DOCUSIGN_FORM6_CONTRACT_AGENT}${fileName}`;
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

}
