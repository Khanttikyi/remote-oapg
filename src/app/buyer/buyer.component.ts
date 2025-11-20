import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-buyer',
  templateUrl: './buyer.component.html',
  styleUrls: ['./buyer.component.scss']
})
export class BuyerComponent {
constructor(private router:Router) {
  // this.router.navigate(['/my-profile/3']);
 }
}
