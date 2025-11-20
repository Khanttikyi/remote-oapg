import { Injectable } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { SpinnerShowHideBlurService } from './spinner-show-hide-blur.service';

@Injectable({
  providedIn: 'root',
})
export class UtilService {
  constructor(
    private toastr: ToastrService,
    private spinner: NgxSpinnerService,
    private showHideBlur: SpinnerShowHideBlurService
  ) {}

  showSpinner() {
    this.spinner.show();
    this.showHideBlur.isSpinnerRunning.next(true) //= true;
  }

  hideSpinner() {
    this.spinner.hide();
    this.showHideBlur.isSpinnerRunning.next(false) //= false;
  }

  showSuccessInterceptor(event: any, title = '') {
    console.log('event body***', event);
    if (event.body && event.body.status == 230) {
      this.showWarning(title, event.body.message);
    } else {
      if (event.body && event.body.message && event.body.message !='') {
        this.toastr.success(title, event.body.message);
      }
    }
  }

  showSuccess(msg: any, title = '') {
    this.toastr.success(title, msg);
  }

  showError(msg: any, title = '') {
    this.toastr.error(title, msg);
  }
  showWarning(msg: any, title = '') {
    this.toastr.warning(title, msg);
  }

  clearToastr() {
    this.toastr.clear();
  }
}
