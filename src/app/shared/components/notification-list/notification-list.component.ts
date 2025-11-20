import { Component, OnInit } from '@angular/core';
import { CommonService } from '../../services';

@Component({
  selector: 'app-notification-list',
  templateUrl: './notification-list.component.html',
  styleUrls: ['./notification-list.component.scss']
})
export class NotificationListComponent implements OnInit {
page:number = 1;
record_per_page:number = 10;
totalItems:number = 0;
notificationList:any = [];
constructor(public commonSrvc:CommonService) {
}

ngOnInit() {
this.getNotificationList();
}

getNotificationList() {
this.commonSrvc.getNotificationList(this.page, this.record_per_page).subscribe({
next: (res: any) => {
if (res.status == 200) {
this.notificationList = this.notificationList.concat(res.data.results);
this.totalItems = res.data.totalItems;
}
},
error: (error: any) => {
console.log('error***', error);
}
});
}

loadMore() {
  this.page++;
  this.getNotificationList();
}

read(id:any, is_read:any){
  console.log('id', id, 'is_read', is_read)
  if(is_read == 1)
    return;
  this.commonSrvc.readNotification(id).subscribe({
    next: (res: any) => {
      if (res.status == 200) {
        this.notificationList = [];
        this.page = 1;
        this.getNotificationList();
      }
    }
});
}

}
