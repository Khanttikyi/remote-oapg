import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-check-forgot-email',
  templateUrl: './check-forgot-email.component.html',
  styleUrls: ['./check-forgot-email.component.scss'],
})
export class CheckForgotEmailComponent {
  email!: string;
  deviceType: any='web';
  constructor(private route: ActivatedRoute, private authSrvc: AuthService) {
    this.route.params.subscribe((params) => {
      this.email = params['email'];
    });
    this.deviceType = this.route.snapshot.paramMap.get('deviceType');
  }
  resendEmail(){
    this.authSrvc.forgotPassword(this.email).subscribe({
      next: (res) => {
      },
      error: (err) => {
        console.log(err);
      }
    });
  }
}
