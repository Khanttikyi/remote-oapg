import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  OnInit,
} from '@angular/core';
import {
  NgbActiveModal,
  NgbModal,
  NgbModalOptions,
  NgbPanelChangeEvent,
} from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { CommonService } from '../../services';
import { AgentPropertiesComponent } from '../agent-properties/agent-properties.component';

@Component({
  selector: 'app-assign-property-to-agent',
  templateUrl: './assign-property-to-agent.component.html',
  changeDetection: ChangeDetectionStrategy.Default,
  styleUrls: ['./assign-property-to-agent.component.scss'],
})
export class AssignPropertyToAgentComponent implements OnInit {
  project_category: any = '1';
  @Input() agent_id: any;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  projects: any = [];
  isMasterSel: any = [];
  checkedPropertyList: any = [];
  page: number = 1;
  record_per_page: number = 10;
  search: string = '';
  totalItems: any = 0;
  constructor(
    private activeModal: NgbActiveModal,
    public commonSrvc: CommonService,
    private cdr: ChangeDetectorRef,
    private modalService: NgbModal
  ) {}

  ngOnInit(): void {
    if (this.agent_id) {
      this.getAgentProjectList();
    }
  }

  onCategoryChange(ev: any) {
    this.getAgentProjectList();
  }

  searchByText() {
    this.getAgentProjectList();
  }

  loadPage(page: number) {
    this.page = page;
    this.getAgentProjectList();
  }

  getAgentProjectList() {
    this.commonSrvc.getProjectListForAssign(this.project_category,this.page,this.record_per_page,encodeURIComponent(this.search)).subscribe({
      next: (res) => {
        if (res.status == 200 && res.data) {
          this.projects = res.data.results;
          this.totalItems = res.data.totalItems;
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  close() {
    this.activeModal.dismiss();
  }

  getProperties(project_id: any, project_name:any) {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      AgentPropertiesComponent,
      ngbModalOptions
    );
    modalRef.componentInstance.agent_id = this.agent_id;
    modalRef.componentInstance.project_id = project_id;
    modalRef.componentInstance.property_category = this.project_category;
    modalRef.componentInstance.project_name = project_name;
    modalRef.result
      .then((result: any) => {
        this.activeModal.close(result);
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }
}
