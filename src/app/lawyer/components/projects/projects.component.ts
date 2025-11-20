import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { ProjectService } from '../../services/project.service';

@Component({
  selector: 'app-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit {
  page = 1;
  totalItems: any = 0;
  projects: any = [];
  typeMaster: any = [];
  search: string = '';
  status: any = '';
  type: any = '';
  fromFilter: any = 0;
  project_category: any = '1';
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  showFilter:boolean = false;
  constructor(
    private projectSrvc: ProjectService,
    private router: Router,
    private route: ActivatedRoute,
    private commonSrvc: CommonService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {}

  onCategoryChange(ev: any) {
    this.loadInitialData();
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData(): void {
    forkJoin([
      this.projectSrvc.getProjectMasters(this.project_category),
      this.projectSrvc.listProjects(
        this.page,
        6,
        encodeURIComponent(this.search),
        this.type,
        this.project_category
      ),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([masterRes, projectRes, notificationRes]) => {
        this.handleProjectMastersResponse(masterRes);
        this.handleProjectListResponse(projectRes);
        this.handleNotificationResponse(notificationRes);
      });
  }

  handleProjectMastersResponse(response: any): void {
    if (response && response.status === 200) {
      this.typeMaster = response.data.typeMaster || [];
      this.typeMaster.unshift({ id: '', name: 'All' });
    }
  }

  handleProjectListResponse(response: any): void {
    if (response && response.status === 200) {
      this.projects = response.data.results || [];
      this.totalItems = response.data.totalItems || 0;
      this.fromFilter = response.data.fromFilter || 0;
    }
  }

  handleNotificationResponse(response: any): void {
    if (response && response.status === 200) {
      this.notificationService.setNotificationCount(response.data);
    }
  }
  
  getProjectMasters() {
    this.projectSrvc.getProjectMasters(this.project_category).subscribe({
      next: (res: any) => {
        if (res.status == 200 && res.data) {
          this.typeMaster = res.data.typeMaster;
          this.typeMaster.unshift({ id: '', name: 'All' });
        }
      },
      error: (err: any) => {},
    });
  }

  getProjects(search: string = '', type: number = 0, page: number = 1) {
    this.projectSrvc
      .listProjects(
        this.page,
        6,
        encodeURIComponent(search),
        type,
        this.project_category
      )
      .subscribe({
        next: (res) => this.handleProjectListResponse(res),
        error: (err) => console.error('Error loading projects:', err),
      });
  }

  onTypeChange(ev: any) {
    this.type = ev.target.value;
    this.getProjects(this.search, this.type);
  }

  searchByText() {
    this.getProjects(this.search, this.type);
  }

  loadPage(page: number) {
    this.page = page;
    this.getProjects(this.search, this.type);
    window.scrollTo(0, 0);
  }

  view_project(project_id: any) {
    this.commonSrvc.setInLocal('property_category', this.project_category);
    this.router.navigate(['/lawyer/view-project/', project_id]);
  }
}
