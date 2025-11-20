import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { FileUploadConfigInterface } from 'src/app/shared/models';
import {
  CommonService,
  UploadFileService,
  UtilService,
} from 'src/app/shared/services';
import { Compare, noWhiteSpace } from 'src/app/utility/must-match.validator';
import { environment } from 'src/environments/environment';
import { ProjectService } from '../../services/project.service';
import { catchError, forkJoin, of } from 'rxjs';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-create-project',
  templateUrl: './create-project.component.html',
  styleUrls: ['./create-project.component.scss'],
})
export class CreateProjectComponent implements OnInit {
  property_count: any;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  project_id: any;
  entity_id: any;
  masters: any = {
    statusMaster: [],
    typeMaster: [],
    suburbMaster: [],
    entityMaster: [],
  };
  PRICE_PATTERN = new RegExp(/^(?=.*[1-9])\d{0,8}(\.\d{1,2})?$/);
  projectForm: FormGroup = new FormGroup({
    firstName: new FormControl(''),
    lastName: new FormControl(''),
    companyName: new FormControl(''),
    mobileNumber: new FormControl(''),
  });
  submitted: boolean = false;
  logoImageConfig: FileUploadConfigInterface = {
    fileTypes: environment.imageFileAllowedFormats,
    size: environment.imageFileUploadSize,
  };
  selectedLogoSrc: string | undefined;
  selectedBannerSrc: string | undefined;
  private selectedLogoImage: File | undefined;
  private selectedBannerImage: File | undefined;
  constructor(
    public commonSrvc: CommonService,
    private fb: FormBuilder,
    private sanitizer: DomSanitizer,
    private router: Router,
    private route: ActivatedRoute,
    private projectSrvc: ProjectService,
    private fileUploadService: UploadFileService,
    private util: UtilService,
    private notificationSrvc: NotificationService
  ) {
    this.projectForm = this.createFormGroup();
    this.project_id = this.route.snapshot.paramMap.get('id');
    this.entity_id = this.route.snapshot.paramMap.get('companyId');
    if (this.entity_id > 0) {
      this.f['entity_id'].setValue(this.entity_id);
    }
    if (this.project_id > 0) {
      this.projectForm.controls['project_category'].setValue(
        this.commonSrvc.getFromLocal('property_category')
      );
    }
  }
  get f(): { [key: string]: AbstractControl } {
    return this.projectForm.controls;
  }
  private createFormGroup(): FormGroup {
    return this.fb.group({
      id: [0],
      project_category: ['1'],
      entity_id: ['', [Validators.required]],
      name: ['', [Validators.required, Validators.maxLength(50), noWhiteSpace]],
      type: ['', [Validators.required]],
      project_status: ['', [Validators.required]],
      suburb: ['', [Validators.required]],
      min_price: [
        '',
        [Validators.required, Validators.pattern(this.PRICE_PATTERN)],
      ],
      max_price: [
        '',
        [Validators.required, Validators.pattern(this.PRICE_PATTERN)],
      ],
      description: [
        '',
        [Validators.required, noWhiteSpace, Validators.maxLength(1000)],
      ],
      logo: ['', [Validators.required]],
      banner: ['', [Validators.required]],
    });
  }
  ngOnInit(): void {
    if (this.project_id > 0) {
      this.projectForm.controls['project_category'].disable();
    }
    this.loadInitialData();
    this.valueChanges();
  }

