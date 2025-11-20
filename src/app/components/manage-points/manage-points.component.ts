import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { FileUploadConfigInterface } from 'src/app/shared/models';
import {
  CommonService,
  UploadFileService,
  UtilService,
} from 'src/app/shared/services';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { environment } from 'src/environments/environment';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-manage-points',
  templateUrl: './manage-points.component.html',
  changeDetection: ChangeDetectionStrategy.Default,
  styleUrls: ['./manage-points.component.scss'],
})
export class ManagePointsComponent implements OnInit {
  submitted: boolean = false;
  documentConfig: FileUploadConfigInterface = {
    fileTypes: environment.contentFileAllowedFormats,
    size: environment.imageFileUploadSize,
  };
  selectedDocumentSrc: string | undefined;
  private selectedDocument: File | undefined;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public BUYER_IDENTITY_DOC = environment.BUYER_IDENTITY_DOC;
  buyer_id: any;
  loginUserDetails: any = this.authSrvc.getFromLocal('currentUser');
  masterData: any = [];
  uploaded_documents: any = [];
  totalIdPoints: any = 0;
  upload_doc_form: FormGroup;
  constructor(
    public commonSrvc: CommonService,
    private authSrvc: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private util: UtilService,
    private fileUploadService: UploadFileService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private notificationSrvc: NotificationService
  ) {
    this.upload_doc_form = this.fb.group({
      buyer_id: [''],
      document_id: ['', [Validators.required]],
      document_name: ['', [Validators.required, noWhiteSpace]],
      points: [''],
    });
  }
  get f(): { [key: string]: AbstractControl } {
    return this.upload_doc_form.controls;
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.buyer_id = params['buyer_id'];
    });
    if (!this.buyer_id) {
      this.buyer_id = this.loginUserDetails.id;
    }
    forkJoin([
      this.commonSrvc.getIdPointsDocMaster(this.buyer_id),
      this.commonSrvc.getUploadedIdPointsDocs(this.buyer_id),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(
        catchError((error) => {
          this.util.hideSpinner();
          return of([]);
        })
      )
      .subscribe(([masterRes, uploadedDocRes, notificationRes]) => {
        if (masterRes && masterRes.status == 200) {
          this.masterData = masterRes.data || [];
          this.masterData.unshift({ id: '', name: 'Select document' });
        }
        if (uploadedDocRes && uploadedDocRes.status == 200) {
          this.uploaded_documents = uploadedDocRes.data || [];
          if (uploadedDocRes.data && uploadedDocRes.data.length) {
            // Summing up the score field of all objects in the array
            this.totalIdPoints = this.uploaded_documents.reduce(
              (accumulator: any, currentValue: any) => {
                return accumulator + currentValue.score;
              },
              0
            );
          } else {
            this.totalIdPoints = 0;
          }
        }
        if (notificationRes && notificationRes.status == 200) {
          this.notificationSrvc.setNotificationCount(notificationRes.data);
        }
      });
  }

  getMasterData() {
    this.commonSrvc.getIdPointsDocMaster(this.buyer_id).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.masterData = res.data || [];
          this.masterData.unshift({ id: '', name: 'Select document' });
        } else {
          this.masterData = [];
          this.masterData.unshift({ id: '', name: 'Select document' });
        }
      },
      error: (err) => {
        console.log(err);
        this.masterData = [];
        this.masterData.unshift({ id: '', name: 'Select document' });
      },
    });
  }

  getUploadedDocs() {
    this.commonSrvc.getUploadedIdPointsDocs(this.buyer_id).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.uploaded_documents = res.data || [];
          if (res.data && res.data.length) {
            this.totalIdPoints = this.uploaded_documents.reduce(
              (accumulator: any, currentValue: any) => {
                return accumulator + currentValue.score;
              },
              0
            );
          } else {
            this.totalIdPoints = 0;
          }
        }
      },
      error: (err) => {
        console.log(err);
        this.totalIdPoints = 0;
      },
    });
  }

  handleFileNotFound(event: MouseEvent, fileName: string = '') {
    let fileUrl: any;
    fileUrl =
      this.MEDIA_URL +
      this.USER_IMAGE_PATH +
      this.BUYER_IDENTITY_DOC +
      fileName;

    const request = new XMLHttpRequest();
    request.open('HEAD', fileUrl, false);
    request.send();

    if (request.status === 404 || request.status === 403) {
      // window.location.href = 'file_not_found.html';
      this.router.navigate(['/file-not-found']);
      event.preventDefault(); // Prevent the default link behavior
    }
  }

  setSelectedDocument(event: File): void {
    this.selectedDocumentSrc = URL.createObjectURL(event);
    this.selectedDocument = event;
    this.f['document_name']?.setValue(event.name);
  }

  closeDocument() {
    this.selectedDocumentSrc = undefined;
    this.f['document_name']?.setValue('');
  }

  saveDoc() {
    this.submitted = true;
    this.f['buyer_id'].setValue(this.buyer_id);
    const points = this.masterData.find(
      (obj: any) => obj.id == this.f['document_id'].value
    );
    console.log('points**', points);
    this.f['points'].setValue(points.points);
    if (this.upload_doc_form.status == 'VALID') {
      this.commonSrvc.saveDoc(this.upload_doc_form.value).subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data && res.data.identityDocumentUrl) {
            if (this.selectedDocument) {
              this.uploadDoc(
                res.data.identityDocumentUrl.signedRequest,
                res.data.identityDocumentUrl.url,
                this.selectedDocument
              );
            }
            setTimeout(() => {
              this.selectedDocumentSrc = undefined;
              forkJoin([
                this.commonSrvc.getIdPointsDocMaster(this.buyer_id),
                this.commonSrvc.getUploadedIdPointsDocs(this.buyer_id),
              ])
                .pipe(
                  catchError((error) => {
                    this.util.hideSpinner();
                    return of([]);
                  })
                )
                .subscribe(([masterRes, uploadedDocRes]) => {
                  this.masterData = [];
                  if (masterRes && masterRes.status == 200) {
                    this.masterData = masterRes.data || [];
                    this.masterData.unshift({ id: '', name: 'Select document' });
                    this.f['buyer_id'].setValue('');
                    this.f['document_id'].setValue('');
                    this.f['document_name'].setValue('');
                    this.f['points'].setValue('');
                    this.cdr.detectChanges();
                    this.submitted = false;
                  }else{
                    this.masterData.unshift({ id: '', name: 'Select document' });
                  }
                  if (uploadedDocRes && uploadedDocRes.status == 200) {
                    this.uploaded_documents = uploadedDocRes.data || [];
                    if (uploadedDocRes.data && uploadedDocRes.data.length) {
                      // Summing up the score field of all objects in the array
                      this.totalIdPoints = this.uploaded_documents.reduce(
                        (accumulator: any, currentValue: any) => {
                          return accumulator + currentValue.score;
                        },
                        0
                      );
                    } else {
                      this.totalIdPoints = 0;
                    }
                  }
                });
            }, 1000);
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
    }

  }

  uploadDoc(signedRequest: string, fileUrl: string, file: File): void {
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
