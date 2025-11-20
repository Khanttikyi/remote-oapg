import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalOptions, NgbNav } from '@ng-bootstrap/ng-bootstrap';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { catchError, forkJoin, of } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { AssignPropertyToAgentComponent } from 'src/app/shared/components/assign-property-to-agent/assign-property-to-agent.component';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { AgentService } from '../../services/agent.service';

@Component({
  selector: 'app-agent-detail',
  templateUrl: './agent-detail.component.html',
  styleUrls: ['./agent-detail.component.scss'],
})
export class AgentDetailComponent implements OnInit, AfterViewInit {
  @ViewChild('nav') nav!: NgbNav;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  agentProfileData: any;
  properties: any = [];
  page = 1;
  totalItems: any = 0;
  search: string = '';
  active: any = 1;
  userId: any;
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
  constructor(
    public commonSrvc: CommonService,
    public agentService: AgentService,
    private route: ActivatedRoute,
    private router: Router,
    private modalService: NgbModal,
    private util: UtilService,
    private authSrvc: AuthService,
    private notificationService: NotificationService
  ) {
    this.route.queryParams.subscribe((params) => {
      if (params && params['agentId'] && params['deviceType']) {
        this.userId = params['agentId'];
        this.deviceType = params['deviceType'];
      }
    });
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
  }

  loadData(): void {
    forkJoin([
      this.agentService.getProfileData(this.userId, 'full', this.page, 6, encodeURIComponent(this.search), this.property_category),
      this.commonSrvc.getUserRatingsAndReviews(this.review_rating_page, this.review_rating_record_per_page, this.userId),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([profileRes, reviewRes, notificationRes]) => {
        if (profileRes.status === 200 && profileRes.data) {
          this.properties = profileRes.data.assignedProperties.results;
          this.totalItems = profileRes.data.assignedProperties.totalItems;
          this.agentProfileData = profileRes.data.personalDetail;
        }
        if (reviewRes.status === 200 && reviewRes.data) {
          this.review_rating = this.review_rating.concat(reviewRes.data.results);
          this.review_rating_totalItems = reviewRes.data.totalItems;
        }
        if (notificationRes?.status === 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
      });
  }

  navigateToPropertyDetail(project_id: any, property_id: any) {
    this.commonSrvc.setInLocal('property_category', this.property_category);
    this.router.navigate(['/builder/agent/view-property/'], {
      queryParams: {
        project_id: project_id,
        id: property_id,
        deviceType: this.deviceType,
        e: this.loginUserDetails.encryptEmail,
        p: this.loginUserDetails.pin,
      },
    });
  }

  onCategoryChange(ev: any) {
    this.loadData();
  }

  ngOnInit(): void {
    this.loadData();
  }

  getAgentReviewAndRating(): void {
    this.commonSrvc
      .getUserRatingsAndReviews(this.review_rating_page, this.review_rating_record_per_page, this.userId)
      .subscribe({
        next: (res) => {
          if (res.status === 200 && res.data) {
            this.review_rating = this.review_rating.concat(res.data.results);
            this.review_rating_totalItems = res.data.totalItems;
          }
        },
        error: (err) => console.log(err),
      });
  }

  loadMore() {
    this.review_rating_page++;
    this.getAgentReviewAndRating();
  }

  ngAfterViewInit() {}

  navChange(event: any) {
    this.active = event.nextId;
    if (this.active == 1) {
      this.getProfileBasicInfo();
    }
  }
  getProfileBasicInfo() {
    this.agentService
      .getProfileData(
        this.userId,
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
            this.agentProfileData = res.data.personalDetail;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  loadPage(page: number): void {
    this.page = page;
    this.loadData();
    document.getElementById('assign-property')?.scrollIntoView();
  }

  searchByText(): void {
    this.loadData();
  }

  navigateByRole(): void {
    this.commonSrvc.navigateByRole(this.agentProfileData.role_id);
  }

  assignProperty(agentId: any): void {
    const ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(AssignPropertyToAgentComponent, ngbModalOptions);
    modalRef.componentInstance.agent_id = agentId;
    modalRef.result
      .then((result: any) => {
        if (result && result.length) {
          this.assignPropertyToAgent(agentId, result);
        }
      })
      .catch(() => console.log('cancelling'));
  }

  assignPropertyToAgent(agentId: any, propertyIds: any): void {
    this.agentService.assignPropertyToAgent(agentId, propertyIds).subscribe({
      next: (res) => {
        if (res.status === 200) {
          this.util.showSuccess(res.message);
          this.loadData();
        }
      },
      error: (err) => console.log(err),
    });
  }

  navigateToReviewRating(): void {
    document.getElementById('reviews_ratings')?.scrollIntoView();
  }
}
