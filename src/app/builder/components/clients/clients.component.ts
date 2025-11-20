import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { ClientService } from '../../services/client.service';

@Component({
  selector: 'app-clients',
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.scss'],
})
export class ClientsComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  page: any = 1;
  record_per_page: any = 10;
  search: any = '';
  totalItems: any = 0;
  clients: any = [];
  fromFilter: any = 0;
  loginUserDetails:any = this.authSrvc.getFromLocal('currentUser');
  constructor(
    private clientSrvc: ClientService,
    private authSrvc: AuthService,
    private router: Router,
    public commonSrvc: CommonService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    forkJoin([
      this.clientSrvc
      .getClients(this.page, this.record_per_page, encodeURIComponent(this.search)),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe(([clientRes, notificationRes]) => {
        if (clientRes.status == 200) {
          this.clients = clientRes.data.results;
          this.totalItems = clientRes.data.totalItems;
          this.fromFilter = clientRes.data.fromFilter;
        }
        if (notificationRes && notificationRes.status == 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
      });
  }

  getClients() {
    this.clientSrvc
      .getClients(this.page, this.record_per_page, encodeURIComponent(this.search))
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.clients = res.data.results;
            this.totalItems = res.data.totalItems;
            this.fromFilter = res.data.fromFilter;
          }
        },
        error(err) {
          console.log(err);
        },
      });
  }

  loadPage(page: number) {
    this.page = page;
    window.scrollTo(0, 0);
    this.getClients();
  }

  searchByText() {
    this.getClients();
  }

  viewProperty(property:any) {
    this.commonSrvc.setInLocal('property_category',property.property_category);
    this.router.navigate(['/builder/view-property/'], {
      queryParams: {
        project_id: property.project_id,
        id: property.property_id,
        deviceType: 'web',
        e: this.loginUserDetails.encryptEmail,
        p: this.loginUserDetails.pin,
      },
    });
  }


}
