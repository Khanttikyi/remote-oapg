import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { catchError, forkJoin, of } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { AssignPropertyToAgentComponent } from 'src/app/shared/components/assign-property-to-agent/assign-property-to-agent.component';
import { InviteAgentComponent } from 'src/app/shared/components/invite-agent/invite-agent.component';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { AgentService } from '../../services/agent.service';

@Component({
  selector: 'app-agents',
  templateUrl: './agents.component.html',
  styleUrls: ['./agents.component.scss'],
})
export class AgentsComponent {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  active: any = 1;
  page = 1;
  totalItems: any = 0;
  agents: any = [];
  invitedAgents: any = [];
  search: string = '';
  fromFilter: any = 0;
  loginUserDetails: any;
  totalAgents: any = 0;
  constructor(
    private router: Router,
    private agentService: AgentService,
    private modalService: NgbModal,
    public commonSrvc: CommonService,
    private authSrvc: AuthService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
    this.initializeData();
  }

  private initializeData(): void {
    forkJoin([
      this.agentService.listAgents(this.page, 10, encodeURIComponent(this.search)),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([agentRes, notificationRes]) => {
        if (agentRes.status === 200 && agentRes.data) {
          this.agents = agentRes.data.results;
          this.totalItems = agentRes.data.totalItems;
          this.fromFilter = agentRes.data.fromFilter;
          this.totalAgents = agentRes.data.totalAgentCount;
        }
        if (notificationRes?.status === 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
      });
  }

  navChange(event: any): void {
    this.active = event.nextId;
    this.resetFilters();
    if (this.active === 1) {
      this.getAgents();
    } else if (this.active === 2) {
      this.getInvitedAgents();
    }
  }

  private resetFilters(): void {
    this.page = 1;
    this.search = '';
    this.totalItems = 0;
    this.fromFilter = 0;
  }

  navigateToAgentDetail(agentId: any) {
    this.router.navigate(['/builder/agent-detail/'],{queryParams:{agentId:agentId, deviceType:'web', e:this.loginUserDetails.encryptEmail, p:this.loginUserDetails.pin}});
  }

  getAgents(): void {
    this.agentService.listAgents(this.page, 10, encodeURIComponent(this.search)).subscribe({
      next: (res) => {
        if (res.status === 200 && res.data) {
          this.agents = res.data.results;
          this.totalItems = res.data.totalItems;
          this.fromFilter = res.data.fromFilter;
          this.totalAgents = res.data.totalAgentCount;
        } else {
          this.resetAgents();
        }
      },
      error: (err) => console.error(err),
    });
  }

  private resetAgents(): void {
    this.totalItems = 0;
    this.agents = [];
  }


  getInvitedAgents(): void {
    this.agentService.listInvitedAgents(this.page, 10, encodeURIComponent(this.search)).subscribe({
      next: (res) => {
        if (res.status === 200 && res.data) {
          this.invitedAgents = res.data.results;
          this.totalItems = res.data.totalItems;
          this.fromFilter = res.data.fromFilter;
        } else {
          this.resetInvitedAgents();
        }
      },
      error: (err) => console.error(err),
    });
  }

  private resetInvitedAgents(): void {
    this.totalItems = 0;
    this.invitedAgents = [];
  }

  loadPage(page: number) {
    this.page = page;
    window.scrollTo(0, 0);
    if (this.active == 1) {
      this.getAgents();
    }
    if (this.active == 2) {
      this.getInvitedAgents();
    }
  }

  searchByText() {
    if (this.active == 1) {
      this.getAgents();
    }
    if (this.active == 2) {
      this.getInvitedAgents();
    }
  }

  inviteAgent(): void {
    const modalRef = this.modalService.open(InviteAgentComponent, {
      backdrop: 'static',
      keyboard: false,
    } as NgbModalOptions);
    modalRef.result
      .then((result: any) => {
        if (result) {
          this.sendRequestToAgent(result);
        }
      })
      .catch(() => console.log('cancelling'));
  }

  private sendRequestToAgent(data: any): void {
    this.agentService.inviteAgent(data.email, data.name, data.phone).subscribe({
      next: (res) => {
        if (res.status === 200) {
          this.updateAgentList();
        } else if (res.status === 230) {
          this.util.showWarning(res.message);
        }
      },
      error: (err) => console.error(err),
    });
  }

  private updateAgentList(): void {
    if (this.active === 1) {
      this.getAgents();
    } else if (this.active === 2) {
      this.getInvitedAgents();
    }
  }

  assignProperty(agentId: any): void {
    const modalRef = this.modalService.open(AssignPropertyToAgentComponent, {
      backdrop: 'static',
      keyboard: false,
    } as NgbModalOptions);
    modalRef.componentInstance.agent_id = agentId;
    modalRef.result
      .then((result: any) => {
        if (result?.length) {
          this.assignPropertyToAgent(agentId, result);
        }
      })
      .catch(() => console.log('cancelling'));
  }

  private assignPropertyToAgent(agentId: any, propertyIds: any): void {
    this.agentService.assignPropertyToAgent(agentId, propertyIds).subscribe({
      next: (res) => {
        if (res.status === 200) {
          this.getAgents();
        }
      },
      error: (err) => console.error(err),
    });
  }
}
