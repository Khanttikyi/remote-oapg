import { Component, OnInit } from '@angular/core';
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
export class DashboardComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  date_duration: any = '1';
  property_category: any = '0';
  actionable_property_category: any = '';
  summaryData: any;
  page: number = 1;
  record_per_page: number = 10;
  totalItems: any = 0;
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
    this.getActionableProperties();
  }
  handleExpiration(expired: boolean) {
    this.expired = expired;
  }

  async ngOnInit() {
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
        this.sort
      ),
      this.commonSrvc.getPropertyStatus(),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe(([propertyRes, statusRes, notificationRes]) => {
        if (propertyRes && propertyRes.status == 200) {
          this.propertyData = propertyRes.data.results || [];
          this.totalItems = propertyRes.data.totalItems || 0;
          this.fromFilter = propertyRes.data.isFiltered || 0;
        }
        if (statusRes && statusRes.status == 200) {
          this.status = statusRes.data || [];
          this.status.unshift({ id: '', name: 'Select status' });
        }
        if (notificationRes && notificationRes.status == 200) {
          this.notificationService.setNotificationCount(
            notificationRes.data
          );
        }
      });
  }

  changeSummaryPropertyType(ev: any) {
    this.property_category = ev.target.value;
    this.getDashboardSummary();
  }

  changeSummaryDateDuration(ev: any) {
    this.date_duration = ev.target.value;
    this.getDashboardSummary();
  }

  getDashboardSummary() {
    this.commonSrvc
      .getDashboardSummary(this.property_category, this.date_duration)
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.summaryData = res.data;
          }
        },
        error: (err: any) => {
          console.log(err);
        },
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
        this.sort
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
  changeActionablePropertyType(ev: Event) {
    this.actionable_property_category = (ev.target as HTMLSelectElement).value;
    this.getActionableProperties();
  }
  onStatusChange(ev: any) {
    this.getActionableProperties();
  }

  findAttention(ev: Event) {
    this.needAttention = (ev.target as HTMLInputElement).checked ? 1 : '';
    this.getActionableProperties();
  }

  onSorting() {
    this.getActionableProperties();
  }
  viewProperty(property: any) {
    const category = property.property_category === 'Residential' ? 1 : property.property_category === 'Commercial' ? 2 : '';
    this.commonSrvc.setInLocal('property_category', category);
    this.router.navigate(['/agent/view-property/'], {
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
