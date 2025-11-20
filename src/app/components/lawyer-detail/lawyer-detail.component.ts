import { ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalOptions, NgbNav } from '@ng-bootstrap/ng-bootstrap';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { AuthService } from 'src/app/core/services/auth.service';
import { CommonService, UtilService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';
import { AssignPropertyToLawyerComponent } from 'src/app/shared/components/assign-property-to-lawyer/assign-property-to-lawyer.component';
import { LawyerService } from 'src/app/builder/services/lawyer.service';
import { WriteReviewComponent } from 'src/app/shared/components/write-review/write-review.component';
import { catchError, forkJoin, of } from 'rxjs';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-lawyer-detail',
  templateUrl: './lawyer-detail.component.html',
  styleUrls: ['./lawyer-detail.component.scss'],
})
export class LawyerDetailComponent {
  @ViewChild('nav') nav!: NgbNav;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  showFilter:boolean = false;
  lawyerProfileData: any;
  properties: any = [];
  page = 1;
  record_per_page = 6;
  totalItems: any = 0;
  search: string = '';
  active: any = 1;
  lawyerId: any;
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
      if (params && params['lawyerId']) {
        this.lawyerId = params['lawyerId'];
        this.lawyerId = this.commonSrvc.decryptQueryParams(this.lawyerId);
      }
      if (this.loginUserDetails) {
        forkJoin([
          this.commonSrvc
          .getProfileDataLawyer(
            this.lawyerId,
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
            this.lawyerId,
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
          .subscribe(([lawyerRes, reviewRes, notificationRes]) => {
            if (lawyerRes.status == 200 && lawyerRes.data) {
              this.properties = lawyerRes.data.assignedProperties.results;
              this.totalItems = lawyerRes.data.assignedProperties.totalItems;
              this.lawyerProfileData = lawyerRes.data.personalDetail;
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
          .getGuestLawyerDetail(
            this.page,
            this.record_per_page,
            encodeURIComponent(this.search),
            this.property_category,
            this.lawyerId,
            this.status
          ),
          this.commonSrvc
          .getUserRatingsAndReviewsByGuest(
            this.review_rating_page,
            this.review_rating_record_per_page,
            this.lawyerId,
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
          .subscribe(([lawyerRes, reviewRes, statusRes]) => {
            if (lawyerRes.status == 200 && lawyerRes.data) {
              this.properties = lawyerRes.data.assignedProperties.results;
              this.totalItems = lawyerRes.data.assignedProperties.totalItems;
              this.lawyerProfileData = lawyerRes.data.personalDetail;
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
      this.getGuestLawyerDetail();
    }
  }

  ngOnInit(): void {
  }

  getLawyerReviewAndRating() {
    this.commonSrvc
      .getUserRatingsAndReviews(
        this.review_rating_page,
        this.review_rating_record_per_page,
        this.lawyerId,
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

  getGuestLawyerReviewAndRating() {
    this.commonSrvc
      .getUserRatingsAndReviewsByGuest(
        this.review_rating_page,
        this.review_rating_record_per_page,
        this.lawyerId,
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
    this.getLawyerReviewAndRating();
    } else {
    this.getGuestLawyerReviewAndRating();
    }
  }

  ngAfterViewInit() {
    // if (this.loginUserDetails) {
    //   this.getProfileBasicInfo();
    // } else {
    //   this.getGuestLawyerDetail();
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
      this.getGuestLawyerDetail();
    }
  }
  getGuestLawyerDetail() {
    this.commonSrvc
    .getGuestLawyerDetail(
      this.page,
      this.record_per_page,
      encodeURIComponent(this.search),
      this.property_category,
      this.lawyerId,
      this.status
    )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.properties = res.data.assignedProperties.results;
            this.totalItems = res.data.assignedProperties.totalItems;
            this.lawyerProfileData = res.data.personalDetail;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }
  getProfileBasicInfo() {
    this.commonSrvc
      .getProfileDataLawyer(
        this.lawyerId,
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
            this.lawyerProfileData = res.data.personalDetail;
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
      this.getGuestLawyerDetail();
    }
    document.getElementById('assign-property')!.scrollIntoView();
  }

  searchByText() {
    if (this.loginUserDetails) {
      this.getProfileBasicInfo();
    } else {
      this.getGuestLawyerDetail();
    }
  }

  navigateByRole() {
    this.commonSrvc.navigateByRole(this.lawyerProfileData.role_id);
  }

  assignProperty(lawyerId: any) {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      AssignPropertyToLawyerComponent,
      ngbModalOptions
    );
    modalRef.componentInstance.lawyer_id = lawyerId;
    modalRef.result
      .then((result: any) => {
        if (result && result.length) {
          this.assignPropertyToLawyer(lawyerId, result);
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }

  assignPropertyToLawyer(lawyerId: any, propertyIds: any) {
    this.commonSrvc.assignPropertyToLawyerAPI(lawyerId, propertyIds).subscribe({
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
            review_for: this.lawyerId,
            review_by: this.loginUserDetails.id,
            ratings: result.ratings,
            review: result.review,
          };
          this.commonSrvc.writeReview(data).subscribe({
            next: (res) => {
              if (res.status == 200) {
                this.review_rating = [];
                this.review_rating_page = 1;
                this.getLawyerReviewAndRating();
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
