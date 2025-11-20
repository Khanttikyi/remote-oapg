import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { FinanceService } from '../../services/finance.service';

@Component({
  selector: 'app-finance-applications',
  templateUrl: './finance-applications.component.html',
  styleUrls: ['./finance-applications.component.scss'],
})
export class FinanceApplicationsComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  showFilter:boolean = false;
  totalItems: any;
  page: number = 1;
  search: string = '';
  status: any = '';
  record_per_page: number = 10;
  financeApplications: any = [];
  filterProjects: any = [];
  project_id: any = '';
  constructor(
    private financeSrvc: FinanceService,
    public commonSrvc: CommonService,
    private router: Router,
    private util: UtilService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    forkJoin([
      this.financeSrvc.getFinanceApplications(this.page, this.record_per_page, encodeURIComponent(this.search), this.status, this.project_id),
      this.commonSrvc.getProjectFilter(0),
      this.commonSrvc.getNotificationCount()
    ])
    .pipe(
      catchError(error => this.commonSrvc.handleError(error))
    )
    .subscribe(([financeRes, projectRes, notificationRes]) => {
      this.handleFinanceApplicationsResponse(financeRes);
      this.handleProjectResponse(projectRes);
      this.handleNotificationResponse(notificationRes);
    });
  }

  handleFinanceApplicationsResponse(res: any): void {
    if (res.status === 200) {
      this.financeApplications = res.data.results || [];
      this.totalItems = res.data.totalItems || 0;
    } else {
      this.financeApplications = [];
      this.totalItems = 0;
    }
  }

  handleProjectResponse(res: any): void {
    if (res.status === 200) {
      this.filterProjects = res.data || [];
      this.filterProjects.unshift({ id: '', name: 'Select project' });
    }
  }

  handleNotificationResponse(res: any): void {
    if (res.status === 200) {
      this.notificationService.setNotificationCount(res.data);
    }
  }

  loadPage(page: number): void {
    this.page = page;
    window.scrollTo(0, 0);
    this.getAppliedFinanceList();
  }

  searchByText(): void {
    this.getAppliedFinanceList();
  }

  onStatusChange(): void {
    this.getAppliedFinanceList();
  }

  onProjectChange(ev: any): void {
    this.getAppliedFinanceList();
  }

  getAppliedFinanceList(): void {
    this.financeSrvc.getFinanceApplications(this.page, this.record_per_page, encodeURIComponent(this.search), this.status, this.project_id)
      .subscribe({
        next: res => this.handleFinanceApplicationsResponse(res),
        error: err => console.error(err)
      });
  }

  viewFinanceStatus(project_id: any, property_id: any, id: any, property_category: any): void {
    this.commonSrvc.setInLocal('property_category', property_category);
    this.router.navigate(['/broker/finance-status', project_id, property_id, id]);
  }
}
