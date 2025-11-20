import { AfterViewInit, Component, HostListener, OnInit } from '@angular/core';
import { CommonService } from './shared/services';
import { SpinnerShowHideBlurService } from './shared/services/spinner-show-hide-blur.service';
import { DeviceDetectorService } from 'ngx-device-detector';
import { SwPush } from '@angular/service-worker';
import { NotificationService } from './shared/services/notification.service';
import { AnalyticsService } from './shared/services/analytics.service';
import { NavigationEnd, Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, AfterViewInit {
  title = 'discovery';
  isSpinnerRunning: boolean = false;
  isSpinnerTransparent: boolean = false;
  constructor(
    public showHideSpinnerBlur: SpinnerShowHideBlurService,
    public commonSrvc: CommonService,
    private deviceSrvc: DeviceDetectorService,
    private swPush: SwPush,
    private notificationService: NotificationService,
    private analyticsService: AnalyticsService,
    private router: Router
  ) {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        this.commonSrvc.lat = position.coords.latitude;
        this.commonSrvc.long = position.coords.longitude;
      });
      let info: any = this.deviceSrvc.getDeviceInfo();
      this.commonSrvc.device_type = info.deviceType;
    }
    this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationEnd) {
        this.analyticsService.trackEvent('page_view', event.url, 'Page Views');
      }
    });
  }

  @HostListener('window:scroll', ['$event'])
  onWindowScroll(event: any) {
    window.dispatchEvent(new Event('resize'));
  }

  ngAfterViewInit() {
    this.showHideSpinnerBlur.isSpinnerRunning.subscribe((val) => {
      this.isSpinnerRunning = val;
    });
    this.showHideSpinnerBlur.isSpinnerTransparent.subscribe((val) => {
      this.isSpinnerTransparent = val;
    });
  }

  ngOnInit(): void {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.notificationService.checkPermission();
      }
    });

    this.notificationService.notificationPermission.subscribe(permission => {
      const currentUser = this.commonSrvc.getFromLocal('currentUser');
      if (permission === 1 && currentUser && currentUser.jwtToken) {
        // User granted permission
        console.log('User granted permission');
        this.notificationService.subscribeToNotifications();
      } else {
        // User denied or dismissed permission
        console.log('User denied permission');
      }
    });
  }

  //   {
  //     "publicKey":"BEa4NSB1Fl3nPUkQe7m5vwAKi8wNVsj9M7b4uZAwhjSxzfP5kBTdG71pB4ECxc3AZkTe53V1lJxZXQeLXUfHRig",
  //   "privateKey":"VSakdqMoQhGmRxtFSesP1ChFI67OFKXts9WqOdg0yGA"
  // }
}
