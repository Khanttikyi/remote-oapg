import { Component, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalOptions, NgbNav } from '@ng-bootstrap/ng-bootstrap';
import { catchError, forkJoin, of } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { AssignPropertyToLawyerComponent } from 'src/app/shared/components/assign-property-to-lawyer/assign-property-to-lawyer.component';
import { InviteLawyerComponent } from 'src/app/shared/components/invite-lawyer/invite-lawyer.component';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { LawyerService } from '../../services/lawyer.service';

@Component({
  selector: 'app-lawyers',
  templateUrl: './lawyers.component.html',
  styleUrls: ['./lawyers.component.scss'],
})
export class LawyersComponent {
  @ViewChild('nav', { static: false }) nav!: NgbNav;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  active: any = 1;
  page = 1;
  totalItems: any = 0;
  lawyers: any = [];
  invitedLawyers: any = [];
  trustedLawyers: any = [];
  search: string = '';
  fromFilter: any = 0;
  loginUserDetails: any;
  totalLawyerCount: any = 0;
  totalTrustedLawyerCount: any = 0;
  disableTabs: boolean = false;
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private lawyerService: LawyerService,
    private modalService: NgbModal,
    public commonSrvc: CommonService,
    private authSrvc: AuthService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
    this.fetchInitialData();
  }

  fetchInitialData(): void {
    forkJoin([
      this.lawyerService.listLawyers(
        this.page,
        10,
        encodeURIComponent(this.search)
      ),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([lawyerListRes, notificationRes]) => {
        if (lawyerListRes.status == 200 && lawyerListRes.data) {
          this.totalItems = lawyerListRes.data.totalItems;
          this.lawyers = lawyerListRes.data.results;
          this.fromFilter = lawyerListRes.data.fromFilter;
          this.totalLawyerCount = lawyerListRes.data.totalLawyerCount;
          this.totalTrustedLawyerCount =
            lawyerListRes.data.totalTrustLawyerCount;
          if (this.totalLawyerCount == 0 && this.totalTrustedLawyerCount > 0) {
            this.disableTabs = true;
            this.active = 3;
            this.fetchTrustedLawyers();
          } else {
            this.disableTabs = false;
            this.active = 1;
          }
        } else if (lawyerListRes.status == 200 && !lawyerListRes.data) {
          this.totalItems = 0;
          this.lawyers = [];
        }
        if (notificationRes.status == 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
      });
  }

  ngOnInit(): void {}

  navChange(event: any): void {
    this.active = event.nextId;
    this.page = 1;
    this.search = '';
    this.totalItems = 0;
    this.fromFilter = 0;
    switch (this.active) {
      case 1:
        this.fetchLawyers();
        break;
      case 2:
        this.fetchInvitedLawyers();
        break;
      case 3:
        this.fetchTrustedLawyers();
        break;
    }
  }

  fetchLawyers(): void {
    this.lawyerService
      .listLawyers(this.page, 10, encodeURIComponent(this.search))
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.totalItems = res.data.totalItems;
            this.lawyers = res.data.results;
            this.fromFilter = res.data.fromFilter;
            this.totalLawyerCount = res.data.totalLawyerCount;
            this.totalTrustedLawyerCount = res.data.totalTrustLawyerCount;
            if (
              this.totalLawyerCount == 0 &&
              this.totalTrustedLawyerCount > 0
            ) {
              this.disableTabs = true;
              this.active = 3;
              this.fetchTrustedLawyers();
            } else {
              this.disableTabs = false;
              this.active = 1;
            }
          } else if (res.status == 200 && !res.data) {
            this.totalItems = 0;
            this.lawyers = [];
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  fetchInvitedLawyers(): void {
    this.lawyerService
      .listInvitedLawyers(this.page, 10, encodeURIComponent(this.search))
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.totalItems = res.data.totalItems;
            this.invitedLawyers = res.data.results;
            this.fromFilter = res.data.fromFilter;
          } else if (res.status == 200 && !res.data) {
            this.totalItems = 0;
            this.invitedLawyers = [];
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  fetchTrustedLawyers(): void {
    this.lawyerService
      .listTrustedLawyers(this.page, 10, encodeURIComponent(this.search))
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.totalItems = res.data.totalItems;
            this.trustedLawyers = res.data.results;
            this.fromFilter = res.data.fromFilter;
          } else if (res.status == 200 && !res.data) {
            this.totalItems = 0;
            this.trustedLawyers = [];
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  loadPage(page: number): void {
    this.page = page;
    window.scrollTo(0, 0);
    switch (this.active) {
      case 1:
        this.fetchLawyers();
        break;
      case 2:
        this.fetchInvitedLawyers();
        break;
      case 3:
        this.fetchTrustedLawyers();
        break;
    }
  }

  searchByText(): void {
    switch (this.active) {
      case 1:
        this.fetchLawyers();
        break;
      case 2:
        this.fetchInvitedLawyers();
        break;
      case 3:
        this.fetchTrustedLawyers();
        break;
    }
  }

  inviteLawyer(): void {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      InviteLawyerComponent,
      ngbModalOptions
    );
    modalRef.result
      .then((result: any) => {
        if (result && result.form) {
          this.sendRequestToLawyer(result.form);
        }
        if (result && result.addFromList == true) {
          this.active = 1;
          this.fetchLawyers();
        }
      })
      .catch(() => {
        console.log('Modal dismissed');
      });
  }

  sendRequestToLawyer(data: any, direct = false): void {
    this.lawyerService
      .inviteLawyer(data.email, data.name, data.phone)
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            if (this.active == 1) {
              this.active = 2;
              this.fetchInvitedLawyers();
            } else if (this.active == 3) {
              this.disableTabs = false;
              this.active = 2;
              this.fetchInvitedLawyers();
            }
          } else if (res.status == 230) {
            this.util.showWarning(res.message);
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  assignProperty(lawyerId: any): void {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      AssignPropertyToLawyerComponent,
      ngbModalOptions
    );
    modalRef.componentInstance.lawyer_id = lawyerId;
    modalRef.componentInstance.from_buyer = true;
    modalRef.result
      .then((result: any) => {
        if (result && result.length) {
          this.assignPropertyToLawyer(lawyerId, result);
        }
      })
      .catch(() => {
        console.log('Modal dismissed');
      });
  }

  assignPropertyToLawyer(lawyerId: any, propertyIds: any): void {
    this.commonSrvc.assignPropertyToLawyerAPI(lawyerId, propertyIds).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.fetchLawyers();
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  requestToContact(lawyerId: any) {
    this.router.navigate(['../request-to-contact', lawyerId], {
      relativeTo: this.route,
    });
  }

  navigateToLawyerDetail(lawyerId: any) {
    this.router.navigate(['/buyer/lawyer-detail/'], {
      queryParams: { lawyerId: this.commonSrvc.encryptQueryParams(lawyerId) },
    });
  }
}
