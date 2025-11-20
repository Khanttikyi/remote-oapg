import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SpinnerShowHideBlurService {
  isSpinnerRunning:Subject<boolean> = new BehaviorSubject(false);
  isSpinnerTransparent:Subject<boolean> = new BehaviorSubject(false);
  // isSpinnerRunning:boolean = false;
  constructor() { }
}
