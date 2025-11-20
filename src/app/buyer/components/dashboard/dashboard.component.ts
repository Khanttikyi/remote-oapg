import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, forkJoin, of, switchMap } from 'rxjs';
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
  active: any = 1;
  actionableEois: any = [];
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
    this.loadActionableData();
  }
  navChange(event: any) {
    this.active = event.nextId;
    this.resetFilters();
  }
  handleExpiration(expired: boolean) {
    this.expired = expired;
  }

  ngOnInit(): void {
    this.fetchDashboardData();
  }

  fetchDashboardData(): void {
    this.commonSrvc
      .getPropertyStatus()
      .pipe(
        switchMap((statusRes) => {
          this.status = statusRes.data || [];
          this.status.unshift({ id: '', name: 'Select status' });
          return this.commonSrvc.getActionableProperties(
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
          );
        }),
        switchMap((propertyRes) => {
          this.propertyData = propertyRes.data.results || [];
          this.totalItems = propertyRes.data.totalItems || 0;
          this.fromFilter = propertyRes.data.isFiltered || 0;
          return this.commonSrvc.getNotificationCount();
        }),
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe((notificationRes) => {
        if (notificationRes && notificationRes.status == 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
      });
  }

  loadActionableData(): void {
    if (this.active == 1) {
      this.getActionableProperties();
    } else if (this.active == 2) {
      this.getActionableEois();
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
          console.error('Error fetching actionable properties:', err);
        },
      });
  }

  getActionableEois(): void {
    this.commonSrvc
      .getActionableBuyerEois(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.actionable_property_category
      )
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.actionableEois = res.data.results;
            this.totalItems = res.data.totalItems;
            this.fromFilter = res.data.fromFilter;
          }
        },
        error: (err: any) => {
          console.error('Error fetching actionable EOIs:', err);
        },
      });
  }

  loadPage(page: number): void {
    this.page = page;
    this.loadActionableData();
    window.scrollTo(0, 0);
  }

  searchByText(): void {
    this.loadActionableData();
  }
  changeActionablePropertyType(ev: any): void {
    this.actionable_property_category = ev.target.value;
    this.loadActionableData();
  }

  onStatusChange(ev: any): void {
    this.loadActionableData();
  }

  findAttention(ev: any): void {
    this.needAttention = ev.target.checked ? 1 : '';
    this.loadActionableData();
  }

  onSorting(ev: any): void {
    this.loadActionableData();
  }
  viewProperty(property: any): void {
    this.commonSrvc.setInLocal(
      'property_category',
      property.property_category == 'Residential'
        ? 1
        : property.property_category == 'Commercial'
        ? 2
        : ''
    );
    const queryParams = {
      project_id: property.project_id,
      id: property.id,
      deviceType: 'web',
      e: this.loginUserDetails.encryptEmail,
      p: this.loginUserDetails.pin,
    };
    this.router.navigate(['/buyer/view-property/'], { queryParams });
  }
}
