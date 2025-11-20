import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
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
  styleUrls: ['./lawyers.component.scss']
})
export class LawyersComponent implements OnInit {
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
    private route:ActivatedRoute,
    private lawyerService: LawyerService,
    private modalService: NgbModal,
    public commonSrvc: CommonService,
    private authSrvc: AuthService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData() {
    forkJoin([
      this.lawyerService.listLawyers(this.page, 10, encodeURIComponent(this.search)),
      this.commonSrvc.getNotificationCount(),
    ])
    .pipe(
      catchError(error => this.commonSrvc.handleError(error))
    )
    .subscribe(([lawyerRes, notificationRes]) => {
      this.handleLawyerResponse(lawyerRes);
      if (notificationRes && notificationRes.status === 200) {
        this.notificationService.setNotificationCount(notificationRes.data);
      }
    });
  }

  handleLawyerResponse(lawyerRes: any) {
    if (lawyerRes.status === 200 && lawyerRes.data) {
      this.totalItems = lawyerRes.data.totalItems;
      this.lawyers = lawyerRes.data.results;
      this.fromFilter = lawyerRes.data.fromFilter;
      this.totalLawyerCount = lawyerRes.data.totalLawyerCount;
      this.totalTrustedLawyerCount = lawyerRes.data.totalTrustLawyerCount;
      if (this.totalLawyerCount === 0 && this.totalTrustedLawyerCount > 0) {
        this.disableTabs = true;
        this.active = 3;
        this.getTrustedLawyers();
      } else {
        this.disableTabs = false;
        this.active = 1;
      }
    } else if (lawyerRes.status === 200 && !lawyerRes.data) {
      this.resetLawyerData();
    }
  }

  resetLawyerData() {
    this.totalItems = 0;
    this.lawyers = [];
  }

  navChange(event: any) {
    this.active = event.nextId;
    this.page = 1;
    this.search = '';
    this.totalItems = 0;
    this.fromFilter = 0;
    this.loadLawyersBasedOnTab();
  }

  navigateToAgentDetail(lawyerId: any) {
    this.router.navigate(['/builder/lawyer-detail/'],{queryParams:{lawyerId:this.commonSrvc.encryptQueryParams(lawyerId)}});
  }

  loadLawyersBasedOnTab() {
    if (this.active === 1) this.getLawyers();
    if (this.active === 2) this.getInvitedLawyers();
    if (this.active === 3) this.getTrustedLawyers();
  }

  getLawyers() {
    this.lawyerService.listLawyers(this.page, 10, encodeURIComponent(this.search))
      .subscribe({
        next:(res) => this.handleLawyerResponse(res), 
        error(err) {
          console.log(err);
        },
      });
  }

  getInvitedLawyers() {
    this.lawyerService.listInvitedLawyers(this.page, 10, encodeURIComponent(this.search))
      .subscribe({
        next:(res) => this.handleLawyerListResponse(res, 'invitedLawyers'), 
        error(err) {
          console.log(err);
        },
      });
  }

  getTrustedLawyers() {
    this.lawyerService.listTrustedLawyers(this.page, 10, encodeURIComponent(this.search))
      .subscribe({
        next:(res) => this.handleLawyerListResponse(res, 'trustedLawyers'), 
        error(err) {
          console.log(err)
        },
      });
  }

  handleLawyerListResponse(res: any, type: 'invitedLawyers' | 'trustedLawyers') {
    if (res.status === 200 && res.data) {
      this.totalItems = res.data.totalItems;
      this[type] = res.data.results;
      this.fromFilter = res.data.fromFilter;
    } else if (res.status === 200 && !res.data) {
      this.totalItems = 0;
      this[type] = [];
    }
  }

  loadPage(page: number) {
    this.page = page;
    window.scrollTo(0, 0);
    this.loadLawyersBasedOnTab();
  }

  searchByText() {
    this.loadLawyersBasedOnTab();
  }


  inviteLawyer() {
    const modalRef = this.modalService.open(InviteLawyerComponent, {
      backdrop: 'static',
      keyboard: false,
    });
    modalRef.result
      .then(result => {
        if (result && result.form) this.sendRequestToLawyer(result.form);
        if (result && result.addFromList){ this.active = 1; this.getLawyers(); };
      })
      .catch(() => console.log('Modal dismissed'));
  }

  sendRequestToLawyer(data: any) {
    this.lawyerService.inviteLawyer(data.email, data.name, data.phone)
      .subscribe({
        next:(res) => this.handleInviteLawyerResponse(res), 
        error(err) {
          console.log(err)
        },
      });
  }

  handleInviteLawyerResponse(res: any) {
    if (res.status === 200) {
      this.active = 2;
      this.getInvitedLawyers();
    } else if (res.status === 230) {
      this.util.showWarning(res.message);
    }
  }

  assignProperty(lawyerId: any) {
    const modalRef = this.modalService.open(AssignPropertyToLawyerComponent, {
      backdrop: 'static',
      keyboard: false,
    });
    modalRef.componentInstance.lawyer_id = lawyerId;
    modalRef.result
      .then(result => {
        if (result && result.length) this.assignPropertyToLawyer(lawyerId, result);
      })
      .catch(() => console.log('Modal dismissed'));
  }

  assignPropertyToLawyer(lawyerId: any, propertyIds: any) {
    this.commonSrvc.assignPropertyToLawyerAPI(lawyerId, propertyIds).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.getLawyers();
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  requestToContact(lawyerId: any) {
    this.router.navigate(['../request-to-contact-lawyer', lawyerId], { relativeTo: this.route });
  }

  navigateToLawyerDetail(lawyerId: any) {
    this.router.navigate(['/builder/lawyer-detail/'], {
      queryParams: { lawyerId: this.commonSrvc.encryptQueryParams(lawyerId) }
    });
  }

}
