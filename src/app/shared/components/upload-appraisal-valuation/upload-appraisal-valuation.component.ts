import { Component, Input, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from 'src/app/core/services/auth.service';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { environment } from 'src/environments/environment';
import { FileUploadConfigInterface } from '../../models';
import { CommonService, UploadFileService } from '../../services';

@Component({
  selector: 'app-upload-appraisal-valuation',
  templateUrl: './upload-appraisal-valuation.component.html',
  styleUrls: ['./upload-appraisal-valuation.component.scss'],
})
export class UploadAppraisalValuationComponent implements OnInit {
  @Input() property_id: any;
  @Input() is_appraisal: boolean = false;
  PRICE_PATTERN = new RegExp(/^(?=.*[1-9])\d{0,8}(\.\d{1,2})?$/);
  submitted: boolean = false;
  appraisal_valuation_form: FormGroup;
  documentConfig: FileUploadConfigInterface = {
    fileTypes: environment.contentFileAllowedFormats,
    size: environment.imageFileUploadSize,
  };
  selectedDocumentSrc: string | undefined;
  private selectedDocument: File | undefined;
  loginUserDetails: any = this.authSrvc.getFromLocal('currentUser');
  constructor(
    private activeModal: NgbActiveModal,
    private fb: FormBuilder,
    public commonSrvc: CommonService,
    private fileUploadService: UploadFileService,
    private authSrvc: AuthService
  ) {
    this.appraisal_valuation_form = this.fb.group({
      property_id: [''],
      valuation_date: ['', [Validators.required]],
      appraisal_date: ['', [Validators.required]],
      inspection_date: ['', [Validators.required]],
      current_market_value: [
        '',
        [Validators.required, Validators.pattern(this.PRICE_PATTERN)],
      ],
      document: ['', [Validators.required, noWhiteSpace]],
      user_name: [
        '',
        [Validators.required, Validators.maxLength(50), noWhiteSpace],
      ],
    });
  }

  ngOnInit(): void {
    this.f['property_id'].setValue(this.property_id);
  }

  getCurrentDate(): string {
    return new Date().toISOString().split('T')[0]; // Get current date in YYYY-MM-DD format
  }

  dismiss() {
    this.activeModal.dismiss();
  }

  get f(): { [key: string]: AbstractControl } {
    return this.appraisal_valuation_form.controls;
  }

  setSelectedDocument(event: File): void {
    this.selectedDocumentSrc = URL.createObjectURL(event);
    this.selectedDocument = event;
    this.f['document']?.setValue(event.name);
  }

  closeDocument() {
    this.selectedDocumentSrc = undefined;
    this.f['document']?.setValue('');
  }

  submit() {
    if (this.is_appraisal) {
      this.f['valuation_date'].clearValidators();
      this.appraisal_valuation_form.removeControl('valuation_date');
      this.appraisal_valuation_form.updateValueAndValidity();
    }
    if (!this.is_appraisal) {
      this.f['appraisal_date'].clearValidators();
      this.appraisal_valuation_form.removeControl('appraisal_date');
      this.appraisal_valuation_form.updateValueAndValidity();
    }
    if (this.loginUserDetails.role_id == 5) {
      this.appraisal_valuation_form.removeControl('user_name');
      this.appraisal_valuation_form.updateValueAndValidity();
    }
    console.log(this.appraisal_valuation_form);
    this.submitted = true;
    if (this.appraisal_valuation_form.status == 'INVALID') {
      return;
    }
    if (this.is_appraisal) {
      this.commonSrvc
        .upload_appraisal(this.appraisal_valuation_form.value)
        .subscribe({
          next: (res: any) => {
            if (
              res.status == 200 &&
              res.data &&
              res.data.appraisalDocumentUrl
            ) {
              if (this.selectedDocument) {
                this.uploadDoc(
                  res.data.appraisalDocumentUrl.signedRequest,
                  res.data.appraisalDocumentUrl.url,
                  this.selectedDocument
                );
              }
              setTimeout(() => {
                this.activeModal.close(true);
              }, 2000);
            }
          },
          error: (err) => {
            console.log(err);
          },
        });
    }
    if (!this.is_appraisal) {
      this.commonSrvc
        .upload_valuation(this.appraisal_valuation_form.value)
        .subscribe({
          next: (res: any) => {
            if (
              res.status == 200 &&
              res.data &&
              res.data.valuationDocumentUrl
            ) {
              if (this.selectedDocument) {
                this.uploadDoc(
                  res.data.valuationDocumentUrl.signedRequest,
                  res.data.valuationDocumentUrl.url,
                  this.selectedDocument
                );
              }
              setTimeout(() => {
                this.activeModal.close(true);
              }, 2000);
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
