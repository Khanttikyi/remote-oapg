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
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  showFilter:boolean = false;
  project_category: any = '1';
  constructor(
    private projectSrvc: ProjectService,
    private router: Router,
    private route: ActivatedRoute,
    private commonSrvc: CommonService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {}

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

  onCategoryChange(event: any): void {
    this.project_category = event.target.value;
    this.loadProjects();
  }

  onTypeChange(event: any): void {
    this.type = event.target.value;
    this.loadProjects();
  }

  searchByText(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.projectSrvc
      .listProjects(
        this.page,
        6,
        encodeURIComponent(this.search),
        this.type,
        this.project_category
      )
      .subscribe({
        next: (res) => this.handleProjectListResponse(res),
        error: (err) => console.error('Error loading projects:', err),
      });
  }

  loadPage(page: number): void {
    this.page = page;
    this.loadProjects();
    window.scrollTo(0, 0);
  }

  viewProject(projectId: any): void {
    this.commonSrvc.setInLocal('property_category', this.project_category);
    this.router.navigate(['/broker/view-project/', projectId]);
  }
}
