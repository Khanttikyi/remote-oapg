import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { AgentService } from '../../services/agent.service';

@Component({
  selector: 'app-leads',
  templateUrl: './leads.component.html',
  styleUrls: ['./leads.component.scss'],
})
export class LeadsComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  showFilter:boolean = false;
  page = 1;
  page_size = 10;
  search: string = '';
  totalItems: any;
  leads: any = [];
  projects: any;
  project_id: any = '';
  property_category: any = '1';
  loginUserDetails: any = this.authSrvc.getFromLocal('currentUser');
  constructor(
    private router: Router,
    private agentSrvc: AgentService,
    public commonSrvc: CommonService,
    private util: UtilService,
    private authSrvc: AuthService,
    private notificationService: NotificationService
  ) {}

  onCategoryChange(ev: any) {
    this.getProjects(1);
  }
  ngOnInit(): void {
    forkJoin([
      this.agentSrvc.getProjectsForFilter(this.property_category),
      this.agentSrvc.getBuyerLeads(
        this.project_id,
        this.page,
        encodeURIComponent(this.search),
        this.property_category
      ),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([projectRes, leadsRes, notificationRes]) => {
        if (projectRes && projectRes.status == 200) {
          this.projects = projectRes.data || [];
          this.projects.unshift({ project_id: '', project_name: 'All' });
          this.project_id = '';
        }
        if (leadsRes && leadsRes.status == 200) {
          this.totalItems = leadsRes.data.totalItems || 0;
          this.leads = leadsRes.data.results || [];
        }
        if (notificationRes && notificationRes.status == 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
      });
  }
  getProjects(fromCatChange: any = 0) {
    this.agentSrvc.getProjectsForFilter(this.property_category).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.projects = res.data || [];
          this.projects.unshift({ project_id: '', project_name: 'All' });
          this.project_id = '';
          if (fromCatChange == 1) {
            this.getBuyerLeads();
          }
        }
      },
      error: (err) => {
        console.log(err);
        this.projects = [];
        this.projects.unshift({ project_id: '', project_name: 'All' });
        this.project_id = '';
      },
    });
  }

  getBuyerLeads() {
    this.agentSrvc
      .getBuyerLeads(
        this.project_id,
        this.page,
        encodeURIComponent(this.search),
        this.property_category
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.totalItems = res.data.totalItems;
            this.leads = res.data.results;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }
  searchByText() {
    this.getBuyerLeads();
  }
  changeProject(ev: any) {
    this.project_id = ev.target.value;
    this.getBuyerLeads();
  }
  loadPage(page: number) {
    this.page = page;
    this.getBuyerLeads();
    window.scrollTo(0, 0);
  }

  viewProperty(id: number, project_id: number) {
    this.commonSrvc.setInLocal('property_category', this.property_category);
    this.router.navigate(['/agent/view-property/'], {
      queryParams: {
        project_id: project_id,
        id: id,
        deviceType: 'web',
        e: this.loginUserDetails.encryptEmail,
        p: this.loginUserDetails.pin,
      },
    });
  }
}
