import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { catchError, forkJoin, of } from 'rxjs';
import { ConfirmationDialogComponent } from 'src/app/shared/components/confirmation-dialog/confirmation-dialog.component';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { ProjectService } from '../../services/project.service';

@Component({
  selector: 'app-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent {
  isFilterOpen: boolean = false;
  page = 1;
  totalItems: any = 0;
  projects: any = [];
  statusMaster: any = [];
  typeMaster: any = [];
  suburbMaster: any = [];
  entityMaster: any = [];
  search: string = '';
  status: any = '';
  type: any = '';
  entity_id: any = '';
  fromFilter: any = 0;
  project_category: any = '1';
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  constructor(
    private commonSrvc: CommonService,
    private projectSrvc: ProjectService,
    private modalService: NgbModal,
    private router: Router,
    private route: ActivatedRoute,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    this.loadInitialData();
  }

  onCategoryChange(ev:any) {
    this.loadMastersAndProjects();
  }

  addDefaultOptions() {
    const defaultOption = { id: '', name: 'All' };
    this.statusMaster.unshift(defaultOption);
    this.typeMaster.unshift(defaultOption);
    this.suburbMaster.unshift(defaultOption);
    this.entityMaster.unshift(defaultOption);
  }

  initializeMasters(masters: any) {
    this.statusMaster = masters.statusMaster;
    this.typeMaster = masters.typeMaster;
    this.suburbMaster = masters.suburbMaster;
    this.entityMaster = masters.entityMaster;
    this.addDefaultOptions();
  }

  handleProjectResponse(projectRes: any) {
    if (projectRes && projectRes.status === 200) {
      this.projects = projectRes.data.results || [];
      this.totalItems = projectRes.data.totalItems || 0;
      this.fromFilter = projectRes.data.fromFilter || 0;
    } else {
      this.projects = [];
      this.totalItems = 0;
    }
  }

  handleMasterResponse(masterRes: any) {
    if (masterRes && masterRes.status === 200) {
      const masters = {
        statusMaster: masterRes.data.statusMaster || [],
        typeMaster: masterRes.data.typeMaster || [],
        suburbMaster: masterRes.data.suburbMaster || [],
        entityMaster: masterRes.data.entityMaster || [],
      };
      this.commonSrvc.setInLocal('projectMasters', masters);
      this.initializeMasters(masters);
    }
  }

  loadInitialData() {
    const mastersData = this.commonSrvc.getFromLocal('projectMasters');
    if (mastersData) {
      this.initializeMasters(mastersData);
    }
    this.entity_id = this.route.snapshot.paramMap.get('entityId')?.trim() || '';
    forkJoin([
      this.projectSrvc.getProjectMasters(this.project_category),
      this.projectSrvc.listProjects(this.page, 6, encodeURIComponent(this.search), this.status, this.type, this.entity_id, this.project_category),
      this.commonSrvc.getNotificationCount(),
    ]).pipe(
      catchError(error => this.commonSrvc.handleError(error))
    ).subscribe(([masterRes, projectRes, notificationRes]) => {
      this.handleMasterResponse(masterRes);
      this.handleProjectResponse(projectRes);
      if (notificationRes && notificationRes.status === 200) {
        this.notificationService.setNotificationCount(notificationRes.data);
      }
    });
  }

  getProjectMasters() {
    this.projectSrvc.getProjectMasters(this.project_category).subscribe({
      next: (res: any) => {
        if (res.status == 200 && res.data) {
          const masters = {
            statusMaster: res.data.statusMaster,
            typeMaster: res.data.typeMaster,
            suburbMaster: res.data.suburbMaster,
            entityMaster: res.data.entityMaster,
          };
          this.commonSrvc.setInLocal('projectMasters', masters);
          this.statusMaster = res.data.statusMaster;
          this.typeMaster = res.data.typeMaster;
          this.suburbMaster = res.data.suburbMaster;
          this.entityMaster = res.data.entityMaster;
          this.statusMaster.unshift({ id: '', name: 'All' });
          this.typeMaster.unshift({ id: '', name: 'All' });
          this.suburbMaster.unshift({ id: '', name: 'All' });
          this.entityMaster.unshift({ id: '', name: 'All' });
          
        }
      },
      error: (err: any) => {},
    });
  }

  onEntityChange(ev: any) {
    this.entity_id = ev.target.value;
    this.onFilterChange();
  }

  onStatusChange(ev: any) {
    this.status = ev.target.value;
    this.onFilterChange();
  }

  onTypeChange(ev: any) {
    this.type = ev.target.value;
    this.onFilterChange();
  }

  loadMastersAndProjects() {
    forkJoin([
      this.projectSrvc.getProjectMasters(this.project_category),
      this.projectSrvc.listProjects(this.page, 6, encodeURIComponent(this.search), this.status, this.type, this.entity_id, this.project_category),
    ]).pipe(
      catchError(error => this.commonSrvc.handleError(error))
    ).subscribe(([masterRes, projectRes]) => {
      this.handleMasterResponse(masterRes);
      this.handleProjectResponse(projectRes);
    });
  }

  getProjects() {
    this.projectSrvc.listProjects(this.page, 6, encodeURIComponent(this.search), this.status, this.type, this.entity_id, this.project_category)
      .subscribe({
        next: (res: any) => this.handleProjectResponse(res),
        error: (err: any) => console.error('Error fetching projects', err),
      });
  }

  onFilterChange() {
    this.page = 1;
    this.getProjects();
  }

  searchByText() {
    this.onFilterChange();
  }

  loadPage(page: number) {
    this.page = page;
    this.getProjects();
    window.scrollTo(0, 0);
  }

  confirmDelete(id: any) {
    const modalRef = this.modalService.open(ConfirmationDialogComponent, {
      backdrop: 'static',
      keyboard: false,
    } as NgbModalOptions);
    modalRef.result.then((result: any) => {
      if (result) {
        this.deleteProject(id);
      }
    }).catch(() => console.log('Delete cancelled'));
  }

  deleteProject(id: number) {
    this.projectSrvc.deleteProject(id).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.getProjects();
        }
      },
      error: (err: any) => {},
    });
  }

  addProperty(project_id: number, project_name: string) {
    this.commonSrvc.setInLocal('property_category', this.project_category);
    this.projectSrvc.project_name = project_name;
    this.router.navigate(['/builder/add-property/', project_id, 0]);
  }

  addEditProject(navigation_path: any) {
    this.commonSrvc.setInLocal('property_category', this.project_category);
    this.router.navigate([navigation_path]);
  }

  viewProject(navigation_path: any) {
    this.commonSrvc.setInLocal('property_category', this.project_category);
    this.router.navigate([navigation_path]);
  }

}
