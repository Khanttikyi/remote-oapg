import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { FileUploadConfigInterface } from 'src/app/shared/models';
import { CommonService, UploadFileService } from 'src/app/shared/services';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { environment } from 'src/environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { Options } from 'ngx-google-places-autocomplete/objects/options/options';
import { CookieService } from 'ngx-cookie-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-set-profile',
  templateUrl: './set-profile.component.html',
  styleUrls: ['./set-profile.component.scss'],
})
export class SetProfileComponent implements OnInit {
  user: any;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  MOBILE_REGEX = new RegExp(
    /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im
  );
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  EXPERIENCE_REGEX = new RegExp(/^[0-9]{0,2}$/im);
  WEBSITE_REGEX =
    /^(https?:\/\/)?(www\.)+([a-zA-Z0-9]+(-?[a-zA-Z0-9])*\.)+[\w]{2,}(\/\S*)?$/;
  ABN_REGEX = new RegExp(/^(\d *?){11}$/);
  POST_CODE_PATTERN = new RegExp(/^(?=.*\d).{4,8}$/);
  options: Options = new Options({
    componentRestrictions: { country: 'AU' },
  });
  profileForm: FormGroup = new FormGroup({
    firstName: new FormControl(''),
    lastName: new FormControl(''),
    companyName: new FormControl(''),
    mobileNumber: new FormControl(''),
  });
  submitted: boolean = false;
  profileImageConfig: FileUploadConfigInterface = {
    fileTypes: environment.imageFileAllowedFormats,
    size: environment.imageFileUploadSize,
  };
  certificateConfig: FileUploadConfigInterface = {
    fileTypes: environment.contentFileAllowedFormats,
    size: environment.contentFileUploadSize,
  };
  selectedImageSrc!: string;
  private selectedProfileImage: File | undefined;
  selectedCertificateSrc: string | undefined;
  private selectedCertificate: File | undefined;
  constructor(
    public fb: FormBuilder,
    public authSrvc: AuthService,
    private commonSrvc: CommonService,
    private sanitizer: DomSanitizer,
    private fileUploadService: UploadFileService,
    private cookieService: CookieService,
    private router: Router
  ) {
    this.profileForm = this.fb.group({
      first_name: [
        '',
        [Validators.required, Validators.maxLength(20), noWhiteSpace],
      ],
      last_name: [
        '',
        [Validators.required, Validators.maxLength(20), noWhiteSpace],
      ],
      email: ['', [Validators.required, Validators.pattern(this.EMAIL_REGEX)]],
      designation: [''],
      experience: [''],
      company_name: [
        '',
        [Validators.required, Validators.maxLength(50), noWhiteSpace],
      ],
      mobile_no: [
        '',
        [Validators.required, Validators.pattern(this.MOBILE_REGEX)],
      ],
      is_australian_citizen: ['', [Validators.required]],
      licence_no: ['', [Validators.required, noWhiteSpace]],
      licence_certificate: ['', [Validators.required]],
      abn_no: ['', [Validators.required, Validators.pattern(this.ABN_REGEX)]],
      profile_image: [''],
      website: [''],
      about: [''],
      address: ['', [Validators.required, Validators.maxLength(250)]],
      city: ['', [Validators.required, Validators.maxLength(50)]],
      state: ['', [Validators.required, Validators.maxLength(50)]],
      post_code: [
        '',
        [Validators.required, Validators.pattern(this.POST_CODE_PATTERN)],
      ],
      country: ['', [Validators.required, Validators.maxLength(50)]],
      lat: ['', [Validators.required]],
      long: ['', [Validators.required]],
    });
  }
  get f(): { [key: string]: AbstractControl } {
    return this.profileForm.controls;
  }

  ngOnInit(): void {
    this.getProfile();
    this.f['email'].disable();
  }

