import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { FileUploadConfigInterface } from 'src/app/shared/models';
import { environment } from 'src/environments/environment';
import { ActivatedRoute, Router } from '@angular/router';
import { PropertyService } from 'src/app/builder/services/property.service';
import { FinanceService } from '../../services/finance.service';
import {
  CommonService,
  UploadFileService,
  UtilService,
} from 'src/app/shared/services';
import { AuthService } from 'src/app/core/services/auth.service';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { catchError, forkJoin, of } from 'rxjs';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-applied-finance-status',
  templateUrl: './applied-finance-status.component.html',
  styleUrls: ['./applied-finance-status.component.scss'],
})
export class AppliedFinanceStatusComponent implements OnInit {
  active: any = 1;
  property_id: any;
  project_id: any;
  finance_id: any;
  propertyDetails: any;
  documentsMaster: any = [];
  documents: any;
  documentForm: FormGroup;
  submitted: boolean = false;
  selectedDocSrc: string | undefined;
  private selectedDocImage: File | undefined;
  docConfig: FileUploadConfigInterface = {
    fileTypes: environment.contentFileAllowedFormats,
    size: environment.imageFileUploadSize,
  };
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public MEDIA_BUCKET_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public FINANCE_DOCUMENT = environment.FINANCE_DOCUMENT;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  commentForm: FormGroup;
  commentReplyForm!: FormGroup;
  loginUserDetails: any;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private propertyService: PropertyService,
    private financeService: FinanceService,
    private fb: FormBuilder,
    private fileUploadService: UploadFileService,
    public commonSrvc: CommonService,
    private authSrvc: AuthService,
    private util: UtilService,
    private notificationService: NotificationService
  ) {
    this.documentForm = this.fb.group({
      id: [0],
      finance_id: [],
      finance_document_id: ['', [Validators.required, noWhiteSpace]],
      file_name: ['', [Validators.required, noWhiteSpace]],
      property_id: [],
    });

    this.commentForm = this.fb.group({
      comment: ['', [Validators.required, noWhiteSpace]],
    });
    this.commentReplyForm = this.fb.group({});
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
  }

  get f(): { [key: string]: AbstractControl } {
    return this.documentForm.controls;
  }
  get cf(): { [key: string]: AbstractControl } {
    return this.commentForm.controls;
  }

  navChange(event: any) {
    this.active = event.nextId;
    this.getDocumentList();
  }

  ngOnInit(): void {
    this.property_id = this.route.snapshot.paramMap.get('propertyId');
    this.project_id = this.route.snapshot.paramMap.get('projectId');
    this.finance_id = this.route.snapshot.paramMap.get('finance_id');
    this.f['finance_id'].setValue(this.finance_id);
    this.f['property_id'].setValue(this.property_id);
    this.loadData();
  }

  loadData() {
    forkJoin([
      this.propertyService.getPropertyDetails(
        this.property_id,
        this.project_id,
        this.commonSrvc.getFromLocal('property_category'),
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type
      ),
      this.financeService.getDocumentMasterList(),
      this.financeService.getDocumentList(this.finance_id),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(
        catchError((error) => this.commonSrvc.handleError(error))
      )
      .subscribe(([propertyRes, masterRes, documentRes, notificationRes]) => {
        if (propertyRes?.status === 200 && propertyRes.data) {
          this.propertyDetails = propertyRes.data;
        }
        if (masterRes?.status === 200) {
          this.documentsMaster = masterRes.data || [];
        }
        if (documentRes?.status === 200) {
          this.documents = documentRes.data || [];
          this.initCommentReplyForm();
        }
        if (notificationRes?.status === 200) {
          this.notificationService.setNotificationCount(notificationRes.data);
        }
      });
  }

  initCommentReplyForm() {
    if (
      this.documents?.finance_documents?.length > 0 &&
      this.documents.finance_documents[this.active - 1]
        .finance_document_comments.length
    ) {
      this.commentReplyForm = this.fb.group({});
      this.documents.finance_documents[this.active - 1].finance_document_comments.forEach(
        (_: any, i: number) => {
          this.commentReplyForm.addControl(
            `comment_reply_${i}`,
            new FormControl('', [Validators.required, noWhiteSpace])
          );
        }
      );
    }
  }

  getPropertyDetails() {
    this.propertyService
      .getPropertyDetails(
        this.property_id,
        this.project_id,
        this.commonSrvc.getFromLocal('property_category'),
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type
      )
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.propertyDetails = res.data;
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  getDocumentMasterList() {
    this.financeService.getDocumentMasterList().subscribe({
      next: (res: any) => {
        if (res.status == 200 && res.data) {
          this.documentsMaster = res.data;
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  getDocumentList() {
    this.financeService.getDocumentList(this.finance_id).subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          this.documents = res.data;
          this.initCommentReplyForm();
        }
      },
      error: (err: any) => console.log(err),
    });
  }

  setSelectedDoc(event: File): void {
    this.selectedDocSrc = URL.createObjectURL(event);
    this.selectedDocImage = event;
    this.f['file_name'].setValue(event.name);
  }

  upload() {
    this.submitted = true;
    if (this.documentForm.invalid) {
      return;
    }
    this.financeService.uploadDocument(this.documentForm.value).subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          this.resetDocumentForm();
          if (res.data.url && res.data.signedRequest) {
            this.uploadDoc(res.data.signedRequest, res.data.url, this.selectedDocImage!);
          }
        }
      },
      error: (err: any) => console.log(err),
    });
  }

  resetDocumentForm() {
    this.documentForm.reset();
    this.submitted = false;
    this.f['finance_document_id'].setValue('');
    this.f['finance_id'].setValue(this.finance_id);
    this.f['property_id'].setValue(this.property_id);
  }

  uploadDoc(signedRequest: string, fileUrl: string, file: File): void {
    this.fileUploadService.doUpload(signedRequest, fileUrl, file, () => {});
    setTimeout(() => this.getDocumentList(), 3000);
  }

  view(event: MouseEvent, filename: any) {
    const fileUrl = `${this.MEDIA_BUCKET_DOCUMENT}${this.FINANCE_DOCUMENT}${filename}`;
    const request = new XMLHttpRequest();
    request.open('HEAD', fileUrl, false);
    request.send();

    if ([403, 404].includes(request.status)) {
      this.router.navigate(['/file-not-found']);
    } else if (request.status === 200) {
      window.open(fileUrl, '_blank');
    }
    event.preventDefault();
  }

  edit(event: MouseEvent) {
    event.preventDefault();
  }

  commentOnDoc(finance_document_id: any, index: any) {
    if (this.commentForm.invalid) {
      return;
    }
    this.financeService
      .commentOnDoc({
        finance_document_id,
        comment: this.cf['comment'].value,
        property_id: this.property_id,
      })
      .subscribe({
        next: (res: any) => {
          if (res.status === 200 && res.data) {
            this.commentForm.reset();
            this.documents.finance_documents[index].finance_document_comments =
              res.data;
            this.scrollToBottom('commentsList');
          }
        },
        error: (err: any) => console.log(err),
      });
  }

  scrollToBottom(elementId: string) {
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollTop = element.scrollHeight;
    }
  }

  trackByDocumentId(index: number, item: any): any {
    return item.id;
  }

  autoResizeTextarea(textareaId: string) {
    const textarea = document.getElementById(textareaId) as HTMLTextAreaElement;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }

  replyOnComment(
    formControlName: string,
    finance_document_id: any,
    comment_id: any
  ) {
    const control = this.commentReplyForm.get(formControlName);
    if (control?.invalid) {
      return;
    }
    this.financeService
      .replyOnComment({
        finance_document_id,
        comment_id,
        comment: control?.value || '',
      })
      .subscribe({
        next: (res: any) => {
          if (res.status === 200 && res.data) {
            control?.setValue('');
            this.documents.finance_documents[
              this.active - 1
            ].finance_document_comments = res.data;
          }
        },
        error: (err: any) => console.log(err),
      });
  }

  viewProperty() {
    this.router.navigate(['/agent/view-property/'], {
      queryParams: {
        project_id: this.project_id,
        id: this.propertyDetails.id,
        deviceType: 'web',
        e: this.loginUserDetails.encryptEmail,
        p: this.loginUserDetails.pin,
      },
    });
  }
}
