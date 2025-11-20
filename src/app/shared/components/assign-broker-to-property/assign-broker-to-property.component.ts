import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { CommonService } from '../../services';

@Component({
  selector: 'app-assign-broker-to-property',
  templateUrl: './assign-broker-to-property.component.html',
  styleUrls: ['./assign-broker-to-property.component.scss']
})
export class AssignBrokerToPropertyComponent {
  @Input() propertyId: any;
  brokers: any = [];
  brokerId: any;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  constructor(
    private activeModal: NgbActiveModal,
    private commonSrvc: CommonService
  ) {}

  ngOnInit(): void {
    this.getUnAssignedBrokers();
  }

  getUnAssignedBrokers() {
    this.commonSrvc.getUnAssignedBrokers(this.propertyId).subscribe({
      next: (res) => {
        if (res.status == 200 && res.data) {
          this.brokers = res.data;
          if (this.brokers && this.brokers.length > 0) {
            this.brokerId = this.brokers[0].broker_id;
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

  assignBroker() {
    this.activeModal.close(this.brokerId);
  }
}
