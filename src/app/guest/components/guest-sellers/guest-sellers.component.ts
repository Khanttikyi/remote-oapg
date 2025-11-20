import { Component, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-guest-sellers',
  templateUrl: './guest-sellers.component.html',
  styleUrls: ['./guest-sellers.component.scss'],
})
export class GuestSellersComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  sellers: any = [];
  sellers_copy: any = [];
  constructor(public commonSrvc: CommonService) {}

  ngOnInit(): void {
    this.getGuestSellers();
  }

  getGuestSellers(){
  this.commonSrvc.guest_sellers(1,12,'').subscribe({
    next:(res)=>{
    if (res.status == 200) {
      this.sellers = res.data.results;
      this.sellers_copy = res.data.results.length > 9 ? res.data.results.slice(0,9) : res.data.results;
    }
    },
    error:(err)=>{

    }
  })
  }

}
