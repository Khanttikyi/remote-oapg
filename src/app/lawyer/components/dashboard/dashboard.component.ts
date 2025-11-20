import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  page: number = 1;
  record_per_page: number = 10;
  totalItems: any = 0;
  actionable_property_category: any = '';
  propertyData: any = [];
  expired: boolean = false;
  search: any = '';
  showFilter: boolean = false;
  status: any = [];
  selected_status: any = '';
  fromFilter: any = 0;
  needAttention: any;
  sort: any = '';
  loginUserDetails: any;
  project_id: any = '';
  filterProjects: any = [];
  constructor(
    public commonSrvc: CommonService,
    private router: Router,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    this.loginUserDetails = this.commonSrvc.getFromLocal('currentUser');
  }
  resetFilters() {
    this.needAttention = undefined;
    this.sort = '';
    this.selected_status = '';
    this.actionable_property_category = '';
    this.search = '';
    this.project_id = '';
    this.getActionableProperties();
  }
  handleExpiration(expired: boolean) {
    this.expired = expired;
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    forkJoin([
      this.commonSrvc
      .getActionableProperties(
        this.actionable_property_category,
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.selected_status,
        '',
        '',
        '',
        this.needAttention,
        this.sort,
        this.project_id
      ),
      this.commonSrvc.getPropertyStatus(),
      this.commonSrvc.getProjectFilter(),
      this.commonSrvc.getNotificationCount(),
    ]).pipe(
      catchError((error) => this.commonSrvc.handleError(error))
    ).subscribe(([propertyRes, statusRes, projectRes, notificationRes]) => {
      if (propertyRes && propertyRes.status === 200 && propertyRes.data) {
        this.propertyData = propertyRes.data.results;
        this.totalItems = propertyRes.data.totalItems;
        this.fromFilter = propertyRes.data.isFiltered;
      }
      if (statusRes && statusRes.status === 200) {
        this.status = statusRes.data;
        this.status.unshift({ id: '', name: 'Select status' });
      }
      if (projectRes && projectRes.status === 200) {
        this.filterProjects = projectRes.data;
        this.filterProjects.unshift({ id: '', name: 'Select project' });
      }
      if (notificationRes && notificationRes.status === 200) {
        this.notificationService.setNotificationCount(notificationRes.data);
      }
    });
  }

  getStatus() {
    this.commonSrvc.getPropertyStatus().subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.status = res.data;
          this.status.unshift({ id: '', name: 'Select status' });
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  getProjects() {
    this.commonSrvc.getProjectFilter().subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.filterProjects = res.data;
          this.filterProjects.unshift({ id: '', name: 'Select project' });
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  getActionableProperties() {
    this.commonSrvc
      .getActionableProperties(
        this.actionable_property_category,
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.selected_status,
        '',
        '',
        '',
        this.needAttention,
        this.sort,
        this.project_id
      )
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.propertyData = res.data.results;
            this.totalItems = res.data.totalItems;
            this.fromFilter = res.data.isFiltered;
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  loadPage(page: number) {
    this.page = page;
    this.getActionableProperties();
    window.scrollTo(0, 0);
  }

  searchByText() {
    this.getActionableProperties();
  }
  changeActionablePropertyType(ev: any) {
    this.actionable_property_category = ev.target.value;
    this.getActionableProperties();
  }
  onStatusChange(ev: any) {
    this.getActionableProperties();
  }

  onProjectChange(ev: any) {
    this.getActionableProperties();
  }

  findAttention(ev: any) {
    if (ev.target.checked) {
      this.needAttention = 1;
    } else {
      this.needAttention = '';
    }
    this.getActionableProperties();
  }

  onSorting(ev: any) {
    this.getActionableProperties();
  }
  viewProperty(property: any) {
    this.commonSrvc.setInLocal(
      'property_category',
      property.property_category == 'Residential'
        ? 1
        : property.property_category == 'Commercial'
        ? 2
        : ''
    );
    this.router.navigate(['/lawyer/view-property/'], {
      queryParams: {
        project_id: property.project_id,
        id: property.id,
        deviceType: 'web',
        e: this.loginUserDetails.encryptEmail,
        p: this.loginUserDetails.pin,
      },
    });
  }
}
