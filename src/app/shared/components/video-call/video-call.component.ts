import { HttpParams } from '@angular/common/http';
import {
  AfterViewInit,
  Component,
  Input,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import AgoraRTC, {
  IAgoraRTCClient,
  LiveStreamingTranscodingConfig,
  ICameraVideoTrack,
  IMicrophoneAudioTrack,
  ScreenVideoTrackInitConfig,
  VideoEncoderConfiguration,
  AREAS,
  IRemoteAudioTrack,
  ClientRole,
  IAgoraRTCRemoteUser,
} from 'agora-rtc-sdk-ng';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-video-call',
  templateUrl: './video-call.component.html',
  styleUrls: ['./video-call.component.scss'],
})
export class VideoCallComponent implements OnInit, AfterViewInit, OnDestroy {
  loginUserDetails: any = this.authSrvc.getFromLocal('currentUser');
  private callInitiationTime!: number; // Variable to store the call initiation time
  private callTimeoutDuration: number = 30 * 1000; // Timeout duration in milliseconds
  private callTimeoutTimer: any; // Variable to store the timer ID
  inCall = true;
  isMuted = false;
  isEnabled = true;
  rtc: IRtc = {
    client: {} as IAgoraRTCClient,
    localAudioTrack: {} as IMicrophoneAudioTrack,
    localVideoTrack: {} as ICameraVideoTrack,
  };
  options: Options = {
    appId: '',
    channel: '',
    token: '',
    uid: 0,
  };

  remoteUsers: IUser[] = [];
  updateUserInfo = new BehaviorSubject<any>(null);
  videoCall: any;
  constructor(
    public notificationSrvc: NotificationService,
    private router: Router,
    private authSrvc: AuthService
  ) {
    this.initializeCall();
  }

  ngOnInit(): void {
    // Subscribe to the event emitter
    this.videoCall = this.notificationSrvc.videoCallComponent.subscribe(() => {
      this.logout();
    });
  }

  ngAfterViewInit() {}

  async initializeCall() {
    const callData = this.notificationSrvc.callData?.payload;
    if (!callData) return;
    // Record the call initiation time
    this.callInitiationTime = Date.now();
    this.options = {
      appId: '',
      channel: callData.channelName,
      token: callData.token || '',
      uid: this.loginUserDetails.id,
    };

    // this.createRTCClient();
    this.agoraServerEvents(this.rtc);
    await this.localUser(this.options.token, this.options.uid);
    this.checkForCameraDeviceChanges();
    // Start the timer to check for timeout
    this.startCallTimeoutTimer();
    this.checkForMicroPhoneDeviceChanges();
  }

  // Function to start the timer for call timeout
  startCallTimeoutTimer() {
    // Start a timer to check for timeout every second
    this.callTimeoutTimer = setInterval(() => {
      // Calculate the elapsed time since call initiation
      const elapsedTime = Date.now() - this.callInitiationTime;

      // Check if the elapsed time exceeds the timeout duration
      if (elapsedTime >= this.callTimeoutDuration && !this.remoteUsers.length) {
        // End the call if the remote user has not joined within the timeout duration
        this.logout();
      }
    }, 1000); // Check every second
  }

  createRTCClient() {
    // this.rtc.client = AgoraRTC.createClient({ mode: 'rtc', codec: 'h264' });
  }

  async localUser(token: any, uuid: any) {
    await this.rtc.client.join(
      this.options.appId,
      this.options.channel,
      token,
      uuid
    );

    this.rtc.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack();
    await this.rtc.localAudioTrack.setEnabled(true);
    await this.rtc.client.publish(this.rtc.localAudioTrack);
    try {
      navigator.mediaDevices
        .getUserMedia({ video: true })
        .then(async (stream) => {
          console.log('Camera device is available');
          // Access the stream here if needed
          this.rtc.localVideoTrack = await AgoraRTC.createCameraVideoTrack();
          this.rtc.localVideoTrack.setEnabled(true);
          this.rtc.client.publish(this.rtc.localVideoTrack).then(() => {
            console.log('publish success');
            const localPlayerElement = document.getElementById('local-player');
            if (!localPlayerElement) {
              console.warn(
                'Local player element not found. Using document.body instead.'
              );
            }
            // Play local video track on the specified element or fallback to document.body
            const elementToPlay = localPlayerElement || document.body;
            this.rtc.localVideoTrack.play(elementToPlay);
          });
        })
        .catch((error) => {
          console.error('Failed to access camera device:', error);
          // Camera device is not available or permission denied
        });
    } catch (error) {
      console.error('Failed to access camera:', error);
    }
  }

