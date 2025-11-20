import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-guest-brokers',
  templateUrl: './guest-brokers.component.html',
  styleUrls: ['./guest-brokers.component.scss'],
})
export class GuestBrokersComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  brokers: any = [];
  brokers_copy: any = [];
  constructor(public commonSrvc: CommonService, private router: Router) {}

  ngOnInit(): void {
    this.getGuestLawyers();
  }

  getGuestLawyers() {
    this.commonSrvc.guest_brokers(1, 12, '').subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.brokers = res.data.results;
          this.brokers_copy =
            res.data.results.length > 9
              ? res.data.results.slice(0, 9)
              : res.data.results;
        }
      },
      error: (err) => {},
    });
  }

  navigateToBrokerDetail(brokerId: any) {
    let encryptedBrokerId: any = this.commonSrvc.encryptQueryParams(brokerId);
    this.router.navigate(['/view-broker-properties'], {
      queryParams: { brokerId: encryptedBrokerId },
    });
  }
}
