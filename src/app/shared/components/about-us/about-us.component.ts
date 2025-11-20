import { Component } from '@angular/core';
import { CommonService } from '../../services';

@Component({
  selector: 'app-about-us',
  templateUrl: './about-us.component.html',
  styleUrls: ['./about-us.component.scss'],
})
export class AboutUsComponent {
  user: any = this.commonSrvc.getFromLocal('currentUser');
  constructor(public commonSrvc: CommonService) {}
}
