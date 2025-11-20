import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OwlOptions, CarouselComponent } from 'ngx-owl-carousel-o';
import { AuthService } from 'src/app/core/services/auth.service';
import { CommonService, UtilService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';
import { ProjectService } from '../../services/project.service';
import { PropertyService } from '../../services/property.service';
import { catchError, forkJoin, of } from 'rxjs';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-view-project',
  templateUrl: './view-project.component.html',
  styleUrls: ['./view-project.component.scss'],
})
export class ViewProjectComponent implements OnInit {
  @ViewChild('owlelement') owlelement!: CarouselComponent
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  public MEDIA_URL_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public PROPERTY_DOCUMENT_PATH = environment.PROPERTY_DOCUMENT_PATH;
  public VALUTION_PATH = environment.VALUATION;
  public APPRAISAL_PATH = environment.APPRAISAL;
  showFilter:boolean = false;
  page = 1;
  totalItems: any = 0;
  search: string = '';
  active: any = 1;
  project_id: any;
  projectData: any;
  allProperties: any = [];
  pendingProperties: any = [];
  loginUserDetails: any;
  statusMaster: any = [];
  status: any = '';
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
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authSrvc: AuthService,
    public projectSrvc: ProjectService,
    public propertySrvc: PropertyService,
    public commonSrvc: CommonService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    this.project_id = this.route.snapshot.paramMap.get('id');
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
    const mastersData = this.commonSrvc.getFromLocal('projectMasters');
    if (mastersData) {
      this.statusMaster = [{ id: '', name: 'All' }, ...mastersData.statusMaster];
    }
  }

  navChange(event: any) {
    this.active = event.nextId;
    this.search = '';
    this.status = '';
    if (this.active == 1) {
      this.getProjectDetail();
    } else if (this.active == 2) {
      this.getPendingProperties();
    }
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData(): void {
    forkJoin([
      this.projectSrvc.viewProject(this.project_id, this.commonSrvc.getFromLocal('property_category')),
      this.propertySrvc.listAllProperties(
        this.project_id,
        this.page,
        6,
        encodeURIComponent(this.search),
        this.status,
        this.commonSrvc.getFromLocal('property_category')
      ),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([projectRes, propertiesRes, notificationRes]) => {
        this.handleProjectResponse(projectRes);
        this.handlePropertiesResponse(propertiesRes);
        this.handleNotificationResponse(notificationRes);
      });
  }

  handleProjectResponse(response: any): void {
    if (response && response.status === 200) {
      this.projectData = response.data || [];
    }
  }

  handlePropertiesResponse(response: any): void {
    if (response && response.status === 200) {
      this.allProperties = response.data.results || [];
      this.totalItems = response.data.totalItems || 0;
    }
  }

  handleNotificationResponse(response: any): void {
    if (response && response.status === 200) {
      this.notificationService.setNotificationCount(response.data);
    }
  }

  getProjectDetail() {
    this.projectSrvc
      .viewProject(
        this.project_id,
        this.commonSrvc.getFromLocal('property_category')
      )
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.projectData = res.data;
          }
        },
        error: (err: any) => {},
      });
  }

  getAllProperties(): void {
    this.propertySrvc
      .listAllProperties(
        this.project_id,
        this.page,
        6,
        encodeURIComponent(this.search),
        this.status,
        this.commonSrvc.getFromLocal('property_category')
      )
      .subscribe({
        next: (res: any) => this.handlePropertiesResponse(res),
        error: (err: any) => console.error('Error loading all properties:', err),
      });
  }

  getPendingProperties(): void {
    this.propertySrvc
      .listPendingProperties(
        this.project_id,
        this.page,
        6,
        encodeURIComponent(this.search),
        this.status,
        this.commonSrvc.getFromLocal('property_category')
      )
      .subscribe({
        next: (res: any) => this.handlePropertiesResponse(res),
        error: (err: any) => console.error('Error loading pending properties:', err),
      });
  }

  loadPage(page: number) {
    this.page = page;
    if (this.active == 1) {
      this.getAllProperties();
      document.getElementById('properties-all-pending')!.scrollIntoView();
    }
    if (this.active == 2) {
      this.getPendingProperties();
      document.getElementById('properties-all-pending')!.scrollIntoView();
    }
  }

  searchByText() {
    if (this.active == 1) {
      this.getAllProperties();
    }
    if (this.active == 2) {
      this.getPendingProperties();
    }
  }

  navigateToPropertyDetail(project_id: any, property_id: any) {
    this.router.navigate(['/broker/view-property/'], {
      queryParams: {
        project_id: project_id,
        id: property_id,
        deviceType: 'web',
        e: this.loginUserDetails.encryptEmail,
        p: this.loginUserDetails.pin,
      },
    });
  }

  acceptReject(id: any, property_action: any) {
    this.propertySrvc.propertyAcceptReject(id, property_action).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          if (property_action == 2) this.getPendingProperties();
          if (property_action == 1) {
            this.getAllProperties();
            this.active = 1;
          }
        }
      },
      error: (err: any) => {},
    });
  }

  onStatusChange(ev: any) {
    this.status = ev.target.value;
    if (this.active == 1) {
      this.getAllProperties();
    }
    if (this.active == 2) {
      this.getPendingProperties();
    }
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
