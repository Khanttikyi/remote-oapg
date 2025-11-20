import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { AgentService } from '../../services/agent.service';

@Component({
  selector: 'app-assign-agent-to-deal',
  templateUrl: './assign-agent-to-deal.component.html',
  styleUrls: ['./assign-agent-to-deal.component.scss'],
})
export class AssignAgentToDealComponent implements OnInit {
  @Input() property_id: any;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  active: any = 1;
  search: string = '';
  agents: any = [];
  preferedAgents: any = [];
  page: number = 1;
  record_per_page: number = 10;
  totalItems: number = 0;
  fromFilter: any = 0;
  constructor(
    private activeModal: NgbActiveModal,
    private agentSrvc: AgentService
  ) {}

  ngOnInit(): void {
    this.getAgents(0);
  }

  navChange(event: any) {
    this.active = event.nextId;
    this.search = '';
    this.agents = [];
    this.preferedAgents = [];
    this.page = 1;
    this.record_per_page = 10;
    this.totalItems = 0;
    if (this.active == 1) {
      this.getAgents(0);
    }
    if (this.active == 2) {
      this.getAgents(1);
    }
  }

  close() {
    this.activeModal.dismiss();
  }

  getAgents(isTrusted: any) {
    this.agentSrvc
      .listAgents(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search),
        this.property_id,
        isTrusted
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data.results.length > 0) {
            if (isTrusted == 0) {
              if (this.search == '') {
                this.agents = this.agents.concat(res.data.results);
                this.totalItems = res.data.totalItems;
                this.fromFilter = res.data.isFromFiltered;
              } else {
                this.agents = res.data.results;
                this.totalItems = res.data.totalItems;
                this.fromFilter = res.data.isFromFiltered;
              }
            } else if (isTrusted == 1) {
              if (this.search == '') {
                this.preferedAgents = this.preferedAgents.concat(
                  res.data.results
                );
                this.totalItems = res.data.totalItems;
                this.fromFilter = res.data.isFromFiltered;
              } else {
                this.preferedAgents = res.data.results;
                this.totalItems = res.data.totalItems;
                this.fromFilter = res.data.isFromFiltered;
              }
            }
          } else if (
            res.status == 200 &&
            res.data &&
            res.data.results.length == 0
          ) {
            if (isTrusted == 0) {
              if (this.search == '') {
                this.agents = this.agents.concat(res.data.results);
                this.totalItems = res.data.totalItems;
                this.fromFilter = res.data.isFromFiltered;
              } else {
                this.agents = res.data.results;
                this.totalItems = res.data.totalItems;
                this.fromFilter = res.data.isFromFiltered;
              }
            }
            if (isTrusted == 1) {
              if (this.search == '') {
                this.preferedAgents = this.preferedAgents.concat(
                  res.data.results
                );
                this.totalItems = res.data.totalItems;
                this.fromFilter = res.data.isFromFiltered;
              } else {
                this.preferedAgents = res.data.results;
                this.totalItems = res.data.totalItems;
                this.fromFilter = res.data.isFromFiltered;
              }
            }
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  assignAgentToDeal(agent_id: any) {
    this.agentSrvc.assignAgentToThisDeal(this.property_id, agent_id).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.activeModal.close(agent_id);
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  onScroll() {
    this.page++;
    if (this.active == 1) {
      this.getAgents(0);
    }
    if (this.active == 2) {
      this.getAgents(1);
    }
  }

  searchByText() {
    if (this.search == '' || this.search.length > 2) {
      this.page = 1;
      if (this.active == 1) {
        this.getAgents(0);
      }
      if (this.active == 2) {
        this.getAgents(1);
      }
    }
  }
}
