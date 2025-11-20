import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { CommonService } from '../../services';

@Component({
  selector: 'app-assign-agent-to-property',
  templateUrl: './assign-agent-to-property.component.html',
  styleUrls: ['./assign-agent-to-property.component.scss'],
})
export class AssignAgentToPropertyComponent implements OnInit {
  @Input() propertyId: any;
  agents: any = [];
  agentId: any;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  constructor(
    private activeModal: NgbActiveModal,
    private commonSrvc: CommonService
  ) {}

  ngOnInit(): void {
    this.getUnAssignedAgents();
  }

  getUnAssignedAgents() {
    this.commonSrvc.getUnAssignedAgents(this.propertyId).subscribe({
      next: (res) => {
        if (res.status == 200 && res.data) {
          this.agents = res.data;
          if (this.agents && this.agents.length > 0) {
            this.agentId = this.agents[0].agent_id;
          }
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

  assignAgent() {
    this.activeModal.close(this.agentId);
  }
}
