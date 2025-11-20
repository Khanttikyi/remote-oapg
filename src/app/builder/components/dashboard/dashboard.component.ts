import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OwlOptions } from 'ngx-owl-carousel-o';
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

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    const dashboardSummary$ = this.commonSrvc.getDashboardSummary(this.property_category, this.date_duration);
    const status$ = this.commonSrvc.getPropertyStatus();
    const properties$ = this.active === 1 ? this.getPropertiesObservable() : of(null);
    const eois$ = this.active === 2 ? this.getEoisObservable() : of(null);
    const notificationCount$ = this.commonSrvc.getNotificationCount();

    forkJoin([dashboardSummary$, status$, properties$, eois$, notificationCount$])
      .pipe(
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe(([dashboardRes, statusRes, propertiesRes, eoisRes, notificationRes]) => {
        this.handleDashboardSummaryResponse(dashboardRes);
        this.handleStatusResponse(statusRes);
        this.handlePropertiesResponse(propertiesRes);
        this.handleEoisResponse(eoisRes);
        this.handleNotificationResponse(notificationRes);
      });
  }

  private getPropertiesObservable() {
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
  }

  private getEoisObservable() {
    return this.commonSrvc.getActionableEois(
      this.page,
      this.record_per_page,
      this.search,
      this.actionable_property_category
    );
  }

  private handleDashboardSummaryResponse(res: any): void {
    if (res?.status === 200 && res.data) {
      this.summaryData = res.data;
    }
  }

  private handleStatusResponse(res: any): void {
    if (res?.status === 200) {
      this.status = [{ id: '', name: 'Select status' }, ...(res.data || [])];
    }
  }

  private handlePropertiesResponse(res: any): void {
    if (res?.status === 200) {
      this.propertyData = res.data.results || [];
      this.totalItems = res.data.totalItems || 0;
      this.fromFilter = res.data.isFiltered || 0;
    }
  }

  private handleEoisResponse(res: any): void {
    if (res?.status === 200) {
      this.actionableEois = res.data.results || [];
      this.totalItems = res.data.totalItems || 0;
      this.fromFilter = res.data.isFiltered || 0;
    }
  }

  private handleNotificationResponse(res: any): void {
    if (res?.status === 200) {
      this.notificationService.setNotificationCount(res.data);
    }
  }

  resetFilters(): void {
    this.needAttention = undefined;
    this.sort = '';
    this.selected_status = '';
    this.actionable_property_category = '';
    this.search = '';
    this.reloadActiveTab();
  }

  navChange(event: any): void {
    this.active = event.nextId;
    this.resetFilters();
  }

  handleExpiration(expired: boolean): void {
    this.expired = expired;
  }

  changeSummaryPropertyType(ev: any): void {
    this.property_category = ev.target.value;
    this.getDashboardSummary();
  }

  changeSummaryDateDuration(ev: any): void {
    this.date_duration = ev.target.value;
    this.getDashboardSummary();
  }

  private getDashboardSummary(): void {
    this.commonSrvc.getDashboardSummary(this.property_category, this.date_duration)
      .subscribe({
        next: (res) => this.handleDashboardSummaryResponse(res),
        error: (err) => console.error(err),
      });
  }

  searchByText(): void {
    this.reloadActiveTab();
  }

  changeActionablePropertyType(ev: any): void {
    this.actionable_property_category = ev.target.value;
    this.reloadActiveTab();
  }

  onStatusChange(ev: any): void {
    this.reloadActiveTab();
  }

  findAttention(ev: any): void {
    this.needAttention = ev.target.checked ? 1 : '';
    this.reloadActiveTab();
  }

  onSorting(ev: any): void {
    this.reloadActiveTab();
  }

  loadPage(page: number): void {
    this.page = page;
    this.reloadActiveTab();
    window.scrollTo(0, 0);
  }

  viewProperty(property: any): void {
    this.commonSrvc.setInLocal('property_category', this.mapPropertyCategory(property.property_category));
    this.router.navigate(['/builder/view-property/'], {
      queryParams: {
        project_id: property.project_id,
        id: property.id,
        deviceType: 'web',
        e: this.loginUserDetails.encryptEmail,
        p: this.loginUserDetails.pin,
      },
    });
  }

  private reloadActiveTab(): void {
    if (this.active === 1) {
      this.getActionableProperties();
    } else if (this.active === 2) {
      this.getActionableEois();
    }
  }

  private mapPropertyCategory(category: string): number {
    return category === 'Residential' ? 1 : category === 'Commercial' ? 2 : 0;
  }

  private getActionableProperties(): void {
    this.getPropertiesObservable().subscribe({
      next: (res) => this.handlePropertiesResponse(res),
      error: (err) => console.error(err),
    });
  }

  private getActionableEois(): void {
    this.getEoisObservable().subscribe({
      next: (res) => this.handleEoisResponse(res),
      error: (err) => console.error(err),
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
}
