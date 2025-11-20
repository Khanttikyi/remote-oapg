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
  ngOnInit(): void {
    this.loadInitialData();
  }

  resetFilters(): void {
    this.needAttention = '';
    this.sort = '';
    this.selected_status = '';
    this.actionable_property_category = '';
    this.search = '';
    this.project_id = '';
    this.getActionableProperties();
  }

  handleExpiration(expired: boolean): void {
    this.expired = expired;
  }

  private loadInitialData(): void {
    forkJoin([
      this.commonSrvc.getActionableProperties(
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
    ])
      .pipe(
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe(([propertyRes, statusRes, projectRes, notificationRes]) => {
        this.handlePropertyResponse(propertyRes);
        this.handleStatusResponse(statusRes);
        this.handleProjectResponse(projectRes);
        this.handleNotificationResponse(notificationRes);
      });
  }

  private handlePropertyResponse(res: any): void {
    if (res && res.status == 200) {
      this.propertyData = res.data.results || [];
      this.totalItems = res.data.totalItems || 0;
      this.fromFilter = res.data.isFiltered || 0;
    }
  }

  private handleStatusResponse(res: any): void {
    if (res && res.status == 200) {
      this.status = res.data || [];
      this.status.unshift({ id: '', name: 'Select status' });
    }
  }

  private handleProjectResponse(res: any): void {
    if (res && res.status == 200) {
      this.filterProjects = res.data || [];
      this.filterProjects.unshift({ id: '', name: 'Select project' });
    }
  }

  private handleNotificationResponse(res: any): void {
    if (res && res.status == 200) {
      this.notificationService.setNotificationCount(res.data);
    }
  }

  getActionableProperties(): void {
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
        next: (res: any) => this.handlePropertyResponse(res),
        error: (err: any) => console.error(err),
      });
  }

  loadPage(page: number): void {
    this.page = page;
    this.getActionableProperties();
    window.scrollTo(0, 0);
  }

  searchByText(): void {
    this.getActionableProperties();
  }

  changeActionablePropertyType(ev: any): void {
    this.actionable_property_category = ev.target.value;
    this.getActionableProperties();
  }

  onStatusChange(ev: any): void {
    this.getActionableProperties();
  }

  onProjectChange(ev: any): void {
    this.getActionableProperties();
  }

  findAttention(ev: any): void {
    this.needAttention = ev.target.checked ? 1 : '';
    this.getActionableProperties();
  }

  onSorting(ev: any): void {
    this.getActionableProperties();
  }

  viewProperty(property: any): void {
    const propertyCategory = property.property_category === 'Residential' ? 1 : property.property_category === 'Commercial' ? 2 : '';
    this.commonSrvc.setInLocal('property_category', propertyCategory);
    this.router.navigate(['/broker/view-property/'], {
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
