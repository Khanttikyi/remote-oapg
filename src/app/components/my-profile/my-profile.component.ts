import { HttpClient } from '@angular/common/http';
import { Component, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalOptions, NgbNav } from '@ng-bootstrap/ng-bootstrap';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { catchError, forkJoin, of } from 'rxjs';
import { AgentService } from 'src/app/agent/services/agent.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { PropertyService } from 'src/app/lawyer/services/property.service';
import { ConfirmationForm6Component } from 'src/app/shared/components/confirmation-form6/confirmation-form6.component';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-my-profile',
  templateUrl: './my-profile.component.html',
  styleUrls: ['./my-profile.component.scss'],
})
export class MyProfileComponent {
  @ViewChild('nav') nav!: NgbNav;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public AGENT_QR_PATH = environment.AGENT_QR_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  public MEDIA_BUCKET_DOCUSIGN = environment.MEDIA_BUCKET_DOCUSIGN;
  public DOCUSIGN_FORM6_CONTRACT_AGENT =
    environment.DOCUSIGN_FORM6_CONTRACT_AGENT;
  public MEDIA_URL_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public PROPERTY_DOCUMENT_PATH = environment.PROPERTY_DOCUMENT_PATH;
  public VALUTION_PATH = environment.VALUATION;
  public APPRAISAL_PATH = environment.APPRAISAL;
  showFilter:boolean = false;
  profileData: any;
  projects: any = [];
  project_id: any = '';
  properties: any = [];
  page = 1;
  record_per_page: number = 6;
  totalItems: any = 0;
  search: string = '';
  active: any = 1;
  userRole: any;
  review_rating_page: number = 1;
  review_rating_record_per_page: number = 10;
  review_rating_totalItems: any = 0;
  review_rating: any = [];
  statusMaster: any = [];
  status: any = '';
  filterProjects: any = [];
  allProperties: any = [];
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
  loginUserDetails: any;
  project_category: any = '1';
  property_category: any = '1';
  constructor(
    public commonSrvc: CommonService,
    private route: ActivatedRoute,
    private modalService: NgbModal,
    private router: Router,
    private authSrvc: AuthService,
    private agentSrvc: AgentService,
    private util: UtilService,
    private notificationService: NotificationService,
    private propertySrvc: PropertyService,
    private http: HttpClient
  ) {
    this.userRole = this.route.snapshot.paramMap.get('userRole');
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
    console.log('loginUserDetails***', this.loginUserDetails);
    
    forkJoin([
      this.commonSrvc.getProfileData(this.userRole),
      this.commonSrvc.getProjectTypeMasters(this.property_category),
      this.commonSrvc.getMyRatingsAndReviews(
        this.review_rating_page,
        this.review_rating_record_per_page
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
      .subscribe(
        ([profileRes, project_type_res, reviewRes, notificationRes]) => {
          if (profileRes.status == 200) {
            this.profileData = profileRes.data;
            if (this.userRole == 1) {
              this.getProfileProjectList();
            }
            if (this.userRole == 2) {
              this.getProfilePropertiesList();
            }
            if (this.userRole == 3) {
              if (this.active == 1) {
                this.getBuyerProfilePropertiesList();
              } else if (this.active == 2) {
                this.getBuyerProfileViewedPropertiesList();
              } else if (this.active == 3) {
                this.getBuyerProfileBoughtPropertiesList();
              }
            }
            if (this.userRole == 4) {
              this.getLawyerProfilePropertiesList();
            }
            if (this.userRole == 5) {
              this.getBrokerProfilePropertiesList();
            }
          }
          if (project_type_res.status == 200) {
            this.filterProjects = project_type_res.data.projectList;
            this.statusMaster = project_type_res.data.statusMaster;
            this.filterProjects.unshift({ project_id: '', project_name: 'All' });
            this.project_id = '';
            this.statusMaster.unshift({ id: '', name: 'All' });
            this.status = '';
          }
          if (reviewRes.status == 200 && reviewRes.data) {
            this.review_rating = this.review_rating.concat(
              reviewRes.data.results
            );
            this.review_rating_totalItems = reviewRes.data.totalItems;
          }
          if (notificationRes && notificationRes.status == 200) {
            this.notificationService.setNotificationCount(notificationRes.data);
          }
        }
      );
  }

  getMyReviewsAndRatings() {
    this.commonSrvc
      .getMyRatingsAndReviews(
        this.review_rating_page,
        this.review_rating_record_per_page
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.review_rating = this.review_rating.concat(res.data.results);
            this.review_rating_totalItems = res.data.totalItems;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  navChange(event: any) {
    this.active = event.nextId;
    this.getProfileBasicInfo();
  }
  onCategoryChange(ev: any) {
    this.getProfileBasicInfo();
  }
  onPropertyCategoryChange(ev: any) {
    if (this.userRole == 4 || this.userRole == 5) {
      this.getFilterProjectList();
    } else {
      this.getProfileBasicInfo();
    }
  }
  onStatusChange(ev: any) {
    this.status = ev.target.value;
    this.getProfileBasicInfo();
  }
  onProjectChange(ev: any) {
    this.project_id = ev.target.value;
    this.getProfileBasicInfo();
  }
  getProfileBasicInfo() {
    this.commonSrvc.getProfileData(this.userRole).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.profileData = res.data;
          if (this.userRole == 1) {
            this.getProfileProjectList();
          }
          if (this.userRole == 2) {
            this.getProfilePropertiesList();
          }
          if (this.userRole == 3) {
            if (this.active == 1) {
              this.getBuyerProfilePropertiesList();
            } else if (this.active == 2) {
              this.getBuyerProfileViewedPropertiesList();
            } else if (this.active == 3) {
              this.getBuyerProfileBoughtPropertiesList();
            }
          }
          if (this.userRole == 4) {
            this.getLawyerProfilePropertiesList();
          }
          if (this.userRole == 5) {
            this.getBrokerProfilePropertiesList();
          }
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }
  getProfileProjectList(project_status: any = '', type: any = '') {
    this.commonSrvc
      .getProfileProjectList(
        this.page,
        this.record_per_page,
        'my_profile',
        encodeURIComponent(this.search),
        project_status,
        type,
        this.project_category
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.projects = res.data.results;
            this.totalItems = res.data.totalItems;
          } else {
            this.projects = [];
            this.totalItems = 0;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  getProfilePropertiesList() {
    this.commonSrvc
      .getProfilePropertiesList(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.property_category
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.properties = res.data.results;
            this.totalItems = res.data.totalItems;
          } else {
            this.properties = [];
            this.totalItems = 0;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  getBuyerProfilePropertiesList() {
    this.commonSrvc
      .getBuyerProfilePropertiesList(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.property_category
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.properties = res.data.results;
            this.totalItems = res.data.totalItems;
          } else {
            this.properties = [];
            this.totalItems = 0;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  getBuyerProfileViewedPropertiesList() {
    this.commonSrvc
      .getBuyerProfileViewedPropertiesList(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.property_category
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.properties = res.data.results;
            this.totalItems = res.data.totalItems;
          } else {
            this.properties = [];
            this.totalItems = 0;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  getBuyerProfileBoughtPropertiesList() {
    this.commonSrvc
      .getBuyerProfileBoughtPropertiesList(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.property_category
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data) {
            this.properties = res.data.results;
            this.totalItems = res.data.totalItems;
          } else {
            this.properties = [];
            this.totalItems = 0;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  getFilterProjectList() {
    this.commonSrvc.getProjectTypeMasters(this.property_category).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.filterProjects = res.data.projectList;
          this.statusMaster = res.data.statusMaster;
          this.filterProjects.unshift({ project_id: '', project_name: 'All' });
          this.project_id = '';
          this.statusMaster.unshift({ id: '', name: 'All' });
          this.status = '';
          if (this.userRole == 4) {
            this.getLawyerProfilePropertiesList();
          }
          if (this.userRole == 5) {
            this.getBrokerProfilePropertiesList();
          }
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  getLawyerProfilePropertiesList() {
    this.propertySrvc
      .listAllProperties(
        this.project_id,
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.status,
        this.property_category
      )
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.allProperties = res.data.results;
            this.totalItems = res.data.totalItems;
          }
        },
        error: (err: any) => {},
      });
  }

  getBrokerProfilePropertiesList() {
    this.commonSrvc
      .listBrokerAllProperties(
        this.project_id,
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.status,
        this.property_category
      )
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.properties = res.data.results;
            this.totalItems = res.data.totalItems;
          }
        },
        error: (err: any) => {},
      });
  }

  loadPage(page: number) {
    this.page = page;
    if (this.userRole == 1) {
      this.getProfileProjectList();
      document.getElementById('my-projects')!.scrollIntoView();
    }
    if (this.userRole == 2) {
      this.getProfilePropertiesList();
      document.getElementById('my-properties')!.scrollIntoView();
    }
    if (this.userRole == 3) {
      if (this.active == 1) {
        this.getBuyerProfilePropertiesList();
      } else if (this.active == 2) {
        this.getBuyerProfileViewedPropertiesList();
      } else if (this.active == 3) {
        this.getBuyerProfileBoughtPropertiesList();
      }
      document.getElementById('my-properties')!.scrollIntoView();
    }
    if (this.userRole == 4) {
      this.getLawyerProfilePropertiesList();
      document.getElementById('my-properties')!.scrollIntoView();
    }
    if (this.userRole == 5) {
      this.getBrokerProfilePropertiesList();
      document.getElementById('my-properties')!.scrollIntoView();
    }
  }

  searchByText() {
    if (this.userRole == 1) {
      this.getProfileProjectList();
    }
    if (this.userRole == 2) {
      this.getProfilePropertiesList();
    }
    if (this.userRole == 3) {
      if (this.active == 1) {
        this.getBuyerProfilePropertiesList();
      } else if (this.active == 2) {
        this.getBuyerProfileViewedPropertiesList();
      } else if (this.active == 3) {
        this.getBuyerProfileBoughtPropertiesList();
      }
      document.getElementById('my-properties')!.scrollIntoView();
    }
    if (this.userRole == 4) {
      this.getLawyerProfilePropertiesList();
    }
    if (this.userRole == 5) {
      this.getBrokerProfilePropertiesList();
    }
  }

  navigateByRole() {
    this.commonSrvc.navigateByRole(this.profileData.role_id);
  }

  navigateToPropertyDetail(project_id: any, property_id: any) {
    this.commonSrvc.setInLocal('property_category', this.property_category);
    if (this.userRole == 2) {
      this.router.navigate(['/agent/view-property/'], {
        queryParams: {
          project_id: project_id,
          id: property_id,
          deviceType: 'web',
          e: this.loginUserDetails.encryptEmail,
          p: this.loginUserDetails.pin,
        },
      });
    }

    if (this.userRole == 4) {
      this.router.navigate(['/lawyer/view-property/'], {
        queryParams: {
          project_id: project_id,
          id: property_id,
          deviceType: 'web',
          e: this.loginUserDetails.encryptEmail,
          p: this.loginUserDetails.pin,
        },
      });
    }

    if (this.userRole == 5) {
      this.router.navigate(['/broker/view-property/'], {
        queryParams: {
          project_id: project_id,
          id: property_id,
          deviceType: 'web',
          e: this.loginUserDetails.encryptEmail,
          p: this.loginUserDetails.pin,
        },
      });
    }

  }

  handleFileNotFound(event: MouseEvent, type: string, fileName: string = '') {
    let fileUrl: any;
    if (type == 'form6') {
      fileUrl =
        this.MEDIA_BUCKET_DOCUSIGN +
        this.DOCUSIGN_FORM6_CONTRACT_AGENT +
        fileName;
    }

    if (type == 'appraisal') {
      fileUrl =
        this.MEDIA_URL_DOCUMENT +
        this.PROPERTY_DOCUMENT_PATH +
        this.APPRAISAL_PATH +
        fileName;
    }

    if (type == 'valution') {
      fileUrl =
        this.MEDIA_URL_DOCUMENT +
        this.PROPERTY_DOCUMENT_PATH +
        this.VALUTION_PATH +
        fileName;
    }

    const request = new XMLHttpRequest();
    request.open('HEAD', fileUrl, false);
    request.send();

    if (request.status === 404 || request.status === 403) {
      // window.location.href = 'file_not_found.html';
      this.router.navigate(['/file-not-found']);
      event.preventDefault(); // Prevent the default link behavior
    }
  }

  sendForm6(property: any) {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      ConfirmationForm6Component,
      ngbModalOptions
    );
    modalRef.result
      .then((result) => {
        if (result) {
          this.sendForm6ToAdmin(property);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }

  sendForm6ToAdmin(property: any) {
    let data = {
      agent_name:
        this.loginUserDetails.first_name +
        ' ' +
        this.loginUserDetails.last_name,
      agent_email: this.loginUserDetails.email,
      project_id: property.project.id,
      property_id: property.id,
      company_name: this.loginUserDetails.company_name,
      property_description: '',
      property_address: property.address,
      property_suburb: property.city,
      property_state: property.state,
      property_postcode: property.post_code,
      property_name: property.name,
      property_price:
        property.price_type == 1
          ? property.fixed_price
          : property.min_price + ' - ' + property.max_price,
      licence_no: this.loginUserDetails.licence_no,
    };
    this.commonSrvc.sendForm6ToAdmin(data).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.inviteAgent(property);
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  inviteAgent(property: any) {
    this.agentSrvc
      .inviteAgent(
        this.loginUserDetails.email,
        this.loginUserDetails.first_name +
          ' ' +
          this.loginUserDetails.last_name,
        '',
        property.project.seller_id
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.assignAgentToProperty(property);
          } else if (res.status == 230) {
            this.util.showWarning(res.message);
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  assignAgentToProperty(property: any) {
    this.agentSrvc
      .assignPropertyToAgent(
        this.loginUserDetails.id,
        [property.id],
        property.project.seller_id
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.getProfileBasicInfo();
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  downloadImage() {
    const imageUrl = `${this.MEDIA_URL}${this.USER_IMAGE_PATH}${this.AGENT_QR_PATH}${this.profileData.qrcode_image}`;
    this.http.get(imageUrl, { responseType: 'blob' }).subscribe(blob => {
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `qrcode_${this.profileData.qrcode_image}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(link.href);
    });
  }

  publishUnpublish(review_id: any, is_published: any) {
    let data = {
      review_id: review_id,
      is_published: !is_published,
    };
    this.commonSrvc.publishUnpublishReview(data).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.review_rating_page = 1;
          this.review_rating = [];
          this.getMyReviewsAndRatings();
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  reviewRatingVisibilityChange(ev: any) {
    console.log(ev.target.checked);
    let data = {
      is_review_rating_hide: ev.target.checked,
    };
    this.commonSrvc.showHideReviewRating(data).subscribe({
      next: (res: any) => {
        console.log(res);
      },
      error: (err: any) => {
        console.log(err);
        ev.target.checked = !ev.target.checked;
      },
    });
  }

  loadMore() {
    this.review_rating_page++;
    this.getMyReviewsAndRatings();
  }
  navigateToReviewRating() {
    document.getElementById('reviews_ratings')!.scrollIntoView();
  }
}
