import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { FinanceService } from '../../services/finance.service';

@Component({
  selector: 'app-applied-finance-list',
  templateUrl: './applied-finance-list.component.html',
  styleUrls: ['./applied-finance-list.component.scss'],
})
export class AppliedFinanceListComponent {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public MEDIA_BUCKET_DOCUSIGN = environment.MEDIA_BUCKET_DOCUSIGN;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  showFilter:boolean = false;
  finances: any = [];
  totalItems: any;
  page: number = 1;
  search: string = '';
  status: any = '';
  record_per_page: number = 10;
  constructor(
    private financeService: FinanceService,
    public commonSrvc: CommonService,
    private router: Router,
    private util: UtilService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData(): void {
    forkJoin([
      this.financeService.getAppliedFinancesList(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.status
      ),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe(([financeListRes, notificationRes]) => {
        this.handleFinanceListResponse(financeListRes);
        this.handleNotificationResponse(notificationRes);
      });
  }

  private handleFinanceListResponse(res: any): void {
    if (res.status === 200) {
      this.finances = res.data.results || [];
      this.totalItems = res.data.totalItems || 0;
    } else {
      this.finances = [];
      this.totalItems = 0;
    }
  }

  private handleNotificationResponse(res: any): void {
    if (res.status === 200) {
      this.notificationService.setNotificationCount(res.data);
    }
  }

  getAppliedFinanceList(): void {
    this.financeService
      .getAppliedFinancesList(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.status
      )
      .pipe(
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe((res) => this.handleFinanceListResponse(res));
  }

  loadPage(page: number) {
    this.page = page;
    window.scrollTo(0, 0);
    this.getAppliedFinanceList();
  }

  searchByText() {
    this.getAppliedFinanceList();
  }

  onStatusChange() {
    this.getAppliedFinanceList();
  }

  viewFinanceStatus(
    project_id: any,
    property_id: any,
    id: any,
    property_category: any
  ) {
    this.commonSrvc.setInLocal('property_category', property_category);
    this.router.navigate([
      '/buyer/applied-finance-status',
      project_id,
      property_id,
      id,
    ]);
  }
}
