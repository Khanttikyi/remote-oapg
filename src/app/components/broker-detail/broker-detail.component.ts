import { Component, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalOptions, NgbNav } from '@ng-bootstrap/ng-bootstrap';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { AuthService } from 'src/app/core/services/auth.service';
import { AssignPropertyToBrokerComponent } from 'src/app/shared/components/assign-property-to-broker/assign-property-to-broker.component';
import { CommonService, UtilService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';
import { WriteReviewComponent } from 'src/app/shared/components/write-review/write-review.component';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { catchError, forkJoin, of } from 'rxjs';

@Component({
  selector: 'app-broker-detail',
  templateUrl: './broker-detail.component.html',
  styleUrls: ['./broker-detail.component.scss'],
})
export class BrokerDetailComponent {
  @ViewChild('nav') nav!: NgbNav;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  showFilter:boolean = false;
  brokerProfileData: any;
  properties: any = [];
  page = 1;
  record_per_page = 6;
  totalItems: any = 0;
  search: string = '';
  active: any = 1;
  brokerId: any;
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
  deviceType: any = 'web';
  loginUserDetails: any;
  property_category: any = '1';
  review_rating_page = 1;
  review_rating_record_per_page = 10;
  review_rating_totalItems: any = 0;
  review_rating: any = [];
  statusMaster: any = [];
  status: any = '';
  constructor(
    public commonSrvc: CommonService,
    private route: ActivatedRoute,
    private router: Router,
    private modalService: NgbModal,
    private util: UtilService,
    private authSrvc: AuthService,
    private notificationService: NotificationService
  ) {
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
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
      if (params && params['brokerId']) {
        this.brokerId = params['brokerId'];
        this.brokerId = this.commonSrvc.decryptQueryParams(this.brokerId);
      }
      if (this.loginUserDetails) {
        forkJoin([
          this.commonSrvc
          .getProfileDataBroker(
            this.brokerId,
            'full',
            this.page,
            this.record_per_page,
            encodeURIComponent(this.search),
            this.property_category
          ),
          this.commonSrvc
          .getUserRatingsAndReviews(
            this.review_rating_page,
            this.review_rating_record_per_page,
            this.brokerId,
          ),
          this.commonSrvc.getNotificationCount(),
        ])
          .pipe(
            catchError((error) => this.commonSrvc.handleError(error))
          )
          .subscribe(([brokerRes, reviewRes, notificationRes]) => {
            if (brokerRes.status == 200 && brokerRes.data) {
              this.properties = brokerRes.data.assignedProperties.results;
              this.totalItems = brokerRes.data.assignedProperties.totalItems;
              this.brokerProfileData = brokerRes.data.personalDetail;
            }
            if (reviewRes.status == 200 && reviewRes.data) {
              this.review_rating = this.review_rating.concat(reviewRes.data.results);
              this.review_rating_totalItems = reviewRes.data.totalItems;
            }
            if (notificationRes && notificationRes.status == 200) {
              this.notificationService.setNotificationCount(
                notificationRes.data
              );
            }
          });
      } else {
        forkJoin([
          this.commonSrvc
          .getGuestBrokerDetail(
            this.page,
            this.record_per_page,
            encodeURIComponent(this.search),
            this.property_category,
            this.brokerId,
            this.status
          ),
          this.commonSrvc
          .getUserRatingsAndReviewsByGuest(
            this.review_rating_page,
            this.review_rating_record_per_page,
            this.brokerId,
          ),
          this.commonSrvc.getPropertyStatusListGuest()
        ])
          .pipe(
            catchError((error) => this.commonSrvc.handleError(error))
          )
          .subscribe(([agentRes, reviewRes, statusRes]) => {
            if (agentRes.status == 200 && agentRes.data) {
              this.properties = agentRes.data.assignedProperties.results;
              this.totalItems = agentRes.data.assignedProperties.totalItems;
              this.brokerProfileData = agentRes.data.personalDetail;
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
    });
    
  }

  navigateToPropertyDetail(project_id: any, property_id: any, property_category: any=1) {
    this.commonSrvc.setInLocal('property_category', property_category);
    if (this.loginUserDetails) {
      if (this.loginUserDetails.role_id == 1) {
        this.router.navigate(['/builder/view-property/'], {
          queryParams: {
            project_id: project_id,
            id: property_id,
          },
        });
      }else if (this.loginUserDetails.role_id == 3) {
        this.router.navigate(['/buyer/view-property/'], {
          queryParams: {
            project_id: project_id,
            id: property_id,
          },
        });
      }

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
      this.getProfileBasicInfo();
    } else {
      this.getGuestBrokerDetail();
    }
  }

  ngOnInit(): void {
  }

  getBrokerReviewAndRating() {
    this.commonSrvc
      .getUserRatingsAndReviews(
        this.review_rating_page,
        this.review_rating_record_per_page,
        this.brokerId,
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

  getGuestBrokerReviewAndRating() {
    this.commonSrvc
      .getUserRatingsAndReviewsByGuest(
        this.review_rating_page,
        this.review_rating_record_per_page,
        this.brokerId,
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
    this.getBrokerReviewAndRating();
    } else {
    this.getGuestBrokerReviewAndRating();
    }
  }

  ngAfterViewInit() {
    // if (this.loginUserDetails) {
    //   this.getProfileBasicInfo();
    // } else {
    //   this.getGuestBrokerDetail();
    // }
  }

  navChange(event: any) {
    this.active = event.nextId;
    if (this.active == 1) {
    }
  }
  onStatusChange(ev: any) {
    this.status = ev.target.value;
    if (this.loginUserDetails) {
      this.getProfileBasicInfo();
    } else {
      this.getGuestBrokerDetail();
    }
  }
  getGuestBrokerDetail() {
    this.commonSrvc
    .getGuestBrokerDetail(
      this.page,
      this.record_per_page,
      encodeURIComponent(this.search),
      this.property_category,
      this.brokerId,
      this.status
    )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.properties = res.data.assignedProperties.results;
            this.totalItems = res.data.assignedProperties.totalItems;
            this.brokerProfileData = res.data.personalDetail;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }
  getProfileBasicInfo() {
    this.commonSrvc
      .getProfileDataBroker(
        this.brokerId,
        'full',
        this.page,
        6,
        encodeURIComponent(this.search),
        this.property_category
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.properties = res.data.assignedProperties.results;
            this.totalItems = res.data.assignedProperties.totalItems;
            this.brokerProfileData = res.data.personalDetail;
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
      this.getProfileBasicInfo();
    } else {
      this.getGuestBrokerDetail();
    }
    document.getElementById('assign-property')!.scrollIntoView();
  }

  searchByText() {
    if (this.loginUserDetails) {
      this.getProfileBasicInfo();
    } else {
      this.getGuestBrokerDetail();
    }
  }

  navigateByRole() {
    this.commonSrvc.navigateByRole(this.brokerProfileData.role_id);
  }

  assignProperty(brokerId: any) {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      AssignPropertyToBrokerComponent,
      ngbModalOptions
    );
    modalRef.componentInstance.broker_id = brokerId;
    modalRef.result
      .then((result: any) => {
        if (result && result.length) {
          this.assignPropertyToBroker(brokerId, result);
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }

  assignPropertyToBroker(brokerId: any, propertyIds: any) {
    this.commonSrvc.assignPropertyToBrokerAPI(brokerId, propertyIds).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.util.showSuccess(res.message);
          this.getProfileBasicInfo();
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
            review_for: this.brokerId,
            review_by: this.loginUserDetails.id,
            ratings: result.ratings,
            review: result.review,
          };
          this.commonSrvc.writeReview(data).subscribe({
            next: (res) => {
              if (res.status == 200) {
                this.review_rating = [];
                this.review_rating_page = 1;
                this.getBrokerReviewAndRating();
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
