import { Component } from '@angular/core';
import { CommonService, UtilService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';
import { FinanceService } from '../../services/finance.service';
import { Router } from '@angular/router';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { catchError, forkJoin, of } from 'rxjs';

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
  showFilter: boolean = false;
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
    private notificationService: NotificationService,
    private util: UtilService
  ) {}

  ngOnInit(): void {
    this.loadInitialData();
  }

  private loadInitialData(): void {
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
        if (financeListRes?.status === 200) {
          this.finances = financeListRes.data.results || [];
          this.totalItems = financeListRes.data.totalItems || 0;
        }
        if (notificationRes?.status === 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
      });
  }

  loadFinances() {
    this.financeService
      .getAppliedFinancesList(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.status
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.finances = res.data.results;
            this.totalItems = res.data.totalItems;
          } else if (res.status == 200 && !res.data) {
            this.totalItems = 0;
            this.finances = [];
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  public loadPage(page: number): void {
    this.page = page;
    window.scrollTo(0, 0);
    this.loadFinances();
  }

  public searchByText(): void {
    this.loadFinances();
  }

  public onStatusChange(): void {
    this.loadFinances();
  }

  public viewFinanceStatus(
    project_id: any,
    property_id: any,
    id: any,
    property_category: any
  ): void {
    this.commonSrvc.setInLocal('property_category', property_category);
    this.router.navigate([
      '/agent/applied-finance-status',
      project_id,
      property_id,
      id,
    ]);
  }
}
