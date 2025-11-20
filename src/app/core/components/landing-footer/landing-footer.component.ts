import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-landing-footer',
  templateUrl: './landing-footer.component.html',
  styleUrls: ['./landing-footer.component.scss'],
})
export class LandingFooterComponent {
  FRONT_SITE_URL: any = environment.FRONT_SITE_URL;
  currentYear: any = new Date().getFullYear();
  previousYear: any = this.currentYear - 1;
  user: any;
  constructor(private router: Router, public commonSrvc: CommonService) {
    this.user = this.commonSrvc.getFromLocal('currentUser');
  }

  navigateToSearch(category: any) {
    if (this.user && this.user.role_id == 2) {
      this.router.navigate(['/agent/search-result'], {
        queryParams: {
          property_category: category,
        },
      });
    } else if (this.user && this.user.role_id == 3) {
      this.router.navigate(['/buyer/search-result'], {
        queryParams: {
          property_category: category,
        },
      });
    } else if (!this.user) {
      this.router.navigate(['/guest/search'], {
        queryParams: {
          category: category,
          search: '',
        },
      });
    }
  }

  navigateToSellers() {
    if (this.user && this.user.role_id == 2) {
      this.router.navigate(['/agent/my-builders']);
    }
    // else if (this.user && this.user.role_id == 3) {
    //   this.router.navigate(['/buyer/search-result'], {
    //     queryParams: {
    //       property_category: category,
    //     },
    //   });
    // }
    else if (!this.user) {
      this.router.navigate(['/guest/sellers']);
    }
  }

  navigateToLawyers() {
    // if (this.user && this.user.role_id == 2) {
    //   this.router.navigate(['/agent/my-builders']);
    // }
    if (this.user && this.user.role_id == 3) {
      this.router.navigate(['/buyer/lawyers']);
    } else if (!this.user) {
      this.router.navigate(['/guest/lawyers']);
    }
  }

  navigateToBrokers() {
    // if (this.user && this.user.role_id == 2) {
    //   this.router.navigate(['/agent/my-builders']);
    // }
    if (this.user && this.user.role_id == 3) {
      this.router.navigate(['/buyer/brokers']);
    } else if (!this.user) {
      this.router.navigate(['/guest/brokers']);
    }
  }
}
