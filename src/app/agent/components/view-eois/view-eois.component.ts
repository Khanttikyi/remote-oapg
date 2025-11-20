import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PropertyService } from 'src/app/builder/services/property.service';
import { AgentService } from '../../services/agent.service';
import { CommonService, UtilService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';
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
    private notificationSrvc: NotificationService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.property_id = params['property_id'];
      this.project_id = params['project_id'];
      this.loadInitialData();
    });
  }

  loadInitialData(): void{
    forkJoin([
      this.propertyService.getPropertyDetails(
        this.property_id,
        this.project_id,
        this.commonSrvc.getFromLocal('property_category'),
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type,
      ),
      this.agentSrvc.getEois(this.property_id, this.page, this.record_per_page),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe(([detailRes, eoisRes, notificationRes]) => {
        if (detailRes && detailRes.status == 200 && detailRes.data) {
          this.propertyDetails = detailRes.data;
        }
        if (eoisRes && eoisRes.status == 200) {
          this.eois = eoisRes.data.results || [];
          this.totalItems = eoisRes.data.totalItems || 0;
        }
        if (notificationRes && notificationRes.status == 200) {
          this.notificationSrvc.setNotificationCount(notificationRes.data);
        }
      });
  }

  getPropertyDetails() {
    this.propertyService
      .getPropertyDetails(
        this.property_id,
        this.project_id,
        this.commonSrvc.getFromLocal('property_category'),
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type,
      )
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.propertyDetails = res.data;
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  getEois() {
    this.agentSrvc
      .getEois(this.property_id, this.page, this.record_per_page)
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.eois = res.data.results;
            this.totalItems = res.data.totalItems;
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  handleFileNotFound(event: MouseEvent, type: string, fileName: string = '') {
    let fileUrl: any;
    if (type == 'eoi') {
      fileUrl = this.MEDIA_BUCKET_DOCUSIGN + this.BUYER_EOI + fileName;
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

  loadPage(page: number) {
    this.page = page;
    window.scrollTo(0, 0);
    this.getEois();
  }
}
