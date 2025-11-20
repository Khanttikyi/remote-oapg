import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { CommonService } from '../../services';

@Component({
  selector: 'app-assign-lawyer-to-property',
  templateUrl: './assign-lawyer-to-property.component.html',
  styleUrls: ['./assign-lawyer-to-property.component.scss']
})
export class AssignLawyerToPropertyComponent {
  @Input() propertyId: any;
  lawyers: any = [];
  lawyerId: any;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  constructor(
    private activeModal: NgbActiveModal,
    private commonSrvc: CommonService
  ) {}

  ngOnInit(): void {
    this.getUnAssignedLawyers();
  }

  getUnAssignedLawyers() {
    this.commonSrvc.getUnAssignedLawyers(this.propertyId).subscribe({
      next: (res) => {
        if (res.status == 200 && res.data) {
          this.lawyers = res.data;
          if (this.lawyers && this.lawyers.length > 0) {
            this.lawyerId = this.lawyers[0].lawyer_id;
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

  assignLawyer() {
    this.activeModal.close(this.lawyerId);
  }
}