  getProfile() {
    this.user = this.authSrvc.getFromLocal('currentUser');
    if (this.user) {
      this.f['first_name'].setValue(this.user.first_name);
      this.f['last_name'].setValue(this.user.last_name);
      this.f['email'].setValue(this.user.email);
      this.f['company_name'].setValue(this.user.company_name);
      this.f['mobile_no'].setValue(this.user.mobile_no);
      this.f['abn_no'].setValue(this.user.abn_no || '');
      this.f['profile_image'].setValue(this.user.profile_image);
      this.f['address'].setValue(this.user.address);
      this.f['city'].setValue(this.user.city);
      this.f['state'].setValue(this.user.state);
      this.f['post_code'].setValue(this.user.post_code);
      this.f['country'].setValue(this.user.country);
      this.f['lat'].setValue(this.user.lat);
      this.f['long'].setValue(this.user.long);
      this.f['address'].setValidators([
        Validators.required,
        Validators.maxLength(250),
      ]);
      this.f['city'].setValidators([
        Validators.required,
        Validators.maxLength(50),
      ]);
      this.f['state'].setValidators([
        Validators.required,
        Validators.maxLength(50),
      ]);
      this.f['post_code'].setValidators([
        Validators.required,
        Validators.pattern(this.POST_CODE_PATTERN),
      ]);
      this.f['country'].setValidators([
        Validators.required,
        Validators.maxLength(50),
      ]);
      this.f['lat'].setValidators([Validators.required]);
      this.f['long'].setValidators([Validators.required]);
      if (this.user.profile_image && this.user.profile_image != '') {
        this.selectedImageSrc = `${this.MEDIA_URL}${this.USER_IMAGE_PATH}${this.user.profile_image}`;
      }
      if (this.f['abn_no'].value && this.f['abn_no'].value != '') {
        this.f['abn_no'].disable();
      }
      if (
        this.user &&
        this.user.first_name &&
        this.user.first_name != '' &&
        this.user.role_id == 1
      ) {
        //   this.profileForm.removeControl('company_name');
        //  this.profileForm.removeControl('abn_no');
        this.f['company_name'].setValue('');
        this.f['abn_no'].setValue('');
        this.f['company_name'].clearValidators();
        this.f['abn_no'].clearValidators();
        this.f['website'].clearValidators();
        this.f['address'].clearValidators();
        this.f['city'].clearValidators();
        this.f['state'].clearValidators();
        this.f['post_code'].clearValidators();
        this.f['country'].clearValidators();
        this.f['lat'].clearValidators();
        this.f['long'].clearValidators();
        this.profileForm.updateValueAndValidity();
      }
      if (this.user.role_id == 1) {
        // this.f['address'].clearValidators();
        // this.f['city'].clearValidators();
        // this.f['state'].clearValidators();
        // this.f['post_code'].clearValidators();
        // this.f['country'].clearValidators();
        this.f['licence_no'].clearValidators();
        this.f['licence_certificate'].clearValidators();
        this.f['is_australian_citizen'].clearValidators();
        this.profileForm.updateValueAndValidity();
      }
      if (this.user.role_id == 2 || this.user.role_id == 5) {
        this.f['licence_no'].setValue(this.user.licence_no || '');
        this.f['licence_certificate'].setValue(this.user.licence_no || '');
        this.f['designation'].setValue(this.user.designation);
        this.f['experience'].setValue(this.user.experience);
        this.f['about'].setValue(this.user.about);
        this.f['abn_no'].clearValidators();
        this.f['website'].clearValidators();
        this.f['is_australian_citizen'].clearValidators();
        this.f['designation'].setValidators([
          Validators.required,
          Validators.maxLength(30),
          noWhiteSpace,
        ]);
        this.f['experience'].setValidators([
          Validators.required,
          Validators.pattern(this.EXPERIENCE_REGEX),
          noWhiteSpace,
        ]);
        this.f['about'].setValidators([
          Validators.required,
          Validators.maxLength(1000),
          noWhiteSpace,
        ]);
        this.profileForm.updateValueAndValidity();
      }
      if (
        this.user &&
        this.user.first_name &&
        this.user.first_name != '' &&
        this.user.role_id == 2
      ) {
        this.f['licence_no'].clearValidators();
        this.f['licence_certificate'].clearValidators();
        this.profileForm.updateValueAndValidity();
      }
      if (this.user.role_id == 5) {
        this.f['address'].clearValidators();
        this.f['city'].clearValidators();
        this.f['state'].clearValidators();
        this.f['post_code'].clearValidators();
        this.f['country'].clearValidators();
        this.f['licence_no'].clearValidators();
        this.f['licence_certificate'].clearValidators();
        this.f['lat'].clearValidators();
        this.f['long'].clearValidators();
        this.profileForm.updateValueAndValidity();
      }
      if (this.user.role_id == 3) {
        this.f['abn_no'].clearValidators();
        this.f['company_name'].clearValidators();
        this.f['website'].clearValidators();
        this.f['licence_no'].clearValidators();
        this.f['licence_certificate'].clearValidators();
        this.f['is_australian_citizen'].setValidators([Validators.required]);
        this.f['is_australian_citizen'].setValue(
          this.user.is_australian_citizen.toString() || ''
        );
        this.profileForm.updateValueAndValidity();
      }
      if (this.user.role_id == 4) {
        this.f['designation'].setValue(this.user.designation);
        this.f['experience'].setValue(this.user.experience);
        this.f['about'].setValue(this.user.about);
        this.f['website'].setValue(this.user.website);
        this.f['abn_no'].clearValidators();
        this.f['licence_no'].clearValidators();
        this.f['licence_certificate'].clearValidators();
        this.f['is_australian_citizen'].clearValidators();
        this.f['website'].setValidators([
          Validators.required,
          Validators.pattern(this.WEBSITE_REGEX),
        ]);
        this.f['designation'].setValidators([
          Validators.required,
          Validators.maxLength(30),
          noWhiteSpace,
        ]);
        this.f['experience'].setValidators([
          Validators.required,
          Validators.pattern(this.EXPERIENCE_REGEX),
          noWhiteSpace,
        ]);
        this.f['about'].setValidators([
          Validators.required,
          Validators.maxLength(1000),
          noWhiteSpace,
        ]);
        this.profileForm.updateValueAndValidity();
      }
    }
  }
  setSelectedImage(event: File): void {
    this.selectedImageSrc = URL.createObjectURL(event);
    this.selectedProfileImage = event;
    this.profileForm.get('profile_image')?.setValue(event.name);
  }
  setSelectedCertificate(event: File): void {
    this.selectedCertificateSrc = URL.createObjectURL(event);
    this.selectedCertificate = event;
    this.profileForm.get('licence_certificate')?.setValue(event.name);
  }

