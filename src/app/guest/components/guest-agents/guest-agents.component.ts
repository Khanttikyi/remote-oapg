import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-guest-agents',
  templateUrl: './guest-agents.component.html',
  styleUrls: ['./guest-agents.component.scss'],
})
export class GuestAgentsComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  agents: any = [];
  agents_copy: any = [];
  constructor(public commonSrvc: CommonService, private router: Router) {}

  ngOnInit(): void {
    this.getGuestAgents();
  }

  getGuestAgents() {
    this.commonSrvc.guest_agents(1, 12, '').subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.agents = res.data.results;
          this.agents_copy =
            res.data.results.length > 9
              ? res.data.results.slice(0, 9)
              : res.data.results;
        }
      },
      error: (err) => {},
    });
  }

  navigateToAgentProperties(agentId: any) {
    let encryptedAgentId:any = this.commonSrvc.encryptQueryParams(agentId);
    this.router.navigate(['/view-agent-properties'], {
      queryParams: { agentId: encryptedAgentId },
    });
  }
}
