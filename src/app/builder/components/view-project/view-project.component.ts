import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { catchError, forkJoin, of } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { ConfirmationDialogComponent } from 'src/app/shared/components/confirmation-dialog/confirmation-dialog.component';
import { ConfirmationForm6Component } from 'src/app/shared/components/confirmation-form6/confirmation-form6.component';
import { PropertiesForForm6Component } from 'src/app/shared/components/properties-for-form6/properties-for-form6.component';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { ProjectService } from '../../services/project.service';
import { PropertyService } from '../../services/property.service';

@Component({
  selector: 'app-view-project',
  templateUrl: './view-project.component.html',
  styleUrls: ['./view-project.component.scss'],
})
export class ViewProjectComponent {
  isFilterOpen: boolean = false;
  page = 1;
  totalItems: any = 0;
  project_id: any;
  statusMaster: any = [];
  typeMaster: any = [];
  suburbMaster: any = [];
  search: string = '';
  status: any = '';
  type: any = '';
  category: any = '';
  projectData: any = {};
  propertyStatus: any = [];
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  public MEDIA_BUCKET_DOCUSIGN = environment.MEDIA_BUCKET_DOCUSIGN;
  public DOCUSIGN_CONTRACT_SALES = environment.DOCUSIGN_CONTRACT_SALES;
  public DOCUSIGN_FORM6_CONTRACT_SALES =
    environment.DOCUSIGN_FORM6_CONTRACT_SALES;
  public MEDIA_URL_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public PROPERTY_DOCUMENT_PATH = environment.PROPERTY_DOCUMENT_PATH;
  public VALUTION_PATH = environment.VALUATION;
  public APPRAISAL_PATH = environment.APPRAISAL;
  propertiesConfig: OwlOptions = {
    loop: false,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: false,
    margin: 20,
    navSpeed: 700,
    navText: ['', ''],
    responsive: {
      0: {
        items: 1,
      },
      576: {
        items: 2,
      },
      740: {
        items: 2,
      },
      940: {
        items: 3,
      },
    },
    nav: true,
  };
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
  contractData: any;
  constructor(
    public commonSrvc: CommonService,
    private projectSrvc: ProjectService,
    private route: ActivatedRoute,
    private router: Router,
    private modalService: NgbModal,
    private propertyService: PropertyService,
    private authSrvc: AuthService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    this.project_id = this.route.snapshot.paramMap.get('id');
    const mastersData = this.commonSrvc.getFromLocal('projectMasters');
    if (mastersData) {
      this.statusMaster = mastersData.statusMaster;
      this.typeMaster = mastersData.typeMaster;
      this.suburbMaster = mastersData.suburbMaster;
      this.statusMaster.unshift({ id: '', name: 'All' });
      this.typeMaster.unshift({ id: '', name: 'All' });
      this.suburbMaster.unshift({ id: '', name: 'All' });
    }
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
    this.contractData = this.authSrvc.getFromLocal('contractData');
    this.initializeData();
  }

  initializeData() {
    forkJoin([
      this.commonSrvc.getPropertyStatus(0),
      this.projectSrvc.viewEditProject(
        this.project_id,
        0,
        this.page,
        9,
        encodeURIComponent(this.search),
        this.status,
        this.type,
        this.category
      ),
      this.commonSrvc.getNotificationCount(),
    ]).pipe(
      catchError((error) => this.commonSrvc.handleError(error))
    ).subscribe(([statusRes, projectRes, notificationRes]) => {
      if (statusRes && statusRes.status == 200) {
        this.propertyStatus = statusRes.data || [];
        this.propertyStatus.unshift({ id: '', name: 'Select status' });
      }
      if (projectRes && projectRes.status == 200) {
        this.projectData = projectRes.data || [];
        this.totalItems = this.projectData.properties?.totalItems || 0;
      }
      if (notificationRes && notificationRes.status == 200) {
        this.notificationService.setNotificationCount(notificationRes.data);
      }
    });
  }

