import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { environment } from 'src/environments/environment';
import { AgentService } from '../../services/agent.service';

@Component({
  selector: 'app-find-a-agent',
  templateUrl: './find-a-agent.component.html',
  styleUrls: ['./find-a-agent.component.scss'],
})
export class FindAAgentComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  agents: any = [];
  page: number = 1;
  record_per_page: number = 9;
  search: any = '';
  totalItems: any = 0;
  constructor(
    private agentSrvc: AgentService,
    public commonSrvc: CommonService,
    private router: Router,
    private util: UtilService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    forkJoin([
      this.agentSrvc
      .get_agents(this.page, this.record_per_page, encodeURIComponent(this.search)),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe(([agentListRes, notificationRes]) => {
        if (agentListRes.status == 200 && agentListRes.data) {
          this.agents = agentListRes.data.results;
          this.totalItems = agentListRes.data.totalItems;
        }
        if (notificationRes.status == 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
      });
  }

  get_agents() {
    this.agentSrvc
      .get_agents(this.page, this.record_per_page, encodeURIComponent(this.search))
      .subscribe({
        next: (res: any) => {
          if (res.status == 200) {
            this.agents = res.data.results;
            this.totalItems = res.data.totalItems;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  searchByText() {
    this.get_agents();
  }

  loadPage(page: number) {
    this.page = page;
    window.scrollTo(0, 0);
    this.get_agents();
  }

  navigateToAgentProperties(agentId: any) {
    let encryptedAgentId:any = this.commonSrvc.encryptQueryParams(agentId);
    this.router.navigate(['/view-agent-properties'], {
      queryParams: { agentId: encryptedAgentId },
    });
  }

}
