import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService, UtilService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';
import { AgentService } from '../../services/agent.service';
import { PropertyService } from '../../services/property.service';
import { catchError, forkJoin, of } from 'rxjs';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-view-eois',
  templateUrl: './view-eois.component.html',
  styleUrls: ['./view-eois.component.scss'],
})
export class ViewEoisComponent implements OnInit {
  property_id: any;
  project_id: any;
  propertyDetails: any;
  page: number = 1;
  eois: any = [];
  totalItems: any;
  record_per_page: number = 10;
  public MEDIA_BUCKET_DOCUSIGN = environment.MEDIA_BUCKET_DOCUSIGN;
  public BUYER_EOI = environment.BUYER_EOI;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private propertyService: PropertyService,
    private agentSrvc: AgentService,
    public commonSrvc: CommonService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['property_id'] && params['project_id']) {
        this.property_id = params['property_id'];
        this.project_id = params['project_id'];
        this.loadInitialData();
      }
    });
  }

  private loadInitialData(): void {
    forkJoin([
      this.propertyService.getPropertyDetails(
        this.property_id,
        this.project_id,
        this.commonSrvc.getFromLocal('property_category'),
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type
      ),
      this.agentSrvc.getEois(this.property_id, this.page, this.record_per_page),
      this.commonSrvc.getNotificationCount()
    ])
    .pipe(
      catchError(error => {
        console.error('Error in one of the requests:', error);
        this.util.hideSpinner();
        return of([]);
      })
    )
    .subscribe(([detailRes, eoisRes, notificationRes]) => {
      this.handlePropertyDetailsResponse(detailRes);
      this.handleEoisResponse(eoisRes);
      this.handleNotificationResponse(notificationRes);
    });
  }

  private handlePropertyDetailsResponse(response: any): void {
    if (response?.status === 200 && response.data) {
      this.propertyDetails = response.data;
    }
  }

  private handleEoisResponse(response: any): void {
    if (response?.status === 200) {
      this.eois = response.data.results || [];
      this.totalItems = response.data.totalItems || 0;
    }
  }

  private handleNotificationResponse(response: any): void {
    if (response?.status === 200) {
      this.notificationService.setNotificationCount(response.data);
    }
  }

  getPropertyDetails(): void {
    this.propertyService
      .getPropertyDetails(
        this.property_id,
        this.project_id,
        this.commonSrvc.getFromLocal('property_category'),
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type
      )
      .subscribe({
        next: res => {
          if (res.status === 200 && res.data) {
            this.propertyDetails = res.data;
            this.getEois();
          }
        },
        error: err => {
          console.error(err);
        }
      });
  }

  getEois(): void {
    this.agentSrvc.getEois(this.property_id, this.page, this.record_per_page).subscribe({
      next: res => {
        if (res.status === 200 && res.data) {
          this.eois = res.data.results;
          this.totalItems = res.data.totalItems;
        }
      },
      error: err => {
        console.error(err);
      }
    });
  }

  handleFileNotFound(event: MouseEvent, type: string, fileName: string = ''): void {
    const fileUrl = type === 'eoi' ? `${this.MEDIA_BUCKET_DOCUSIGN}${this.BUYER_EOI}${fileName}` : '';

    const request = new XMLHttpRequest();
    request.open('HEAD', fileUrl, false);
    request.send();

    if (request.status === 404 || request.status === 403) {
      this.router.navigate(['/file-not-found']);
      event.preventDefault();
    }
  }

  loadPage(page: number): void {
    this.page = page;
    window.scrollTo(0, 0);
    this.getEois();
  }

  navigateToContract(buyerId: any): void {
    this.commonSrvc.setInLocal('buyer_id', buyerId);
    this.router.navigate(['/builder/add-contract-details'], {
      queryParams: {
        property_id: this.property_id,
        project_id: this.project_id,
      },
    });
  }
}