  viewProperty(id: number) {
    this.commonSrvc.setInLocal(
      'property_category',
      this.projectData.project_category
    );
    this.router.navigate(['/builder/view-property/'], {
      queryParams: {
        project_id: this.project_id,
        id: id,
        deviceType: 'web',
        e: this.loginUserDetails.encryptEmail,
        p: this.loginUserDetails.pin,
      },
    });
  }

  addProperty() {
    this.commonSrvc.setInLocal(
      'property_category',
      this.projectData.project_category
    );
    this.projectSrvc.project_name = this.projectData.name;
    this.router.navigate(['/builder/add-property/', this.project_id, 0]);
  }

  editProperty(id: number) {
    this.commonSrvc.setInLocal(
      'property_category',
      this.projectData.project_category
    );
    this.router.navigate(['/builder/update-property/', this.project_id, id]);
  }

  editProject(navigation_path: any) {
    this.commonSrvc.setInLocal(
      'property_category',
      this.projectData.project_category
    );
    this.router.navigate([navigation_path]);
  }

  getProjectDetails(
    search: string = '',
    status: number = 0,
    type: number = 0,
    category: number = 0
  ) {
    this.projectSrvc
      .viewEditProject(
        this.project_id,
        0,
        this.page,
        9,
        encodeURIComponent(search),
        status,
        type,
        category
      )
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.projectData = res.data;
            this.totalItems = res.data.properties.totalItems;
          }
        },
        error: (err: any) => {},
      });
  }

  getStatus() {
    this.commonSrvc.getPropertyStatus(0).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.propertyStatus = res.data;
          this.propertyStatus.unshift({ id: '', name: 'Select status' });
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  onStatusChange(ev: any) {
    this.status = ev.target.value;
    this.getProjectDetails(this.search, this.status, this.type, this.category);
  }

  onTypeChange(ev: any) {
    this.type = ev.target.value;
    this.getProjectDetails(this.search, this.status, this.type, this.category);
  }

  onCategoryChange(ev: any) {
    this.category = ev.target.value;
    this.getProjectDetails(this.search, this.status, this.type, this.category);
  }

  searchByText() {
    this.getProjectDetails(this.search, this.status, this.type, this.category);
  }

  loadPage(page: number) {
    this.page = page;
    this.getProjectDetails(this.search, this.status, this.type);
    document.getElementById('propertiesList')!.scrollIntoView();
  }

  confirmDelete(id: any, type: string) {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      ConfirmationDialogComponent,
      ngbModalOptions
    );
    modalRef.result
      .then((result: any) => {
        if (result) {
          if (type == 'project') this.deleteProject(id);
          else if (type == 'property') this.deleteProperty(id);
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }
  deleteProject(id: number) {
    this.projectSrvc.deleteProject(id).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.router.navigate(['/builder/projects/' + ' ']);
        }
      },
      error: (err: any) => {},
    });
  }

  deleteProperty(id: number) {
    this.propertyService.deleteProperty(id).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.getProjectDetails();
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  assignPropertyToAgent(property_id: any) {
    this.commonSrvc.assignPropertyToAgent(property_id, (status) => {
      if (status) {
        this.getProjectDetails();
      }
    });
  }

  contractNow() {
    const data = {
      seller_name: `${this.loginUserDetails.first_name} ${this.loginUserDetails.last_name}`,
      seller_email: this.loginUserDetails.email,
      project_id: this.projectData.id,
      company_name: this.projectData.project_entity.name,
    };
  
    this.projectSrvc.makeSalesContract(data).subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          this.getProjectDetails();
        }
      },
      error: (err: any) => {
        console.error('Error making sales contract:', err);
      },
    });
  }

  handleFileNotFound(event: MouseEvent, type: string, fileName: string = '') {
    let fileUrl: string = '';
  
    switch (type) {
      case 'sales':
        fileUrl = this.MEDIA_BUCKET_DOCUSIGN + this.DOCUSIGN_CONTRACT_SALES + this.projectData.contract_sales.completed_doc_file;
        break;
      case 'form6':
        fileUrl = this.MEDIA_BUCKET_DOCUSIGN + this.DOCUSIGN_FORM6_CONTRACT_SALES + fileName;
        break;
      case 'appraisal':
        fileUrl = this.MEDIA_URL_DOCUMENT + this.PROPERTY_DOCUMENT_PATH + this.APPRAISAL_PATH + fileName;
        break;
      case 'valuation':
        fileUrl = this.MEDIA_URL_DOCUMENT + this.PROPERTY_DOCUMENT_PATH + this.VALUTION_PATH + fileName;
        break;
      default:
        break;
    }
  
    const request = new XMLHttpRequest();
    request.open('HEAD', fileUrl, false);
    request.send();
  
    if (request.status === 404 || request.status === 403) {
      this.router.navigate(['/file-not-found']);
      event.preventDefault(); // Prevent the default link behavior
    }
  }

  findPropertiesForForm6(expired: boolean) {
    const ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
  
    const modalRef = this.modalService.open(PropertiesForForm6Component, ngbModalOptions);
    modalRef.componentInstance.project_id = this.projectData.id;
    modalRef.componentInstance.expired = expired;
  
    modalRef.result.then((result: any) => {
      if (result && result.length) {
        const confirmModalRef = this.modalService.open(ConfirmationForm6Component, ngbModalOptions);
        confirmModalRef.result.then((confirmResult: any) => {
          if (confirmResult) {
            let form6Data: any;
            if (result.length === 1) {
              const property = result[0];
              form6Data = {
                seller_name: `${this.loginUserDetails.first_name} ${this.loginUserDetails.last_name}`,
                seller_email: this.loginUserDetails.email,
                project_id: this.projectData.id,
                property_id: [property.id],
                company_id: this.projectData.entity_id,
                company_name: this.projectData.project_entity.name,
                client_mobile: this.loginUserDetails.mobile_no,
                property_description: '',
                property_address: property.address,
                property_suburb: property.city,
                property_state: property.state,
                property_postcode: property.post_code,
                property_name: property.name,
                property_price: property.price_type === 1 ? property.fixed_price : `${property.min_price} - ${property.max_price}`,
              };
            } else {
              form6Data = {
                seller_name: `${this.loginUserDetails.first_name} ${this.loginUserDetails.last_name}`,
                seller_email: this.loginUserDetails.email,
                project_id: this.projectData.id,
                property_id: result.map((property: any) => property.id),
                company_id: this.projectData.entity_id,
                company_name: this.projectData.project_entity.name,
                client_mobile: this.loginUserDetails.mobile_no,
                property_description: 'As per advised Stocklist (Annexure A). Updated Stocklist will be issued weekly by OAPG.',
              };
            }
            this.sendForm6(form6Data);
          }
        }).catch((result) => {
          console.log('cancelling');
        });
      }
    }).catch((result) => {
      console.log('cancelling');
    });
  }

  sendForm6(form6Data: any) {
    this.projectSrvc.sendForm6(form6Data).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.getProjectDetails();
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  checkExpiry(propertyExpiryDate: any): string {
    const expiryDate = new Date(propertyExpiryDate);
    const currentDate = new Date();
    const currentDatePlus25Days = new Date();
  
    // Reset hours to 0 for accurate comparison
    expiryDate.setHours(0, 0, 0, 0);
    currentDate.setHours(0, 0, 0, 0);
    currentDatePlus25Days.setHours(0, 0, 0, 0);
  
    // Add 25 days to the current date for comparison
    currentDatePlus25Days.setDate(currentDatePlus25Days.getDate() + 25);
  
    // Compare expiryDate with currentDate and currentDatePlus25Days
    if (expiryDate < currentDate) {
      console.log('Message: Expired now');
      return 'Form 6 Expired';
    } else if (expiryDate <= currentDatePlus25Days) {
      console.log('Message: Expiring soon');
      return 'Form 6 Expiring Soon';
    }
  
    return '';
  }
}
