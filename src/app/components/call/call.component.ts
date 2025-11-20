import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-call',
  templateUrl: './call.component.html',
  styleUrls: ['./call.component.scss'],
})
export class CallComponent {
  call_type: any;
  constructor(private route: ActivatedRoute) {
    this.route.paramMap.subscribe(params => {
      // Retrieve the value of call_type from the paramMap
      this.call_type = params.get('call_type');
      
      // Now you can use the value of call_type as needed
      console.log('call_type:', this.call_type);
    });
  }
}
