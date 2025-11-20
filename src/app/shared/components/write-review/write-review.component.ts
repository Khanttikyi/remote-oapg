import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-write-review',
  templateUrl: './write-review.component.html',
  styleUrls: ['./write-review.component.scss'],
})
export class WriteReviewComponent {
  ratings: any = '0';
  review: any = '';
  submitted: boolean = false;
  constructor(private activeModal: NgbActiveModal) {}

  ratingChange(ev: any) {
    if (ev.target.checked) {
      this.ratings = ev.target.value;
    } else {
      this.ratings = ev.target.value - 1;
    }
  }

  dismiss() {
    this.activeModal.dismiss();
  }

  submit() {
    this.submitted = true;
    if (this.ratings == '0') return;
    this.activeModal.close({ ratings: this.ratings, review: this.review });
  }
}