  agoraServerEvents(rtc: any) {
    rtc.client.on('user-published', async (user: any, mediaType: any) => {
      console.log('user-published***', user);
      await rtc.client.subscribe(user, mediaType);
      if (mediaType === 'video') {
        navigator.mediaDevices
          .getUserMedia({ video: true })
          .then(async (stream) => {
            this.rtc.localVideoTrack.play('local-player');
          })
          .catch((error) => {
            console.error('Failed to access camera device:', error);
            // Camera device is not available or permission denied
          });
        this.remoteUsers[0].hasVideo = true;
        console.log('remoteUsers***', this.remoteUsers);
        setTimeout(() => {
          user.videoTrack.play('remote-playerlist' + user.uid);
        }, 500);
      }
      if (mediaType === 'audio') {
        user.audioTrack.play();
      }
      clearInterval(this.callTimeoutTimer);
    });
    rtc.client.on('user-unpublished', (user: any) => {
      // this.router.navigate(['/']);
    });
    rtc.client.on('user-left', (user: any) => {
      this.leaveCall();
      this.router.navigate(['/']);
    });
    rtc.client.on('user-joined', (user: IAgoraRTCRemoteUser) => {
      console.log('user-joined***', user);
      this.remoteUsers.push({
        uid: +user.uid,
        name: this.notificationSrvc.callData?.title || 'User 1',
        hasVideo: false,
      });
      this.updateUserInfo.next(user.uid);
      this.notificationSrvc.stopDialTone();
    });
  }

  async leaveCall() {
    if (this.rtc.localAudioTrack && this.rtc.localVideoTrack.isPlaying) {
      this.rtc.localAudioTrack.close();
    }
    if (this.rtc.localVideoTrack && this.rtc.localVideoTrack.isPlaying) {
      this.rtc.localVideoTrack.close();
    }
    if (
      this.rtc.client &&
      this.rtc.client.remoteUsers &&
      this.rtc.client.remoteUsers.length > 0
    ) {
      this.rtc.client.remoteUsers.forEach((user: any) => {
        const playerContainer = document.getElementById(
          'remote-playerlist' + user.uid.toString()
        );
        playerContainer && playerContainer.remove();
      });
    }
    console.log('leaveCall***', this.rtc.client);
    if (this.rtc.client) {
      await this.rtc.client.leave();
    }
    this.notificationSrvc.callData = undefined;
    this.notificationSrvc.stopDialTone();
  }

  async logout() {
    await this.leaveCall();
    clearInterval(this.callTimeoutTimer);
    this.remoteUsers = [];
    this.inCall = false;
    this.router.navigate(['/']);
  }

  async muteAudio() {
    if (this.rtc.localAudioTrack) {
      await this.rtc.localAudioTrack.setEnabled(false);
      this.isMuted = true;
    }
  }

  async unmuteAudio() {
    if (this.rtc.localAudioTrack) {
      await this.rtc.localAudioTrack.setEnabled(true);
      this.isMuted = false;
    }
  }

  async enableOrDisableVideo() {
    if (this.rtc.localVideoTrack) {
      await this.rtc.localVideoTrack.setEnabled(!this.isEnabled);
      this.isEnabled = !this.isEnabled;
    }
  }

  muteAndMuted() {
    if (this.isMuted) {
      this.unmuteAudio();
    } else {
      this.muteAudio();
    }
  }

  generateUid() {
    return Math.floor(Math.random() * 1000000); // Generate a random UID
  }

  // Function to check for camera device changes
  checkForCameraDeviceChanges() {
    AgoraRTC.onCameraChanged = async (changedDevice) => {
      console.log('changedVideoDevice***', changedDevice);
      if (changedDevice.state === 'ACTIVE') {
        this.rtc.localVideoTrack.setDevice(changedDevice.device.deviceId);
        // Switch to an existing device when the current device is unplugged.
      } else if (
        changedDevice.device.label === this.rtc.localVideoTrack.getTrackLabel()
      ) {
        console.log('oldCameras***');
        const oldCameras = await AgoraRTC.getCameras();
        oldCameras[0] &&
          this.rtc.localVideoTrack.setDevice(oldCameras[0].deviceId);
      }
      console.log('local audio track***', this.rtc.localAudioTrack);
    };
  }

  // Function to check for microphone device changes
  checkForMicroPhoneDeviceChanges() {
    AgoraRTC.onMicrophoneChanged = async (changedDevice) => {
      console.log('changedAudioDevice***', changedDevice);
      if (changedDevice.state === 'ACTIVE') {
        this.rtc.localAudioTrack.setDevice(changedDevice.device.deviceId);
        // Switch to an existing device when the current device is unplugged.
      } else if (
        changedDevice.device.label === this.rtc.localAudioTrack.getTrackLabel()
      ) {
        const oldMicrophones = await AgoraRTC.getMicrophones();
        oldMicrophones[0] &&
          this.rtc.localAudioTrack.setDevice(oldMicrophones[0].deviceId);
      }
    };
  }
  ngOnDestroy(): void {
    this.videoCall.unsubscribe();
  }
}

interface Options {
  appId: string;
  channel: string;
  token: string;
  uid: number;
}

interface IUser {
  uid: number;
  name?: string;
  hasVideo: any;
}

interface IRtc {
  client: IAgoraRTCClient;
  localAudioTrack: IMicrophoneAudioTrack;
  localVideoTrack: ICameraVideoTrack;
}
