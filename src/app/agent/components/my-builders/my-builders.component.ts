import { Component } from '@angular/core';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { catchError, forkJoin, of } from 'rxjs';
import { ConfirmationDialogComponent } from 'src/app/shared/components/confirmation-dialog/confirmation-dialog.component';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { BuilderService } from '../../services/builder.service';

@Component({
  selector: 'app-my-builders',
  templateUrl: './my-builders.component.html',
  styleUrls: ['./my-builders.component.scss'],
})
export class MyBuildersComponent {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  active: any = 1;
  page = 1;
  totalItems: any = 0;
  totalRequests: any = 0;
  builders: any = [];
  requests: any = [];
  search: string = '';
  fromFilter: any = 0;
  constructor(
    private builderService: BuilderService,
    public commonSrvc: CommonService,
    private modalService: NgbModal,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    this.loadInitialData();
  }

  private loadInitialData(): void {
    forkJoin([
      this.builderService.agentBuilders(
        this.page,
        10,
        encodeURIComponent(this.search)
      ),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([builderRes, notificationRes]) => {
        if (builderRes.status == 200 && builderRes.data) {
          this.totalItems = builderRes.data.response.totalItems;
          this.builders = builderRes.data.response.results;
          this.totalRequests = builderRes.data.requestCount;
        }
        if (notificationRes && notificationRes.status == 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
      });
  }

  navChange(event: any) {
    this.active = event.nextId;
    this.page = 1;
    this.search = '';
    if (this.active == 1) {
      this.getBuilders();
    }
    if (this.active == 2) {
      this.getBuilderRequests();
    }
  }

  getBuilders() {
    this.builderService
      .agentBuilders(this.page, 10, encodeURIComponent(this.search))
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.totalItems = res.data.response.totalItems;
            this.builders = res.data.response.results;
            this.totalRequests = res.data.requestCount;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  getBuilderRequests() {
    this.builderService
      .builderRequests(this.page, 10, encodeURIComponent(this.search))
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
      this.getBuilders();
    }
    if (this.active == 2) {
      this.getBuilderRequests();
    }
  }

  searchByText() {
    if (this.active == 1) {
      this.getBuilders();
    }
    if (this.active == 2) {
      this.getBuilderRequests();
    }
  }

  confirm(action: string, senderId: any): void {
    const ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(ConfirmationDialogComponent, ngbModalOptions);
    modalRef.componentInstance.message = action === 'accept'
      ? 'Do you really want to accept the request?'
      : 'Do you really want to reject the request?';

    modalRef.result
      .then((result: any) => {
        if (result) {
          this.acceptRejectRequest(senderId, action === 'accept' ? 1 : 2);
        }
      })
      .catch(() => console.log('Modal dismissed'));
  }

  acceptRejectRequest(sender_id: any, status: any) {
    this.builderService.acceptRejectRequest(sender_id, status).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.getBuilderRequests();
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }
}
