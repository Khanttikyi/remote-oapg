import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalOptions, NgbNav } from '@ng-bootstrap/ng-bootstrap';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { catchError, forkJoin, of } from 'rxjs';
import { AgentService } from 'src/app/buyer/services/agent.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { WriteReviewComponent } from 'src/app/shared/components/write-review/write-review.component';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-view-agent-properties',
  templateUrl: './view-agent-properties.component.html',
  styleUrls: ['./view-agent-properties.component.scss'],
})
export class ViewAgentPropertiesComponent implements OnInit {
  @ViewChild('nav') nav!: NgbNav;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  showFilter:boolean = false;
  agentProfileData: any;
  properties: any = [];
  page: number = 1;
  record_per_page: number = 6;
  totalItems: any = 0;
  search: string = '';
  active: any = 1;
  agentId: any;
  excludeSold: any = 0;
  propertiesInnerConfig: OwlOptions = {
    autoplay: true,
    loop: true,
    mouseDrag: false,
    touchDrag: false,
    pullDrag: false,
    dots: true,
    navSpeed: 700,
    responsive: {
      0: {
        items: 1,
      },
      400: {
        items: 1,
      },
      740: {
        items: 1,
      },
      940: {
        items: 1,
      },
    },
    nav: true,
  };
  property_category: any = '1';
  loginUserDetails: any = this.authSrvc.getFromLocal('currentUser');
  review_rating_page = 1;
  review_rating_record_per_page = 10;
  review_rating_totalItems: any = 0;
  review_rating: any = [];
  statusMaster: any = [];
  status: any = '';
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public commonSrvc: CommonService,
    private authSrvc: AuthService,
    private agentSrvc: AgentService,
    public notificationSrvc: NotificationService,
    private modalService: NgbModal,
    private util: UtilService,
  ) {}

  ngOnInit(): void {
    const roles = this.route.snapshot.data['roles'] as Array<string>;
    if (this.loginUserDetails) {
      if (
        this.route.snapshot.data['roles'] &&
        this.route.snapshot.data['roles'].indexOf(
          this.loginUserDetails.role_id
        ) === -1
      ) {
        this.router.navigate(['/']);
      }
    }
    this.route.queryParams.subscribe((params) => {
      if (params && params['agentId']) {
        this.agentId = params['agentId'];
        this.agentId = this.commonSrvc.decryptQueryParams(this.agentId);
      }
    });
    if (this.loginUserDetails) {
      forkJoin([
        this.agentSrvc
        .getBuyerAgentDetail(
          this.page,
          this.record_per_page,
          encodeURIComponent(this.search),
          this.property_category,
          this.excludeSold,
          this.agentId
        ),
        this.commonSrvc
        .getUserRatingsAndReviews(
          this.review_rating_page,
          this.review_rating_record_per_page,
          this.agentId,
        ),
        this.commonSrvc.getNotificationCount(),
      ])
        .pipe(
          catchError((error) => {
            // Handle error, e.g., hide loader
            console.error('Error in one of the requests:', error);
            // You can return an observable here, like throwError() to propagate the error
            this.util.hideSpinner();
            return of([]);
          })
        )
        .subscribe(([agentRes, reviewRes, notificationRes]) => {
          if (agentRes.status == 200 && agentRes.data) {
            this.properties = agentRes.data.assignedProperties.results;
            this.totalItems = agentRes.data.assignedProperties.totalItems;
            this.agentProfileData = agentRes.data.personalDetail;
          }
          if (reviewRes.status == 200 && reviewRes.data) {
            this.review_rating = this.review_rating.concat(reviewRes.data.results);
            this.review_rating_totalItems = reviewRes.data.totalItems;
          }
          if (notificationRes && notificationRes.status == 200) {
            this.notificationSrvc.setNotificationCount(
              notificationRes.data
            );
          }
        });
    } else {
      forkJoin([
        this.agentSrvc
        .getGuestAgentDetail(
          this.page,
          this.record_per_page,
          encodeURIComponent(this.search),
          this.property_category,
          this.excludeSold,
          this.agentId,
          this.status
        ),
        this.commonSrvc
        .getUserRatingsAndReviewsByGuest(
          this.review_rating_page,
          this.review_rating_record_per_page,
          this.agentId,
        ),
        this.commonSrvc.getPropertyStatusListGuest()
      ])
        .pipe(
          catchError((error) => {
            // Handle error, e.g., hide loader
            console.error('Error in one of the requests:', error);
            // You can return an observable here, like throwError() to propagate the error
            this.util.hideSpinner();
            return of([]);
          })
        )
        .subscribe(([agentRes, reviewRes, statusRes]) => {
          if (agentRes.status == 200 && agentRes.data) {
            this.properties = agentRes.data.assignedProperties.results;
            this.totalItems = agentRes.data.assignedProperties.totalItems;
            this.agentProfileData = agentRes.data.personalDetail;
          }
          if (reviewRes.status == 200 && reviewRes.data) {
            this.review_rating = this.review_rating.concat(reviewRes.data.results);
            this.review_rating_totalItems = reviewRes.data.totalItems;
          }
          if (statusRes && statusRes.status == 200) {
            this.statusMaster = statusRes.data;
            this.statusMaster.unshift({ id: '', name: 'All' });
          }
        });
    }
  }

  getAgentReviewAndRating() {
    this.commonSrvc
      .getUserRatingsAndReviews(
        this.review_rating_page,
        this.review_rating_record_per_page,
        this.agentId,
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.review_rating = this.review_rating.concat(res.data.results);
            this.review_rating_totalItems = res.data.totalItems;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  getGuestAgentReviewAndRating() {
    this.commonSrvc
      .getUserRatingsAndReviewsByGuest(
        this.review_rating_page,
        this.review_rating_record_per_page,
        this.agentId,
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.review_rating = this.review_rating.concat(res.data.results);
            this.review_rating_totalItems = res.data.totalItems;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  loadMore() {
    this.review_rating_page++;
    if (this.loginUserDetails) {
    this.getAgentReviewAndRating();
    } else {
    this.getGuestAgentReviewAndRating();
    }
  }
  navigateToPropertyDetail(project_id: any, property_id: any, property_category:any=1) {
    this.commonSrvc.setInLocal('property_category', property_category);
    if (this.loginUserDetails) {
      this.router.navigate(['/buyer/view-property/'], {
        queryParams: {
          project_id: project_id,
          id: property_id,
        },
      });
    } else {
      this.router.navigate(['/guest/view-property/'], {
        queryParams: {
          project_id: project_id,
          id: property_id,
        },
      });
    }
  }

  onCategoryChange(ev: any) {
    if (this.loginUserDetails) {
      this.getBuyerAgentDetail();
    } else {
      this.getGuestAgentDetail();
    }
  }
  onStatusChange(ev: any) {
    this.status = ev.target.value;
    if (this.loginUserDetails) {
      this.getBuyerAgentDetail();
    } else {
      this.getGuestAgentDetail();
    }
  }
  navChange(event: any) {
    this.active = event.nextId;
    if (this.active == 1) {
    }
  }
  getGuestAgentDetail() {
    this.agentSrvc
      .getGuestAgentDetail(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.property_category,
        this.excludeSold,
        this.agentId,
        this.status
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.properties = res.data.assignedProperties.results;
            this.totalItems = res.data.assignedProperties.totalItems;
            this.agentProfileData = res.data.personalDetail;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  getBuyerAgentDetail() {
    this.agentSrvc
      .getBuyerAgentDetail(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.property_category,
        this.excludeSold,
        this.agentId
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.properties = res.data.assignedProperties.results;
            this.totalItems = res.data.assignedProperties.totalItems;
            this.agentProfileData = res.data.personalDetail;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  loadPage(page: number) {
    this.page = page;
    if (this.loginUserDetails) {
      this.getBuyerAgentDetail();
    } else {
      this.getGuestAgentDetail();
    }
    document.getElementById('assign-property')!.scrollIntoView();
  }

  searchByText() {
    if (this.loginUserDetails) {
      this.getBuyerAgentDetail();
    } else {
      this.getGuestAgentDetail();
    }
  }

  callAgent() {
    this.commonSrvc
      .call({
        user_id: this.agentProfileData.id,
        name:
          this.agentProfileData.first_name +
          '' +
          this.agentProfileData.last_name,
        isAudio: 1,
      })
      .subscribe({
        next: (res) => {
          console.log(res);
          if (res.status == 200) {
            let data = {
              payload: {
                token: res.data.token,
                channelName: res.data.channelName,
              },
            };
            this.notificationSrvc.callData = data;
            console.log('service call data*****',this.notificationSrvc.callData);
            this.notificationSrvc.playDialTone();
            this.router.navigate(['/call',1]);
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  writeReview() {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      WriteReviewComponent,
      ngbModalOptions
    );
    modalRef.result
      .then((result: any) => {
        if (result) {
          let data = {
            review_for: this.agentId,
            review_by: this.loginUserDetails.id,
            ratings: result.ratings,
            review: result.review,
          };
          this.commonSrvc.writeReview(data).subscribe({
            next: (res) => {
              if (res.status == 200) {
                this.review_rating = [];
                this.review_rating_page = 1;
                this.getAgentReviewAndRating();
              }
            },
            error: (err) => {
              console.log(err);
            },
          });
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }
  navigateToReviewRating(){
    document.getElementById('reviews_ratings')!.scrollIntoView();
  }
}
