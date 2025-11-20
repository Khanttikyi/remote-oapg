import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';
import { FileUploadConfigInterface } from 'src/app/shared/models';
import {
  CommonService,
  UploadFileService,
  UtilService,
} from 'src/app/shared/services';
import { environment } from 'src/environments/environment';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-manage-title-search',
  templateUrl: './manage-title-search.component.html',
  styleUrls: ['./manage-title-search.component.scss'],
})
export class ManageTitleSearchComponent implements OnInit {
  documentConfig: FileUploadConfigInterface = {
    fileTypes: environment.contentFileAllowedFormats,
    size: environment.imageFileUploadSize,
  };
  selectedDocumentSrc: any = [];
  private selectedDocument: any = [];
  selectedDocumentNames: any = [];
  property_id: any;
  project_id: any;
  seller_id: any;
  upload_by_id: any;
  loginUserDetails: any = this.authSrvc.getFromLocal('currentUser');
  submitted: boolean = false;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public commonSrvc: CommonService,
    private fileUploadService: UploadFileService,
    private util: UtilService,
    private authSrvc: AuthService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.property_id = params['property_id'];
      this.project_id = params['project_id'];
      this.seller_id = params['seller_id'];
      this.upload_by_id = params['upload_by_id'];
    });
    this.getNotificationCount();
  }

  getNotificationCount() {
    this.commonSrvc.getNotificationCount().subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.notificationService.setNotificationCount(res.data);
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  setSelectedDocument(event: File): void {
    if (this.selectedDocument.length > 5) {
      this.util.showWarning('You can upload only 5 documents');
      return;
    } else {
      this.selectedDocumentSrc.push(URL.createObjectURL(event));
      this.selectedDocument.push(event);
      this.selectedDocumentNames.push({ filename: event.name });
    }
  }

  closeSelectedDocument(index: number) {
    this.selectedDocumentSrc.splice(index, 1);
    this.selectedDocument.splice(index, 1);
    this.selectedDocumentNames.splice(index, 1);
  }

  clearDocs() {
    this.selectedDocumentSrc = [];
    this.selectedDocument = [];
    this.selectedDocumentNames = [];
  }

  saveDoc() {
    this.submitted = true;
    if (this.selectedDocumentNames && this.selectedDocumentNames.length) {
      let data = {
        property_id: this.property_id,
        seller_id: this.seller_id,
        upload_by_id: this.upload_by_id,
        property_title_search: this.selectedDocumentNames,
      };
      this.commonSrvc.uploadTitleSearchDocument(data).subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data && res.data.length) {
            this.util.showSuccess(res.message, 'Success');
            if (this.selectedDocument.length) {
              for (let i = 0; i < res.data.length; i++) {
                this.uploadTitleSearchDocs(
                  res.data[i].signedRequest,
                  res.data[i].url,
                  this.selectedDocument[i]
                );
              }
              setTimeout(() => {
                if (this.loginUserDetails.role_id == 1) {
                  this.router.navigate(['/builder/view-property/'], {
                    queryParams: {
                      project_id: this.project_id,
                      id: this.property_id,
                      deviceType: 'web',
                      e: this.loginUserDetails.encryptEmail,
                      p: this.loginUserDetails.pin,
                    },
                  });
                }
                if (this.loginUserDetails.role_id == 4) {
                  this.router.navigate(['/lawyer/view-property/'], {
                    queryParams: {
                      project_id: this.project_id,
                      id: this.property_id,
                      deviceType: 'web',
                      e: this.loginUserDetails.encryptEmail,
                      p: this.loginUserDetails.pin,
                    },
                  });
                }
              }, 5000);
            }
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
    }
  }

  uploadTitleSearchDocs(
    signedRequest: string,
    fileUrl: string,
    file: File
  ): void {
    if (file) {
      this.fileUploadService.doUpload(
        signedRequest,
        fileUrl,
        file,
        (url) => {}
      );
    }
  }
}
