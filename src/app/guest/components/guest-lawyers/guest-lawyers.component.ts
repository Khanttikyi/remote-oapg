import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-guest-lawyers',
  templateUrl: './guest-lawyers.component.html',
  styleUrls: ['./guest-lawyers.component.scss']
})
export class GuestLawyersComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  lawyers: any = [];
  lawyers_copy: any = [];
  constructor(public commonSrvc: CommonService, private router:Router) {}

  ngOnInit(): void {
    this.getGuestLawyers();
  }

  getGuestLawyers(){
  this.commonSrvc.guest_lawyers(1,12,'').subscribe({
    next:(res)=>{
    if (res.status == 200) {
      this.lawyers = res.data.results;
      this.lawyers_copy = res.data.results.length > 9 ? res.data.results.slice(0,9) : res.data.results;
    }
    },
    error:(err)=>{

    }
  })
  }
  navigateToLawyerDetail(lawyerId: any) {
    let encryptedLawyerId: any = this.commonSrvc.encryptQueryParams(lawyerId);
    this.router.navigate(['/view-lawyer-properties'], {
      queryParams: { lawyerId: encryptedLawyerId },
    });
  }
}
