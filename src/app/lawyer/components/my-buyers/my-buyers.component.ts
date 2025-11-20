import { Component, OnInit } from '@angular/core';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { catchError, forkJoin, of } from 'rxjs';
import { ConfirmationDialogComponent } from 'src/app/shared/components/confirmation-dialog/confirmation-dialog.component';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { BuyerService } from '../../services/buyer.service';

@Component({
  selector: 'app-my-buyers',
  templateUrl: './my-buyers.component.html',
  styleUrls: ['./my-buyers.component.scss'],
})
export class MyBuyersComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  active: any = 1;
  page = 1;
  totalItems: any = 0;
  totalRequests: any = 0;
  buyers: any = [];
  requests: any = [];
  search: string = '';
  fromFilter: any = 0;
  constructor(
    private buyerService: BuyerService,
    public commonSrvc: CommonService,
    private modalService: NgbModal,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    forkJoin([
      this.buyerService
      .lawyerBuyers(this.page, 10, encodeURIComponent(this.search)),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe(([buyerRes, notificationRes]) => {
        if (buyerRes.status == 200 && buyerRes.data) {
          this.totalItems = buyerRes.data.response.totalItems;
          this.buyers = buyerRes.data.response.results;
          this.totalRequests = buyerRes.data.requestCount;
        }
        if (notificationRes && notificationRes.status == 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
      });
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData(): void {
    forkJoin([
      this.buyerService.lawyerBuyers(this.page, 10, encodeURIComponent(this.search)),
      this.commonSrvc.getNotificationCount(),
    ])
    .pipe(
      catchError((error) => this.commonSrvc.handleError(error))
    )
    .subscribe(([buyerRes, notificationRes]) => {
      if (buyerRes?.status === 200 && buyerRes.data) {
        this.totalItems = buyerRes.data.response.totalItems;
        this.buyers = buyerRes.data.response.results;
        this.totalRequests = buyerRes.data.requestCount;
      }
      if (notificationRes?.status === 200) {
        this.notificationService.setNotificationCount(notificationRes.data);
      }
    });
  }

  navChange(event: any) {
    this.active = event.nextId;
    this.page = 1;
    this.search = '';
    if (this.active == 1) {
      this.getBuyers();
    }
    if (this.active == 2) {
      this.getBuyerRequests();
    }
  }

  getBuyers() {
    this.buyerService
      .lawyerBuyers(this.page, 10, encodeURIComponent(this.search))
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.totalItems = res.data.response.totalItems;
            this.buyers = res.data.response.results;
            this.totalRequests = res.data.requestCount;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  getBuyerRequests() {
    this.buyerService
      .buyerRequests(this.page, 10, encodeURIComponent(this.search))
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.totalRequests = res.data.totalItems;
            this.requests = res.data.results;
          } else if (res.status == 200 && !res.data) {
            this.totalRequests = 0;
            this.requests = [];
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  loadPage(page: number) {
    this.page = page;
    window.scrollTo(0, 0);
    if (this.active == 1) {
      this.getBuyers();
    }
    if (this.active == 2) {
      this.getBuyerRequests();
    }
  }

  searchByText() {
    if (this.active == 1) {
      this.getBuyers();
    }
    if (this.active == 2) {
      this.getBuyerRequests();
    }
  }

  confirm(action: string, sender_id: any): void {
    const ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(ConfirmationDialogComponent, ngbModalOptions);
    modalRef.componentInstance.message = `Do you really want to ${action} the request?`;

    modalRef.result
    .then((result) => {
      if (result) {
        this.acceptRejectRequest(sender_id, action === 'accept' ? 1 : 2);
      }
    })
    .catch(() => console.log('Cancelling'));
  }

  acceptRejectRequest(sender_id: any, status: any): void {
    this.buyerService.acceptRejectRequest(sender_id, status)
    .subscribe({
      next: (res) => {
        if (res.status === 200) {
          this.getBuyerRequests();
        }
      },
      error: (err) => console.error(err),
    });
  }
}
