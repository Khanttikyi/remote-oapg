import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/services';

@Component({
  selector: 'app-unsubscribe-mail',
  templateUrl: './unsubscribe-mail.component.html',
  styleUrls: ['./unsubscribe-mail.component.scss'],
})
export class UnsubscribeMailComponent implements OnInit {
  token: any;
  constructor(
    private route: ActivatedRoute,
    private router:Router,
    public commonSrvc: CommonService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.token = params['token'];
      if (this.token) {
        this.unsubscribe();
      }
    });
  }

  unsubscribe() {
    this.commonSrvc.unsubscribeFromMails(this.token).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.router.navigate(['/']);
        }
      },
      error(err) {
        console.log(err);
      },
    });
  }
}
