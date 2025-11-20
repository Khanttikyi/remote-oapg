import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-timer',
  templateUrl: './timer.component.html',
  styleUrls: ['./timer.component.scss'],
})
export class TimerComponent implements OnInit, OnDestroy {
  @Input() expiryDate: any;
  @Input() timeline_status:any
  @Output() expiredEmitter = new EventEmitter<boolean>();
  days: number = 0;
  hours: number = 0;
  minutes: number = 0;
  expired: boolean = false;
  private intervalId: any;
  constructor() {}

  ngOnInit(): void {
    this.calculateTimeRemaining();
    this.intervalId = setInterval(() => this.calculateTimeRemaining(), 1000);
  }

  calculateTimeRemaining() {
    if (this.expiryDate) {
      const now = new Date();
  
      // Set the time portion of both dates to midnight (00:00:00)
      const expiryDateMidnight = new Date(this.expiryDate);
      // expiryDateMidnight.setHours(0, 0, 0, 0);
      // now.setHours(0, 0, 0, 0);
  
      // Add 1 day to the expiry date
      expiryDateMidnight.setDate(expiryDateMidnight.getDate() + 1);
  
      const timeDifference = expiryDateMidnight.getTime() - now.getTime();
      if (timeDifference >= 0) {
        this.days = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
        this.hours = Math.floor(
          (timeDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
        );
        this.minutes = Math.floor(
          (timeDifference % (1000 * 60 * 60)) / (1000 * 60)
        );
      } else {
        this.days = this.hours = this.minutes = 0;
        this.expired = true;
        clearInterval(this.intervalId);
        this.expiredEmitter.emit(this.expired);
      }
    } else {
      this.days = this.hours = this.minutes = 0;
      this.expired = true;
      clearInterval(this.intervalId);
      this.expiredEmitter.emit(this.expired);
    }
  }
  
  

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }
}
