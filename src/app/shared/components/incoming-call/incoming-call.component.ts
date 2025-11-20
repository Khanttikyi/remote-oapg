import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-incoming-call',
  templateUrl: './incoming-call.component.html',
  styleUrls: ['./incoming-call.component.scss'],
})
export class IncomingCallComponent {
  @Input() callData: any;
  private callInitiationTime!: number; // Variable to store the call initiation time
  private callTimeoutDuration: number = 30 * 1000; // Timeout duration in milliseconds (30 seconds)
  private callTimeoutTimer: any; // Variable to store the timer ID
  constructor(
    private activeModal: NgbActiveModal,
    private notificationSrvc: NotificationService,
    private router: Router
  ) {
    // Record the call initiation time
    this.callInitiationTime = Date.now();
    // Start the timer to check for timeout
    this.startCallTimeoutTimer();
  }

  abortCall() {
    console.log('abort call');
    this.notificationSrvc.stopRingtone();
    clearInterval(this.callTimeoutTimer);
    this.activeModal.close(false);
  }

  receiveCall() {
    this.notificationSrvc.stopRingtone();
    console.log('receive call');
    clearInterval(this.callTimeoutTimer);
    this.activeModal.close(true);
  }

  // Function to start the timer for call timeout
  startCallTimeoutTimer() {
    // Start a timer to check for timeout every second
    this.callTimeoutTimer = setInterval(() => {
      // Calculate the elapsed time since call initiation
      const elapsedTime = Date.now() - this.callInitiationTime;

      // Check if the elapsed time exceeds the timeout duration
      if (elapsedTime >= this.callTimeoutDuration) {
        this.abortCall();
      }
    }, 1000); // Check every second
  }
}
