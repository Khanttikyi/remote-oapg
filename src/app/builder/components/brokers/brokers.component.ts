import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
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
  styleUrls: ['./brokers.component.scss']
})
export class BrokersComponent implements OnInit, AfterViewInit {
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
    private route:ActivatedRoute,
    private brokerService: BrokerService,
    private modalService: NgbModal,
    public commonSrvc: CommonService,
    private authSrvc: AuthService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
    this.loadInitialData();
  }

  ngOnInit(): void {
    
  }

  ngAfterViewInit() {
  }

  private loadInitialData() {
    forkJoin([
      this.brokerService.listBrokers(this.page, 10, encodeURIComponent(this.search)),
      this.commonSrvc.getNotificationCount(),
    ])
    .pipe(catchError((error) => this.commonSrvc.handleError(error)))
    .subscribe(([brokerRes, notificationRes]) => {
      this.handleBrokerResponse(brokerRes);
      this.handleNotificationResponse(notificationRes);
    });
  }

  private handleBrokerResponse(brokerRes: any) {
    if (brokerRes.status === 200) {
      if (brokerRes.data) {
        this.totalItems = brokerRes.data.totalItems;
        this.brokers = brokerRes.data.results;
        this.fromFilter = brokerRes.data.fromFilter;
        this.totalBrokerCount = brokerRes.data.totalBrokerCount;
        this.totalTrustedBrokerCount = brokerRes.data.totalTrustBrokerCount;
        
        if (this.totalBrokerCount === 0 && this.totalTrustedBrokerCount > 0) {
          this.disableTabs = true;
          this.active = 3;
          this.getTrustedBrokers();
        } else {
          this.disableTabs = false;
          this.active = 1;
        }
      } else {
        this.resetBrokersData();
      }
    }
  }

  private handleNotificationResponse(notificationRes: any) {
    if (notificationRes && notificationRes.status === 200) {
      this.notificationService.setNotificationCount(notificationRes.data);
    }
  }

  private resetBrokersData() {
    this.totalItems = 0;
    this.brokers = [];
  }

  navChange(event: any) {
    this.active = event.nextId;
    this.page = 1;
    this.search = '';
    this.totalItems = 0;
    this.fromFilter = 0;

    switch (this.active) {
      case 1:
        this.getBrokers();
        break;
      case 2:
        this.getInvitedBrokers();
        break;
      case 3:
        this.getTrustedBrokers();
        break;
    }
  }

  navigateToAgentDetail(lawyerId: any) {
    this.router.navigate(['/builder/lawyer-detail/'],{queryParams:{lawyerId:this.commonSrvc.encryptQueryParams(lawyerId)}});
  }

  getBrokers() {
    this.brokerService.listBrokers(this.page, 10, encodeURIComponent(this.search)).subscribe({
      next: (res) => this.handleBrokerResponse(res),
      error: (err) => console.log(err),
    });
  }

  getInvitedBrokers() {
    this.brokerService.listInvitedBrokers(this.page, 10, encodeURIComponent(this.search)).subscribe({
      next: (res) => {
        if (res.status === 200) {
          if (res.data) {
            this.totalItems = res.data.totalItems;
            this.invitedBrokers = res.data.results;
            this.fromFilter = res.data.fromFilter;
          } else {
            this.resetBrokersData();
          }
        }
      },
      error: (err) => console.log(err),
    });
  }

  getTrustedBrokers() {
    this.brokerService.listTrustedBrokers(this.page, 10, encodeURIComponent(this.search)).subscribe({
      next: (res) => {
        if (res.status === 200) {
          if (res.data) {
            this.totalItems = res.data.totalItems;
            this.trustedBrokers = res.data.results;
            this.fromFilter = res.data.fromFilter;
          } else {
            this.resetBrokersData();
          }
        }
      },
      error: (err) => console.log(err),
    });
  }

  loadPage(page: number) {
    this.page = page;
    window.scrollTo(0, 0);

    switch (this.active) {
      case 1:
        this.getBrokers();
        break;
      case 2:
        this.getInvitedBrokers();
        break;
      case 3:
        this.getTrustedBrokers();
        break;
    }
  }

  searchByText() {
    switch (this.active) {
      case 1:
        this.getBrokers();
        break;
      case 2:
        this.getInvitedBrokers();
        break;
      case 3:
        this.getTrustedBrokers();
        break;
    }
  }

  inviteBroker() {
    const ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(InviteBrokerComponent, ngbModalOptions);

    modalRef.result
      .then((result: any) => {
        if (result && result.form) {
          this.sendRequestToBroker(result.form);
        }
        if (result && result.addFromList === true) {
          this.active = 1;
          this.getBrokers();
        }
      })
      .catch(() => console.log('cancelling'));
  }

  sendRequestToBroker(data: any) {
    this.brokerService.inviteBroker(data.email, data.name, data.phone).subscribe({
      next: (res) => {
        if (res.status === 200) {
          this.active = this.active === 1 ? 2 : this.active;
          this.disableTabs = this.active === 3 ? false : this.disableTabs;
          this.searchByText();
        } else if (res.status === 230) {
          this.util.showWarning(res.message);
        }
      },
      error: (err) => console.log(err),
    });
  }

  assignProperty(brokerId: any) {
    const ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(AssignPropertyToBrokerComponent, ngbModalOptions);
    modalRef.componentInstance.broker_id = brokerId;

    modalRef.result
      .then((result: any) => {
        if (result && result.length) {
          this.assignPropertyToBroker(brokerId, result);
        }
      })
      .catch(() => console.log('cancelling'));
  }

  assignPropertyToBroker(brokerId: any, propertyIds: any) {
    this.commonSrvc.assignPropertyToBrokerAPI(brokerId, propertyIds).subscribe({
      next: (res) => {
        if (res.status === 200) {
          this.getBrokers();
        }
      },
      error: (err) => console.log(err),
    });
  }

  requestToContact(brokerId: any) {
  this.router.navigate(['../request-to-contact-broker',brokerId],{relativeTo:this.route});
  }

  navigateToBrokerDetail(brokerId: any) {
    this.router.navigate(['/builder/broker-detail/'],{queryParams:{brokerId:this.commonSrvc.encryptQueryParams(brokerId)}});
  }
}
