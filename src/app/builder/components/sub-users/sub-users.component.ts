import { Component, OnInit } from '@angular/core';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { catchError, forkJoin, of } from 'rxjs';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { SubUserService } from '../../services/sub-user.service';
import { AddSubUserComponent } from '../add-sub-user/add-sub-user.component';

@Component({
  selector: 'app-sub-users',
  templateUrl: './sub-users.component.html',
  styleUrls: ['./sub-users.component.scss'],
})
export class SubUsersComponent implements OnInit {
  page: number = 1;
  record_per_page: number = 10;
  search: any = '';
  subusers: any = [];
  totalItems: any = 0;
  fromFilter: any = 0;
  constructor(
    private modalService: NgbModal,
    private subUserSrvc: SubUserService,
    public commonSrvc: CommonService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadInitialData();
  }

  private loadInitialData(): void {
    forkJoin([
      this.subUserSrvc.getSubUsers(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search)
      ),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([userRes, notificationRes]) => {
        this.handleUserResponse(userRes);
        this.handleNotificationResponse(notificationRes);
      });
  }

  private handleUserResponse(userRes: any): void {
    if (userRes.status === 200) {
      this.subusers = userRes.data.results;
      this.totalItems = userRes.data.totalItems;
      this.fromFilter = userRes.data.fromFilter;
    }
  }

  private handleNotificationResponse(notificationRes: any): void {
    if (notificationRes && notificationRes.status === 200) {
      this.notificationService.setNotificationCount(notificationRes.data);
    }
  }

  getSubUsers(): void {
    this.subUserSrvc
      .getSubUsers(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search)
      )
      .subscribe({
        next: (res) => this.handleUserResponse(res),
        error: (err) => console.error(err),
      });
  }

  inviteSubUser(): void {
    const ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      AddSubUserComponent,
      ngbModalOptions
    );

    modalRef.result
      .then((result) => {
        if (result) {
          this.sendRequestToSubUser(result);
        }
      })
      .catch(() => {
        console.log('Modal closed without action');
      });
  }

  sendRequestToSubUser(data: any): void {
    const requestData = {
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
    };

    this.subUserSrvc.inviteSubUser(requestData).subscribe({
      next: (res) => {
        if (res.status === 200) {
          this.getSubUsers();
        }
      },
      error: (err) => console.error(err),
    });
  }

  statusChange(event: any, id: any): void {
    const data = {
      status: event.target.checked ? 1 : 0,
      id: id,
    };

    this.subUserSrvc.activateDeactivateUser(data).subscribe({
      next: () => {},
      error: (err) => {
        console.error(err);
        event.target.checked = !event.target.checked;
      },
    });
  }

  loadPage(page: number): void {
    this.page = page;
    window.scrollTo(0, 0);
    this.getSubUsers();
  }

  searchByText(): void {
    this.getSubUsers();
  }
}