  private loadInitialData(): void {
    const projectMasters$ = this.getProjectMastersObservable();
    const projectDetails$ =
      this.project_id > 0
        ? this.projectSrvc.viewEditProject(this.project_id, 1)
        : of(null);

    forkJoin([
      projectMasters$,
      projectDetails$,
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([mastersRes, details, notificationRes]) => {
        this.handleMastersResponse(mastersRes);
        this.handleProjectDetailsResponse(details);
        this.handleNotificationResponse(notificationRes);
      });
  }

  getProjectMastersObservable() {
    return this.projectSrvc.getProjectMasters(this.f['project_category'].value, true);
  }

  private handleMastersResponse(res: any): void {
    if (res && res.status === 200) {
      const masters = {
        statusMaster: res.data.statusMaster || [],
        typeMaster: res.data.typeMaster || [],
        suburbMaster: res.data.suburbMaster || [],
        entityMaster: res.data.entityMaster || [],
      };
      this.commonSrvc.setInLocal('projectMasters', masters);
      this.masters.statusMaster = [
        { id: '', name: 'Select Status' },
        ...masters.statusMaster,
      ];
      this.masters.typeMaster = [
        { id: '', name: 'Select Type' },
        ...masters.typeMaster,
      ];
      this.masters.suburbMaster = [
        { id: '', name: 'Select Suburb' },
        ...masters.suburbMaster,
      ];
      this.masters.entityMaster = [
        { id: '', name: 'Select Entity' },
        ...masters.entityMaster,
      ];
    }
  }

  private handleProjectDetailsResponse(res: any): void {
    if (res && res.status === 200) {
      res.data.project_category = res.data.project_category.toString();
      // Convert min_price and max_price to numbers if they are strings
      res.data.min_price = res.data.min_price
        ? parseFloat(res.data.min_price.replace(/,/g, ''))
        : null;
      res.data.max_price = res.data.max_price
        ? parseFloat(res.data.max_price.replace(/,/g, ''))
        : null;
      this.projectForm.patchValue(res.data);
      this.property_count = res.data.property_count;
      this.selectedLogoSrc = this.MEDIA_URL + this.LOGO_PATH + res.data.logo;
      this.selectedBannerSrc =
        this.MEDIA_URL + this.BANNER_PATH + res.data.banner;
    }
  }

  private handleNotificationResponse(res: any): void {
    if (res && res.status === 200) {
      this.notificationSrvc.setNotificationCount(res.data);
    }
  }

  onCategoryChange(ev: any) {
    this.f['entity_id'].setValue('');
    this.getProjectMasters();
  }

  private getProjectMasters(): void {
    this.projectSrvc
      .getProjectMasters(this.f['project_category'].value, true)
      .subscribe({
        next: (res) => this.handleMastersResponse(res),
        error: (err) => console.error(err),
      });
  }

  getProjectDetails() {
    this.projectSrvc.viewEditProject(this.project_id, 1).subscribe({
      next: (res: any) => {
        if (res.status == 200) {
          res.data.project_category = res.data.project_category.toString();
          this.projectForm.patchValue(res.data);
          this.property_count = res.data.property_count;
          this.selectedLogoSrc =
            this.MEDIA_URL + this.LOGO_PATH + res.data.logo;
          this.selectedBannerSrc =
            this.MEDIA_URL + this.BANNER_PATH + res.data.banner;
        }
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  valueChanges() {
    this.projectForm.controls['min_price'].valueChanges.subscribe(
      (selected_min_value: number) => {
        if (
          Number(this.f['min_price'].value) &&
          Number(this.f['max_price'].value)
        ) {
          if (Number(selected_min_value) > Number(this.f['max_price'].value)) {
            let minErrorGreater = selected_min_value
              .toString()
              .match(this.PRICE_PATTERN);
            if (minErrorGreater == null) {
              this.projectForm.controls['min_price'].setValidators([
                Validators.pattern(this.PRICE_PATTERN),
              ]);
            } else {
              this.projectForm.controls['min_price'].setErrors({
                min_greater: true,
              });
            }
          } else if (
            Number(selected_min_value) < Number(this.f['max_price'].value)
          ) {
            let minErrorLess = selected_min_value
              .toString()
              .match(this.PRICE_PATTERN);
            if (minErrorLess == null) {
              this.projectForm.controls['min_price'].setValidators([
                Validators.pattern(this.PRICE_PATTERN),
              ]);
            } else {
              this.projectForm.controls['min_price'].setErrors(null);
            }
          }
        }
        this.projectForm.updateValueAndValidity();
      }
    );
    this.projectForm.controls['max_price'].valueChanges.subscribe(
      (selected_max_value: number) => {
        if (
          Number(this.f['min_price'].value) &&
          Number(this.f['max_price'].value)
        ) {
          if (Number(selected_max_value) < Number(this.f['min_price'].value)) {
            let maxErrorLess = selected_max_value
              .toString()
              .match(this.PRICE_PATTERN);
            if (maxErrorLess == null) {
              this.projectForm.controls['max_price'].setValidators([
                Validators.pattern(this.PRICE_PATTERN),
              ]);
            } else {
              this.projectForm.controls['max_price'].setErrors({
                max_leasser: true,
              });
            }
          } else if (
            Number(selected_max_value) > Number(this.f['min_price'].value)
          ) {
            let maxErrorGreater = selected_max_value
              .toString()
              .match(this.PRICE_PATTERN);
            if (maxErrorGreater == null) {
              this.projectForm.controls['max_price'].setValidators([
                Validators.pattern(this.PRICE_PATTERN),
              ]);
            } else {
              this.projectForm.controls['max_price'].setErrors(null);
            }
          }
        }
        this.projectForm.updateValueAndValidity();
      }
    );
  }

  setSelectedLogo(event: File): void {
    this.selectedLogoSrc = URL.createObjectURL(event);
    this.selectedLogoImage = event;
    this.projectForm.get('logo')?.setValue(event.name);
  }

  closeLogo() {
    this.selectedLogoSrc = undefined;
    this.projectForm.get('logo')?.setValue('');
  }

  setSelectedBanner(event: File): void {
    this.selectedBannerSrc = URL.createObjectURL(event);
    this.selectedBannerImage = event;
    this.projectForm.get('banner')?.setValue(event.name);
  }

  closeBanner() {
    this.selectedBannerSrc = undefined;
    this.projectForm.get('banner')?.setValue('');
  }

  clearForm() {
    this.projectForm.reset();
    this.selectedLogoSrc = undefined;
    this.selectedBannerSrc = undefined;
    this.masters.statusMaster = this.masters.statusMaster.filter(
      (item: any) => item.id !== ''
    );
    this.masters.typeMaster = this.masters.typeMaster.filter(
      (item: any) => item.id !== ''
    );
    this.masters.suburbMaster = this.masters.suburbMaster.filter(
      (item: any) => item.id !== ''
    );
    this.masters.entityMaster = this.masters.entityMaster.filter(
      (item: any) => item.id !== ''
    );
    this.masters.statusMaster.unshift({ id: '', name: 'Select Status' });
    this.masters.typeMaster.unshift({ id: '', name: 'Select Type' });
    this.masters.suburbMaster.unshift({ id: '', name: 'Select Suburb' });
    this.masters.entityMaster.unshift({ id: '', name: 'Select Entity' });
  }

  createProject(): void {
    this.submitted = true;
    if (this.projectForm.valid) {
      const data = {
        ...this.projectForm.getRawValue(),
        id: this.project_id > 0 ? this.project_id : 0,
      };
      this.projectSrvc.createProject(data).subscribe({
        next: (res) => this.handleCreateProjectResponse(res),
        error: (err) => console.error(err),
      });
    }
  }

  private handleCreateProjectResponse(res: any): void {
    if (res.status === 200) {
      if (res.data) {
        if (res.data.logoUrl?.signedRequest && this.selectedLogoImage) {
          this.uploadImage(
            res.data.logoUrl.signedRequest,
            res.data.logoUrl.url,
            this.selectedLogoImage,
            'logo'
          );
        }
        if (res.data.bannerUrl?.signedRequest && this.selectedBannerImage) {
          this.uploadImage(
            res.data.bannerUrl.signedRequest,
            res.data.bannerUrl.url,
            this.selectedBannerImage,
            'banner'
          );
        }
          this.commonSrvc.back();
      }
    }
  }

  private uploadImage(
    signedRequest: string,
    fileUrl: string,
    file: File,
    type: string
  ): void {
    this.fileUploadService.doUpload(signedRequest, fileUrl, file, () => {
      if (type === 'logo') {
        this.projectForm.get('logo')?.setValue(fileUrl);
      } else if (type === 'banner') {
        this.projectForm.get('banner')?.setValue(fileUrl);
      }
      this.commonSrvc.back();
    });
  }
}
