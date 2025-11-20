import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PropertyService } from 'src/app/builder/services/property.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { CommonService, UtilService } from 'src/app/shared/services';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { environment } from 'src/environments/environment';
import { FinanceService } from '../../services/finance.service';
import { catchError, forkJoin, of } from 'rxjs';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-finance-status',
  templateUrl: './finance-status.component.html',
  styleUrls: ['./finance-status.component.scss'],
})
export class FinanceStatusComponent implements OnInit {
  active: any = 1;
  property_id: any;
  project_id: any;
  finance_id: any;
  propertyDetails: any;
  documents: any;
  submitted: boolean = false;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public MEDIA_BUCKET_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public FINANCE_DOCUMENT = environment.FINANCE_DOCUMENT;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  commentForm: FormGroup;
  commentReplyForm!: FormGroup;
  loginUserDetails: any;
  timeline: any = [];
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private propertyService: PropertyService,
    private financeService: FinanceService,
    private fb: FormBuilder,
    public commonSrvc: CommonService,
    private authSrvc: AuthService,
    private util: UtilService,
    private notificationSrvc: NotificationService
  ) {
    this.commentForm = this.fb.group({
      comment: ['', [Validators.required, noWhiteSpace]],
    });
    this.loginUserDetails = this.authSrvc.getFromLocal('currentUser');
  }
  get cf(): { [key: string]: AbstractControl } {
    return this.commentForm.controls;
  }

  navChange(event: any) {
    this.active = event.nextId;
    this.getDocumentList();
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.property_id = params['propertyId'];
      this.project_id = params['projectId'];
      this.finance_id = params['finance_id'];
      this.loadInitialData();
    });
  }

  loadInitialData(): void {
    forkJoin([
      this.propertyService.getPropertyDetails(
        this.property_id,
        this.project_id,
        this.commonSrvc.getFromLocal('property_category'),
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type
      ),
      this.commonSrvc.getPropertyTimeline(this.property_id),
      this.financeService.getDocumentList(
        this.finance_id,
        this.property_id,
        this.commonSrvc.getFromLocal('property_category')
      ),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([propertyDetails, timeline, documents, notifications]) => {
        if (propertyDetails.status == 200 && propertyDetails.data)
          this.propertyDetails = propertyDetails.data;
        if (timeline.status == 200 && timeline.data)
          this.timeline = timeline.data;
        if (documents.status == 200 && documents.data) {
          this.documents = documents.data;
          if (
            this.documents &&
            this.documents.finance_documents &&
            this.documents.finance_documents.length > 0 &&
            this.documents.finance_documents[this.active - 1]
              .finance_document_comments.length
          ) {
            this.commentReplyForm = this.fb.group({});
            for (
              let i = 0;
              i <
              this.documents.finance_documents[this.active - 1]
                .finance_document_comments.length;
              i++
            ) {
              const control = new FormControl('', [
                Validators.required,
                noWhiteSpace,
              ]);
              this.commentReplyForm.addControl('comment_reply_' + i, control);
            }
          }
        }
        if (notifications.stauts == 200)
          this.notificationSrvc.setNotificationCount(notifications.data);
      });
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

  getTimeline() {
    this.commonSrvc.getPropertyTimeline(this.property_id).subscribe({
      next: (res: any) => {
        if (res.status == 200 && res.data) {
          this.timeline = res.data;
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  getDocumentList() {
    this.financeService
      .getDocumentList(
        this.finance_id,
        this.property_id,
        this.commonSrvc.getFromLocal('property_category')
      )
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.documents = res.data;
            if (
              this.documents &&
              this.documents.finance_documents &&
              this.documents.finance_documents.length > 0 &&
              this.documents.finance_documents[this.active - 1]
                .finance_document_comments.length
            ) {
              this.commentReplyForm = this.fb.group({});
              for (
                let i = 0;
                i <
                this.documents.finance_documents[this.active - 1]
                  .finance_document_comments.length;
                i++
              ) {
                const control = new FormControl('', [
                  Validators.required,
                  noWhiteSpace,
                ]);
                this.commentReplyForm.addControl('comment_reply_' + i, control);
              }
            }
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  view(event: MouseEvent, filename: any) {
    const fileUrl = `${this.MEDIA_BUCKET_DOCUMENT}${this.FINANCE_DOCUMENT}${filename}`;
    const request = new XMLHttpRequest();
    request.open('HEAD', fileUrl, false);
    request.send();

    if (request.status === 404 || request.status === 403) {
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
    if (this.commentForm.invalid) return;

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
            this.scrollToBottom();
          }
        },
        error: (err: any) => console.error(err),
      });
  }

  scrollToBottom() {
    const commentsList = document.getElementById('commentsList');
    if (commentsList) commentsList.scrollTop = commentsList.scrollHeight;
  }

  trackByDocumentId(index: number, item: any): any {
    return item.id; // Replace "id" with a unique identifier property of your item
  }

  autoResizeCommentBox() {
    const textarea = document.getElementById(
      'myTextArea'
    ) as HTMLTextAreaElement;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }

  autoResizeReplyBox(id: any) {
    const textarea = document.getElementById(id) as HTMLTextAreaElement;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  }

  replyOnComment(
    formControlName: any,
    finance_document_id: any,
    comment_id: any
  ) {
    if (this.commentReplyForm.get(formControlName)?.status == 'INVALID') {
      return;
    }
    this.financeService
      .replyOnComment({
        finance_document_id,
        comment_id,
        comment: this.commentReplyForm.get(formControlName)?.value,
      })
      .subscribe({
        next: (res: any) => {
          if (res.status == 200 && res.data) {
            this.commentReplyForm.get(formControlName)?.setValue('');
            this.documents.finance_documents[
              this.active - 1
            ].finance_document_comments = res.data;
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  viewProperty() {
    this.router.navigate(['/broker/view-property/'], {
      queryParams: {
        project_id: this.project_id,
        id: this.propertyDetails.id,
        deviceType: 'web',
        e: this.loginUserDetails.encryptEmail,
        p: this.loginUserDetails.pin,
      },
    });
  }

  acceptReject(documentType: any, id: any, status: any) {
    let data: any;
    if (documentType == 'finance') {
      data = {
        id: id,
        statusType: documentType,
        status: status,
        deal_log_id: this.timeline[2].id,
        deal_log_status: status == 1 ? 2 : 0,
        property_id: this.property_id,
      };
    } else {
      data = {
        id: id,
        statusType: documentType,
        status: status,
        property_id: this.property_id,
      };
    }
    this.financeService.acceptReject(data).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          this.loadInitialData();
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }
}
