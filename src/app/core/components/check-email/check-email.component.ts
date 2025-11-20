import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-check-email',
  templateUrl: './check-email.component.html',
  styleUrls: ['./check-email.component.scss'],
})
export class CheckEmailComponent {
  deviceType: any='web';
  constructor(private route: ActivatedRoute, private authSrvc: AuthService) {
    this.deviceType = this.route.snapshot.paramMap.get('deviceType');
  }

  sendEmailAgain() {
    const userEmail = this.route.snapshot.paramMap.get('email');
    this.authSrvc.resendEmail(1,userEmail).subscribe({ 
      next: (res: any) => {},
      error: (err: any) => {
      }, 
    });
  }
}