  closeCertificate() {
    this.selectedCertificateSrc = undefined;
    this.profileForm.get('licence_certificate')?.setValue('');
  }
  submit() {
    this.submitted = true;
    if (this.profileForm.valid) {
      this.authSrvc.setProfile(this.profileForm.getRawValue()).subscribe({
        next: (res: any) => {
          if (res.status == 200) {
            if (this.selectedProfileImage) {
              this.uploadImage(
                res.data.profileUrl.signedRequest,
                res.data.profileUrl.url,
                this.selectedProfileImage
              );
            }
            if (this.selectedCertificate) {
              this.uploadImage(
                res.data.certificateUrl.signedRequest,
                res.data.certificateUrl.url,
                this.selectedCertificate
              );
            }
            let user = this.authSrvc.getFromLocal('currentUser');
            let resData = res.data.result;
            resData.jwtToken = user.jwtToken;
            resData.role_id = user.role_id;
            if (user.role_id == 2) {
              resData.deed_status = user.deed_status;
            }
            this.authSrvc.setInLocal('currentUser', resData);
            setTimeout(() => {
              this.commonSrvc.setUser(resData);
            }, 2000);
            let data: any = this.cookieService.get('guest_navigation_data');
            if (data) {
              data = JSON.parse(data);
            }
            console.log('data***', data);
            
            if (resData.role_id == 3 && data && data.project_id) {
              this.commonSrvc.setInLocal(
                'property_category',
                data.property_category
              );
              this.router.navigate(['/buyer/view-property/'], {
                queryParams: {
                  project_id: data.project_id,
                  id: data.property_id,
                },
              });
              this.cookieService.delete('guest_navigation_data');
            } else if(resData.role_id != 3) {
              this.cookieService.delete('guest_navigation_data');
              this.commonSrvc.navigateByRole(resData.role_id);
            }
          }
        },
        error: (err: any) => {},
      });
    }
  }

  uploadImage(signedRequest: string, fileUrl: string, file: File): void {
    if (file) {
      this.fileUploadService.doUpload(
        signedRequest,
        fileUrl,
        file,
        (url) => {}
      );
    }
  }
  resetForm() {
    if (this.f['abn_no'].disabled) {
      this.profileForm.reset({
        email: this.f['email'].value,
        abn_no: this.f['abn_no'].value,
      });
    } else {
      this.profileForm.reset({
        email: this.f['email'].value,
      });
    }
  }
  navigateByRole() {
    this.commonSrvc.navigateByRole(this.user.role_id);
  }

  handleAddressChange(address: any) {
    this.f['address'].setValue(address.formatted_address);
    this.f['lat'].setValue(address.geometry.location.lat());
    this.f['long'].setValue(address.geometry.location.lng());
    for (let i = 1; i < address.address_components.length; i++) {
      let mapAddress = address.address_components[i];
      let houseNumber;
      let street;
      let mapCity;
      let mapState;
      let mapcountry;
      let mapPaostalCode;
      if (mapAddress.long_name != '') {
        if (mapAddress.types[0] == 'street_number') {
          houseNumber = mapAddress.long_name;
        } else {
          houseNumber = '';
        }
        if (mapAddress.types[0] == 'route') {
          street = mapAddress.long_name;
        } else {
          street = '';
        }

        if (mapAddress.types[0] == 'locality') {
          mapCity = mapAddress.long_name;
          this.f['city'].setValue(mapCity);
        } else {
          mapCity = '';
        }
        if (mapAddress.types[0] == 'administrative_area_level_1') {
          mapState = mapAddress.long_name;
          this.f['state'].setValue(mapState);
        } else {
          mapState = '';
        }
        if (mapAddress.types[0] == 'country') {
          mapcountry = mapAddress.long_name;
          this.f['country'].setValue(mapcountry);
        } else {
          mapcountry = '';
        }
        if (mapAddress.types[0] == 'postal_code') {
          mapPaostalCode = mapAddress.long_name + ',';
          this.f['post_code'].setValue(mapPaostalCode.replace(/,/g, ''));
        } else {
          mapPaostalCode = '';
        }
        let streets = street && houseNumber ? houseNumber + ', ' + street : '';
        mapAddress = streets ? streets : street;
      }
    }
  }
}
