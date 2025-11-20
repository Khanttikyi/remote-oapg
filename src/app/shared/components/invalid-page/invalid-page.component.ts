import { Component } from '@angular/core';
import { CommonService } from '../../services';

@Component({
  selector: 'app-invalid-page',
  templateUrl: './invalid-page.component.html',
  styleUrls: ['./invalid-page.component.scss'],
})
export class InvalidPageComponent {
  user: any;
  constructor(public commonSrvc: CommonService) {
    this.user = this.commonSrvc.getFromLocal('currentUser');
  }
}
