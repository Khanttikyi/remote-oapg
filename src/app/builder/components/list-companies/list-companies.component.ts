import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { CompanyService } from '../../services/company.service';

@Component({
  selector: 'app-list-companies',
  templateUrl: './list-companies.component.html',
  styleUrls: ['./list-companies.component.scss'],
})
export class ListCompaniesComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public LOGO_PATH = environment.COMPANY_LOGO_PATH;
  page: any = 1;
  search: any = '';
  companies: any = [];
  totalItems: any = 0;
  constructor(
    private router: Router,
    private companyService: CompanyService,
    public commonSrvc: CommonService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    forkJoin([
      this.companyService.listCompanies(
        this.page,
        6,
        encodeURIComponent(this.search)
      ),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe(([companyRes, notificationRes]) => {
        if (companyRes.status == 200 && companyRes.data) {
          this.companies = companyRes.data.results;
          this.totalItems = companyRes.data.totalItems;
        }
        if (notificationRes && notificationRes.status == 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
      });
  }

  getCompanies() {
    this.companyService
      .listCompanies(this.page, 6, encodeURIComponent(this.search))
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.companies = res.data.results;
            this.totalItems = res.data.totalItems;
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  loadPage(page: number) {
    this.page = page;
    this.getCompanies();
    window.scrollTo(0, 0);
  }
  searchByText() {
    this.getCompanies();
  }
}
