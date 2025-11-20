import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { HttpErrRespHandlerService } from './http-err-resp-handler.service';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { ApiResponseModelInterface } from '../models';
import { v4 as uuidv4 } from 'uuid';
import { map, tap } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { devLogger, hideSpinnerPostApiCall } from '../utils';
import { NgxSpinnerService } from 'ngx-spinner';
import { SpinnerShowHideBlurService } from './spinner-show-hide-blur.service';

interface SignedURLApiResponseModel extends ApiResponseModelInterface {
  data: {
    signedUrlObj: {
      status: string;
      signedRequest: string;
      url: string;
    };
  };
}

@Injectable({
  providedIn: 'root',
})
export class UploadFileService {
  private apiBaseUrl = environment.API_BASE_URL;

  constructor(
    private http: HttpClient,
    private httpErrHandler: HttpErrRespHandlerService,
    private toaster: ToastrService,
    private spinner: NgxSpinnerService,
    private showHideBlur: SpinnerShowHideBlurService
  ) {}

  private fetchSignedUrl(
    fileName: string,
    fileType: string
  ): Observable<{ signedRequest: string; url: string }> {
    // this.spinner.show();
    return this.http
      .get<SignedURLApiResponseModel>(
        `${this.apiBaseUrl}/getS3BucketSignedURL`,
        { params: { fileName, fileType } }
      )
      .pipe(
        // hideSpinnerPostApiCall(this.spinner),
        this.httpErrHandler.processError(true),
        map((response) => {
          return {
            signedRequest: response.data?.signedUrlObj?.signedRequest,
            url: response.data.signedUrlObj.url,
          };
        })
      );
  }

  uploadFile(file: File, cb: (url: string) => void): void {
    let name;
    if (file.type == 'video/mp4') {
      name = uuidv4() + '.mp4';
    } else {
      name = uuidv4() + '__' + file.name.replace(/[^a-zA-Z.]/g, '');
    }
    let signedUploadUrl: string | null = null;
    let url: string | null = null;
    // this.spinner.show();
    this.fetchSignedUrl(name, file.type)
      // .pipe(hideSpinnerPostApiCall(this.spinner))
      .subscribe(
        (value) => {
          if (value) {
            signedUploadUrl = value.signedRequest;
            url = value.url;
          } else {
            // this.showHideBlur.isSpinnerRunning.next(false) //= false;
            // this.spinner.hide();
            this.toaster.error('Failed to upload image. Please try again!');
          }
        },
        (err) => {
          // this.showHideBlur.isSpinnerRunning.next(false) //= false;
          // this.spinner.hide();
          this.toaster.error('Failed to upload image. Please try again!');
          devLogger('error', err);
        },
        () => {
          if (signedUploadUrl && url) {
            this.doUpload(signedUploadUrl, url, file, cb);
          }
        }
      );
  }

  doUpload(
    signedUploadUrl: string,
    url: string,
    file: File,
    cb: (url: string) => void
  ): void {
    console.log('file type***', file.type)
    this.http
      .put(signedUploadUrl, file, {
        headers: { 'Content-Type': file.type, 'NO-AUTH': 'true' },
      })
      .pipe
      // hideSpinnerPostApiCall(this.spinner),
      // this.httpErrHandler.processError(true)
      ()
      .subscribe((value) => {
        cb(url);
      });
  }
}
