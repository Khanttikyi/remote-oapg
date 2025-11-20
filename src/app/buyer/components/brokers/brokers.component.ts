import { Component, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalOptions, NgbNav } from '@ng-bootstrap/ng-bootstrap';
import { catchError, forkJoin, of } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { AssignPropertyToBrokerComponent } from 'src/app/shared/components/assign-property-to-broker/assign-property-to-broker.component';
import { InviteBrokerComponent } from 'src/app/shared/components/invite-broker/invite-broker.component';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { BrokerService } from '../../services/broker.service';

@Component({
  selector: 'app-brokers',
  templateUrl: './brokers.component.html',
  styleUrls: ['./brokers.component.scss'],
})
export class BrokersComponent {
  @ViewChild('nav', { static: false }) nav!: NgbNav;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  active: any = 1;
  page = 1;
  totalItems: any = 0;
  brokers: any = [];
  invitedBrokers: any = [];
  trustedBrokers: any = [];
  search: string = '';
  fromFilter: any = 0;
  loginUserDetails: any;
  totalBrokerCount: any = 0;
  totalTrustedBrokerCount: any = 0;
  disableTabs: boolean = false;
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private brokerService: BrokerService,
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
    this.loadBrokers();
    this.notificationService
      .getNotificationCount()
      .subscribe((notificationRes) => {
        if (notificationRes.status == 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
      });
  }

  navChange(event: any) {
    this.active = event.nextId;
    this.page = 1;
    this.search = '';
    this.totalItems = 0;
    this.fromFilter = 0;
    if (this.active == 1) {
      this.loadBrokers();
    }
    if (this.active == 2) {
      this.loadInvitedBrokers();
    }
    if (this.active == 3) {
      this.loadTrustedBrokers();
    }
  }

  navigateToAgentDetail(lawyerId: any) {
    this.router.navigate(['/buyer/lawyer-detail/'], {
      queryParams: { lawyerId: this.commonSrvc.encryptQueryParams(lawyerId) },
    });
  }

  loadBrokers(): void {
    this.brokerService
      .listBrokers(this.page, 10, encodeURIComponent(this.search))
      .pipe(
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe((brokerListRes) => {
        if (brokerListRes.status == 200) {
          this.totalItems = brokerListRes.data.totalItems;
          this.brokers = brokerListRes.data.results;
          this.fromFilter = brokerListRes.data.fromFilter;
          this.totalBrokerCount = brokerListRes.data.totalBrokerCount;
          this.totalTrustedBrokerCount =
            brokerListRes.data.totalTrustBrokerCount;

          if (this.totalBrokerCount == 0 && this.totalTrustedBrokerCount > 0) {
            this.disableTabs = true;
            this.active = 3;
            this.loadTrustedBrokers();
          } else {
            this.disableTabs = false;
            this.active = 1;
          }
        } else {
          this.totalItems = 0;
          this.brokers = [];
        }
      });
  }

  loadInvitedBrokers(): void {
    this.brokerService
      .listInvitedBrokers(this.page, 10, encodeURIComponent(this.search))
      .subscribe((res) => {
        if (res.status == 200) {
          this.totalItems = res.data.totalItems;
          this.invitedBrokers = res.data.results;
          this.fromFilter = res.data.fromFilter;
        } else {
          this.totalItems = 0;
          this.invitedBrokers = [];
        }
      });
  }

  loadTrustedBrokers(): void {
    this.brokerService
      .listTrustedBrokers(this.page, 10, encodeURIComponent(this.search))
      .subscribe((res) => {
        if (res.status == 200) {
          this.totalItems = res.data.totalItems;
          this.trustedBrokers = res.data.results;
          this.fromFilter = res.data.fromFilter;
        } else {
          this.totalItems = 0;
          this.trustedBrokers = [];
        }
      });
  }

  loadPage(page: number): void {
    this.page = page;
    window.scrollTo(0, 0);

    if (this.active == 1) {
      this.loadBrokers();
    }
    if (this.active == 2) {
      this.loadInvitedBrokers();
    }
    if (this.active == 3) {
      this.loadTrustedBrokers();
    }
  }

  searchByText(): void {
    if (this.active == 1) {
      this.loadBrokers();
    }
    if (this.active == 2) {
      this.loadInvitedBrokers();
    }
    if (this.active == 3) {
      this.loadTrustedBrokers();
    }
  }

  inviteBroker(): void {
    const modalRef = this.modalService.open(InviteBrokerComponent, {
      backdrop: 'static',
      keyboard: false,
    });

    modalRef.result
      .then((result: any) => {
        if (result && result.form) {
          this.sendRequestToBroker(result.form);
        }
        if (result && result.addFromList == true) {
          this.active = 1;
          this.loadBrokers();
        }
      })
      .catch((result) => {
        console.log('Modal closed with error:', result);
      });
  }

  sendRequestToBroker(data: any): void {
    this.brokerService
      .inviteBroker(data.email, data.name, data.phone)
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            if (this.active == 1) {
              this.active = 2;
              this.loadInvitedBrokers();
            } else if (this.active == 3) {
              this.disableTabs = false;
              this.active = 2;
              this.loadInvitedBrokers();
            }
          } else if (res.status == 230) {
            this.util.showWarning(res.message);
          }
        },
        error(err) {
          console.log(err);
        },
      });
  }

  assignProperty(brokerId: any): void {
    const modalRef = this.modalService.open(AssignPropertyToBrokerComponent, {
      backdrop: 'static',
      keyboard: false,
    });
    modalRef.componentInstance.broker_id = brokerId;
    modalRef.componentInstance.from_buyer = true;

    modalRef.result
      .then((result: any) => {
        if (result && result.length) {
          this.assignPropertyToBroker(brokerId, result);
        }
      })
      .catch(() => {
        console.log('Assign property modal dismissed');
      });
  }

  assignPropertyToBroker(brokerId: any, propertyIds: any): void {
    this.commonSrvc.assignPropertyToBrokerAPI(brokerId, propertyIds).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.loadBrokers();
        }
      },
      error(err) {
        console.error('Error assigning property to broker:', err);
      },
    });
  }

  requestToContact(brokerId: any) {
    this.router.navigate(['../request-broker-to-contact', brokerId], {
      relativeTo: this.route,
    });
  }

  navigateToBrokerDetail(brokerId: any) {
    this.router.navigate(['/buyer/broker-detail/'], {
      queryParams: { brokerId: this.commonSrvc.encryptQueryParams(brokerId) },
    });
  }
}
