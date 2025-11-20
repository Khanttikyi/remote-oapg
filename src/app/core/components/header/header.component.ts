import { AfterContentChecked, Component, Input } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmationDialogComponent } from 'src/app/shared/components/confirmation-dialog/confirmation-dialog.component';
import { CommonService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements AfterContentChecked {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  @Input() headerClass!: string;
  menutoggle: boolean = false;
  url: string = '';
  user: any = {};
  count:any = 0;
  constructor(
    public router: Router,
    private commonSrvc: CommonService,
    private modalService: NgbModal,
    private notificationService: NotificationService
  ) {
    this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationEnd) {
        this.url = event.url;
      }
    });
    this.notificationService.getNotificationCount().subscribe((count: any) => {
      console.log('count***', count);
      this.count = count;
    });
  }

  async ngAfterContentChecked() {
    this.commonSrvc.getUser().subscribe((data: any) => {
      this.user = data;
    });
  }

  navigateUser() {
    this.commonSrvc.navigateByRole(this.user.role_id);
  }

  logout() {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      ConfirmationDialogComponent,
      ngbModalOptions
    );
    modalRef.componentInstance.message =
      'Do you really want to logout from the app?';
    modalRef.result
      .then((result: any) => {
        if (result) {
          this.commonSrvc.logout();
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }

  navigateToSearchResult(property_category: any) {
    if (this.user.role_id == 2) {
      this.router.navigate(['/agent/search-result'], {
        queryParams: { property_category: property_category },
      });
    } else if (this.user.role_id == 3) {
      this.router.navigate(['/buyer/search-result'], {
        queryParams: { property_category: property_category },
      });
    }
  }
}
