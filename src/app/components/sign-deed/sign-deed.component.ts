import { Component, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/services';

@Component({
  selector: 'app-sign-deed',
  templateUrl: './sign-deed.component.html',
  styleUrls: ['./sign-deed.component.scss']
})
export class SignDeedComponent implements OnInit {
constructor(private commonSrvc:CommonService) { }
deed_status:any;
  ngOnInit(): void {
this.checkDeedStatus();
  }

  checkDeedStatus(){
    let data: any = this.commonSrvc.getFromLocal('currentUser');
    this.commonSrvc.getAgentDeedStatus().subscribe({
      next: (res) => {
        if (res.status == 200 && res.data) {
          data.deed_status = res.data;
          this.deed_status = res.data;
          this.commonSrvc.setInLocal('currentUser', data);
          this.commonSrvc.setUser(data);
          if (data.deed_status && (data.deed_status.agent_status == 'completed' && data.deed_status.admin_status == 'completed')) {
            this.commonSrvc.navigateByRole(data.role_id);
          }
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

}
