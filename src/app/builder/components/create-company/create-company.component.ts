import { Component } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Options } from 'ngx-google-places-autocomplete/objects/options/options';
import { FileUploadConfigInterface } from 'src/app/shared/models';
import {
  CommonService,
  UploadFileService,
  UtilService,
} from 'src/app/shared/services';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { environment } from 'src/environments/environment';
import { CompanyService } from '../../services/company.service';
import { DomSanitizer } from '@angular/platform-browser';
import { MapsAPILoader, MouseEvent } from '@agm/core';
import { NotificationService } from 'src/app/shared/services/notification.service';

declare var google: any;
@Component({
  selector: 'app-create-company',
  templateUrl: './create-company.component.html',
  styleUrls: ['./create-company.component.scss'],
})
export class CreateCompanyComponent {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public LOGO_PATH = environment.COMPANY_LOGO_PATH;
  companyForm: FormGroup;
  submitted: boolean = false;
  options: Options = new Options({
    componentRestrictions: { country: 'AU' },
  });
  POST_CODE_PATTERN = new RegExp(/^(?=.*\d).{4,8}$/);
  ABN_REGEX = new RegExp(/^(\d *?){11}$/);
  logoImageConfig: FileUploadConfigInterface = {
    fileTypes: environment.imageFileAllowedFormats,
    size: environment.imageFileUploadSize,
  };
  lat: any = -27.4704528;
  lng: any = 153.0260341;
  selectedLogoSrc: string | undefined;
  private selectedLogoImage: File | undefined;
  company_id: any;
  geocoder = new google.maps.Geocoder();
  countryRestriction = {
    latLngBounds: {
      east: 153.569469029,
      north: -10.6681857235,
      south: -43.6345972634,
      west: 113.338953078,
    },
    strictBounds: true,
  };
  zoom: number = 12;
  searchedAddress: any;
  constructor(
    private fb: FormBuilder,
    private companyService: CompanyService,
    private router: Router,
    private route: ActivatedRoute,
    private fileUploadService: UploadFileService,
    private sanitizer: DomSanitizer,
    private util: UtilService,
    private notificationSrvc: NotificationService,
    private commonSrvc: CommonService
  ) {
    this.initializeForm();
    this.setInitialValues();
    this.company_id = this.route.snapshot.paramMap.get('id');
    if (this.company_id > 0) {
      this.getCompanyDetails();
    }
    this.getNotificationCount();
  }

  private initializeForm() {
    this.companyForm = this.fb.group({
      id: [0],
      name: [
        '',
        [Validators.required, Validators.maxLength(150), noWhiteSpace],
      ],
      abn_no: ['', [Validators.required, Validators.pattern(this.ABN_REGEX)]],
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
      logo: [''],
    });
  }

  private setInitialValues() {
    this.f['lat'].setValue(this.lat);
    this.f['long'].setValue(this.lng);
  }

  get f(): { [key: string]: AbstractControl } {
    return this.companyForm.controls;
  }

  private getNotificationCount() {
    this.commonSrvc.getNotificationCount().subscribe({
      next: (response) => {
        if (response.status == 200) {
          this.notificationSrvc.setNotificationCount(response.data);
        }
      },
      error: (error) => {
        console.error('Error fetching notification count:', error);
      },
    });
  }

  closeLogo() {
    this.selectedLogoSrc = undefined;
    this.companyForm.get('logo')?.setValue('');
  }

  setSelectedLogo(event: File): void {
    this.selectedLogoSrc = URL.createObjectURL(event);
    this.selectedLogoImage = event;
    this.companyForm.get('logo')?.setValue(event.name);
  }

  handleAddressChange(address: any) {
    this.lat = address.geometry.location.lat();
    this.lng = address.geometry.location.lng();
    this.f['lat'].setValue(this.lat);
    this.f['long'].setValue(this.lng);
    this.f['address'].setValue(address.formatted_address);
    this.searchedAddress = address.formatted_address;
    this.populateAddressComponents(address.address_components);
    this.zoom = 13;
  }

  private populateAddressComponents(addressComponents: any[]) {
    for (const component of addressComponents) {
      const componentType = component.types[0];
      switch (componentType) {
        case 'locality':
          this.f['city'].setValue(component.long_name);
          break;
        case 'administrative_area_level_1':
          this.f['state'].setValue(component.long_name);
          break;
        case 'country':
          this.f['country'].setValue(component.long_name);
          break;
        case 'postal_code':
          this.f['post_code'].setValue(component.long_name.replace(/,/g, ''));
          break;
        default:
          break;
      }
    }
  }

  markerDragEnd($event: MouseEvent) {
    this.lat = $event.coords.lat;
    this.lng = $event.coords.lng;
    this.getAddress(this.lat, this.lng);
  }

  private getAddress(latitude: number, longitude: number) {
    this.geocoder.geocode(
      { location: { lat: latitude, lng: longitude } },
      (results: any, status: string) => {
        if (status === 'OK' && results[0]) {
          this.searchedAddress = results[0].formatted_address;
          this.f['lat'].setValue(latitude);
          this.f['long'].setValue(longitude);
          this.f['address'].setValue(results[0].formatted_address);
          this.populateAddressComponents(results[0].address_components);
          this.zoom = 13;
        } else {
          this.util.showError(
            status === 'OK'
              ? 'No results found'
              : `Geocoder failed due to: ${status}`
          );
        }
      }
    );
  }

  clearForm() {
    this.companyForm.reset();
    this.selectedLogoImage = undefined;
    this.selectedLogoSrc = undefined;
    this.submitted = false;
  }

  private getCompanyDetails() {
    this.companyService.getCompanyDetails(this.company_id).subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          this.companyForm.patchValue(res.data);
          if (res.data.lat && res.data.long) {
            this.lat = parseFloat(res.data.lat);
            this.lng = parseFloat(res.data.long);
          }
          this.searchedAddress = res.data.address;
          if (res.data.logo) {
            this.selectedLogoSrc = `${this.MEDIA_URL}${this.LOGO_PATH}${res.data.logo}`;
          }
        }
      },
      error: (err: any) => {
        console.error('Error fetching company details:', err);
      },
    });
  }

  createUpdateEntity() {
    this.submitted = true;
    if (this.companyForm.invalid) {
      return;
    }
    this.companyService.createCompany(this.companyForm.value).subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          const logoUrl = res.data?.logoUrl;
          if (logoUrl?.signedRequest && this.selectedLogoImage) {
            this.uploadImage(
              logoUrl.signedRequest,
              logoUrl.url,
              this.selectedLogoImage
            );
          } else {
            this.navigateToCompanies();
          }
        }
      },
      error: (err: any) => {
        console.error('Error creating/updating company:', err);
      },
    });
  }

  private uploadImage(
    signedRequest: string,
    fileUrl: string,
    file: File
  ): void {
    this.fileUploadService.doUpload(signedRequest, fileUrl, file, (url) => {
      console.log('File uploaded to:', url);
    });
    setTimeout(() => this.navigateToCompanies(), 3000);
  }

  private navigateToCompanies() {
    this.router.navigate(['/builder/companies'], { replaceUrl: true });
  }
}
