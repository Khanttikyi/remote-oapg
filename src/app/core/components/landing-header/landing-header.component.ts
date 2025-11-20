import { Component, Input } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

@Component({
  selector: 'app-landing-header',
  templateUrl: './landing-header.component.html',
  styleUrls: ['./landing-header.component.scss']
})
export class LandingHeaderComponent {
@Input() headerClass!: string;
  menutoggle: boolean = false;
  url: string = '';
  constructor(
    public router:Router
  ) { 
    this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationEnd) {
        this.url = event.url;
      }
    });
  }

  navigateToSearch(category:any){
    this.router.navigate(['/guest/search'], {
      queryParams: {
        category: category,
        search: '',
      },
    });
  }

}
