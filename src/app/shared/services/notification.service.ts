import { HttpClient } from '@angular/common/http';
import { EventEmitter, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { SwPush } from '@angular/service-worker';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { BehaviorSubject, firstValueFrom, from, Observable, switchMap } from 'rxjs';
import { environment } from 'src/environments/environment';
import { IncomingCallComponent } from '../components/incoming-call/incoming-call.component';
import { CommonService } from './common.service';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private notificationPermission$ = new BehaviorSubject<number>(Notification.permission === 'granted' ? 1 : 0);
  // Define an event emitter
  audioCallComponent: EventEmitter<any> = new EventEmitter();
  videoCallComponent: EventEmitter<any> = new EventEmitter();
  callData: any;
  private ringtone: HTMLAudioElement;
  private dial_tone: HTMLAudioElement;
  private _notificationCount = new BehaviorSubject<any>(0);
  private _count$ = this._notificationCount.asObservable();
  constructor(
    private swPush: SwPush,
    public http: HttpClient,
    private modalService: NgbModal,
    private router: Router,
    private commonSrvc: CommonService
  ) {
    // Initialize the audio element
    this.ringtone = new Audio();
    this.ringtone.src = './assets/ringtone/call-tone.mp3';
    this.ringtone.loop = true;
    this.dial_tone = new Audio();
    this.dial_tone.src = './assets/ringtone/dial-tone.mp3';
    this.dial_tone.loop = true;
    this.swPush.messages.subscribe((event) => this.handlePushNotification(event));
  }

  private handlePushNotification(event: any): void {
    console.log('Received message:', event);
    this.setNotificationCount(this._notificationCount.value + 1);

    if (!event || !event.payload) return;

    const { actionType, callerUserId, isAudio } = event.payload;
    const ngbModalOptions: NgbModalOptions = { backdrop: 'static', keyboard: false };

    if (actionType === 'audio' || actionType === 'video') {
      this.playRingtone();
      const modalRef = this.modalService.open(IncomingCallComponent, ngbModalOptions);
      this.callData = event;
      modalRef.componentInstance.callData = event;

      modalRef.result.then(result => this.handleCallResponse(result, actionType, callerUserId, isAudio))
        .catch(() => console.log('Call dismissed'));
    } else if (actionType === 'declined') {
      this.showNotification(event.title, event.message);
      this.emitCallComponent(actionType, isAudio);
    } else {
      this.showNotification(event.title, event.message);
    }
  }

  subscribeToNotifications(): Promise<any> {
    return firstValueFrom(
      from(this.swPush.requestSubscription({ serverPublicKey: encodeURIComponent(environment.SERVER_PUBLIC_KEY_WEBPUSH) }))
        .pipe(
          switchMap((subscription) => this.updateSubscriptionOnServer(subscription))
        )
    );
  }

  checkSubscriptionStatus(): boolean {
    return !!this.swPush.subscription;
  }

  get notificationPermission() {
    return this.notificationPermission$.asObservable();
  }

  async requestPermission(): Promise<void> {
    try {
      const permission = await Notification.requestPermission();
      console.log('Permission status:', permission);

      if (permission === 'granted') {
        await this.subscribeToNotifications();
        this.notificationPermission$.next(1);
      } else if (permission === 'denied') {
        this.notificationPermission$.next(0);
        this.promptUserToReconsider();
      } else {
        console.log('Permission dismissed or default.');
      }
    } catch (error) {
      console.error('Permission error:', error);
    }
  }

  private promptUserToReconsider() {
    // Implement a modal dialog or alert to inform the user
    // about the possibility to enable notifications later.
    alert('Please go to browser settings and allow notifications for this site.');
  }

  checkPermission() {
    const currentPermission = Notification.permission;
    if (currentPermission === 'granted' && this.notificationPermission$.getValue() !== 1) {
      this.notificationPermission$.next(1);
      this.subscribeToNotifications();
    } else if (currentPermission !== 'granted' && this.notificationPermission$.getValue() !== 0) {
      this.notificationPermission$.next(0);
    }
  }

  playRingtone(): void {
    this.ringtone.play().catch(error => console.error('Failed to play ringtone:', error));
  }

  stopRingtone(): void {
    this.ringtone.pause();
    this.ringtone.currentTime = 0;
  }

  playDialTone(): void {
    this.dial_tone.play().catch(error => console.error('Failed to play dial tone:', error));
  }

  stopDialTone(): void {
    this.dial_tone.pause();
    this.dial_tone.currentTime = 0;
  }

  async checkCameraAvailability(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      return !!stream;
    } catch (error) {
      console.error('Error accessing camera:', error);
      return false;
    }
  }

  async checkMicrophoneAvailability(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      return !!stream;
    } catch (error) {
      console.error('Error accessing microphone:', error);
      return false;
    }
  }

  getNotificationCount(): Observable<any> {
    return this._count$;
  }

  setNotificationCount(count: any) {
    this._notificationCount.next(count);
  }

  private showNotification(title: string, message: string): void {
    new Notification(title, { body: message, icon: './assets/images/notification-logo.svg' });
  }

  private updateSubscriptionOnServer(subscription: PushSubscription): Observable<any> {
    const subscriptionData = { device_type: 'web', device_token: subscription };
    return this.http.post<any>(`${environment.API_BASE_URL}common/update-notification-config`, subscriptionData);
  }

  private handleCallResponse(result: any, actionType: string, callerUserId: string, isAudio: number): void {
    if (result) {
      const routeParam = actionType === 'audio' ? 1 : 0;
      this.router.navigate(['/call', routeParam]);
    } else {
      const declineData = { user_id: callerUserId, isAudio };
      this.commonSrvc.declineCall(declineData).subscribe({
        next: data => console.log(data),
        error: error => console.error(error)
      });
    }
  }

  private emitCallComponent(actionType: string, isAudio: number): void {
    if (isAudio === 1) {
      this.audioCallComponent.emit();
    } else if (isAudio === 0) {
      this.videoCallComponent.emit();
    }
  }

}
