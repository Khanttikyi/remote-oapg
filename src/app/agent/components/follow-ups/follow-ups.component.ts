import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-follow-ups',
  templateUrl: './follow-ups.component.html',
  styleUrls: ['./follow-ups.component.scss'],
})
export class FollowUpsComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  page: number = 1;
  record_per_page: number = 10;
  totalItems: number = 0;
  follow_ups: any = [];
  constructor(public commonSrvc: CommonService, private router:Router) {}

  ngOnInit(): void {
    this.getFollowups();
  }

  getFollowups() {
    this.commonSrvc.getFollowUps(this.page, this.record_per_page).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.follow_ups = res.data.results;
          this.totalItems = res.data.totalItems;
        }
      },
      error(err) {
        console.log(err);
      },
    });
  }

  loadPage(page: number) {
    this.page = page;
    this.getFollowups();
  }

  navigateToMeeting(id:any,name:any, project_id:any, property_category:any){
    this.commonSrvc.setInLocal(
      'property_category',
      property_category
    );
    this.router.navigate(['/agent/meeting',id,project_id,encodeURIComponent(name)])
  }

}
