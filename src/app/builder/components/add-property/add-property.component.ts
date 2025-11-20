import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  ViewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbNav } from '@ng-bootstrap/ng-bootstrap';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { Address } from 'ngx-google-places-autocomplete/objects/address';
import { Options } from 'ngx-google-places-autocomplete/objects/options/options';
import { FileUploadConfigInterface } from 'src/app/shared/models';
import {
  CommonService,
  UploadFileService,
  UtilService,
} from 'src/app/shared/services';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { environment } from 'src/environments/environment';
import { ProjectService } from '../../services/project.service';
import { PropertyService } from '../../services/property.service';
import { Location } from '@angular/common';
import { MapsAPILoader, MouseEvent } from '@agm/core';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { catchError, forkJoin, of } from 'rxjs';

declare var google: any;

@Component({
  selector: 'app-add-property',
  templateUrl: './add-property.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./add-property.component.scss'],
})
export class AddPropertyComponent {
  docsubmitted: boolean = false;
  @ViewChild('nav') nav!: NgbNav;
  project_name: any;
  active: any = 1;
  propertyForm: FormGroup;
  mediaForm: FormGroup;
  floorPlanForm: FormGroup;
  documentForm: FormGroup;
  project_id: any;
  property_id: any;
  dropdownSettings: IDropdownSettings = {
    singleSelection: false,
    enableCheckAll: false,
    idField: 'id',
    textField: 'name',
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    allowSearchFilter: false,
  };
  options: Options = new Options({
    componentRestrictions: { country: 'AU' },
  });
  propertyMasterData: any;
  submitted: boolean = false;
  PRICE_PATTERN = new RegExp(/^(?=.*[1-9])\d{0,8}(\.\d{1,2})?$/);
  NUMBER_PATTERN = new RegExp(/^(?=.*[1-9])\d{0,6}(\.\d{1,2})?$/);
  PROPERTY_FEATURES_PATTERN = new RegExp(/^(?=.*[0-9])\d{0,2}?$/);
  POST_CODE_PATTERN = new RegExp(/^(?=.*\d).{4,8}$/);
  URL_PATTERN = new RegExp(
    /^((http|https):\/\/.)[-a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)$/
  );
  property_feature: any = [];
  selectedClimateControls: any = [];
  selectedIndoorFeatures: any = [];
  selectedOutdoorFeatures: any = [];
  propertyImageConfig: FileUploadConfigInterface = {
    fileTypes: environment.imageFileAllowedFormats,
    size: environment.imageFileUploadSize,
  };
  propertyDocConfig: FileUploadConfigInterface = {
    fileTypes: environment.contentFileAllowedFormats,
    size: environment.imageFileUploadSize,
  };
  propertyVideoConfig: FileUploadConfigInterface = {
    fileTypes: environment.videoFileAllowedFormats,
    size: environment.contentVideoFileUploadSize,
  };
  selectedPropertyPhotosSrc: any = [];
  selectedNewPropertyPhotosSrc: any = [];
  selectedPropertyImages: any = [];
  selectedPropertyDocsSrc: any = [];
  selectedNewPropertyDocsSrc: any = [];
  selectedPropertyDocs: any = [];
  selectedFloorPlanSrc: string | undefined;
  private selectedFloorPlanImage: File | undefined;
  toursVideoUrl: any;
  selectedToursVideo: File | undefined;
  threeDtoursVideoUrl: any;
  selected3DToursVideo: File | undefined;
  docEvent: any;
  docId: any = '';
  selectedDocValue: any = '';
  isPropertyMasterDataLoaded: boolean = false;
  propertyDetails: any;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public MEDIA_URL_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  public PROPERTY_DOCUMENT_PATH = environment.PROPERTY_DOCUMENT_PATH;
  lat: any = -27.4704528;
  lng: any = 153.0260341;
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
  searchedAddress: any = '';
  property_category: any;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private propertyService: PropertyService,
    public projectService: ProjectService,
    private util: UtilService,
    private sanitizer: DomSanitizer,
    private ref: ChangeDetectorRef,
    private fileUploadService: UploadFileService,
    private location: Location,
    public commonSrvc: CommonService,
    private notificationService: NotificationService
  ) {
    this.propertyForm = this.fb.group({
      id: [0],
      property_category: [],
      project_id: [],
      name: [
        '',
        [Validators.required, Validators.maxLength(150), noWhiteSpace],
      ],
      type: ['', [Validators.required]],
      price_type: [1, [Validators.required]],
      fixed_price: [
        '',
        [Validators.required, Validators.pattern(this.PRICE_PATTERN)],
      ],
      min_price: [''],
      max_price: [''],
      new_or_established: ['', [Validators.required]],
      description: ['', [Validators.required, Validators.maxLength(5000)]],
      internal_size: [
        '',
        [Validators.required, Validators.pattern(this.NUMBER_PATTERN)],
      ],
      internal_size_unit: ['', [Validators.required]],
      external_size: [
        '',
        [Validators.required, Validators.pattern(this.NUMBER_PATTERN)],
      ],
      external_size_unit: ['', [Validators.required]],
      property_feature: this.fb.group({
        id: [0],
        rooms_cabin: [
          0,
          [
            Validators.required,
            Validators.pattern(this.PROPERTY_FEATURES_PATTERN),
          ],
        ],
        bedroom: [
          0,
          [
            Validators.required,
            Validators.pattern(this.PROPERTY_FEATURES_PATTERN),
          ],
        ],
        bathroom: [
          0,
          [
            Validators.required,
            Validators.pattern(this.PROPERTY_FEATURES_PATTERN),
          ],
        ],
        car_space: [
          0,
          [
            Validators.required,
            Validators.pattern(this.PROPERTY_FEATURES_PATTERN),
          ],
        ],
        toilet: [
          0,
          [
            Validators.required,
            Validators.pattern(this.PROPERTY_FEATURES_PATTERN),
          ],
        ],
        living_area: [
          0,
          [
            Validators.required,
            Validators.pattern(this.PROPERTY_FEATURES_PATTERN),
          ],
        ],
      }),
      property_features_other: this.fb.group({
        featureId: [],
        feature_attr: this.fb.array([
          this.fb.group({
            id: [0],
          }),
        ]),
      }),
      climate_control_features: this.fb.group({
        featureId: [],
        feature_attr: this.fb.array([
          this.fb.group({
            id: [0],
          }),
        ]),
      }),
      outdoor_features: this.fb.group({
        featureId: [],
        feature_attr: this.fb.array([
          this.fb.group({
            id: [0],
          }),
        ]),
      }),
      indoor_features: this.fb.group({
        featureId: [],
        feature_attr: this.fb.array([
          this.fb.group({
            id: [0],
          }),
        ]),
      }),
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
      tenure_type: ['0'],
      nabers_energy_rating: ['0'],
    });
    this.floorPlanForm = this.fb.group({
      property_id: [],
      fp_tour_video: [''],
      fp_floor_plan: [''],
      fp_3d_tour: [''],
      fp_external_link: [
        '',
        [Validators.pattern(this.URL_PATTERN), Validators.maxLength(1000)],
      ],
    });

    // media type 1 for image and 2 for video
    (this.mediaForm = this.fb.group({
      property_id: [],
      property_media: this.fb.array([
        // this.fb.group({
        //   id: [0],
        //   type: [1],
        //   filename:[''],
        // }),
      ]),
    })),
      (this.documentForm = this.fb.group({
        property_id: [],
        property_document: this.fb.array([
          // this.fb.group({
          //   id: [0],
          //   document_type_id: [],
          //   name: [''],
          // }),
        ]),
      })),
      this.propertyForm.get('price_type')?.valueChanges.subscribe((value) => {
        if (value == 1) {
          this.propertyForm
            .get('fixed_price')
            ?.setValidators([
              Validators.required,
              Validators.pattern(this.PRICE_PATTERN),
            ]);
          this.propertyForm.get('min_price')?.setValidators(null);
          this.propertyForm.get('max_price')?.setValidators(null);
          this.propertyForm.get('min_price')?.setValue('');
          this.propertyForm.get('max_price')?.setValue('');
        } else if (value == 2) {
          this.propertyForm.get('fixed_price')?.setValidators(null);
          this.propertyForm.get('fixed_price')?.setValue('');
          this.propertyForm
            .get('min_price')
            ?.setValidators([
              Validators.required,
              Validators.pattern(this.PRICE_PATTERN),
            ]);
          this.propertyForm
            .get('max_price')
            ?.setValidators([
              Validators.required,
              Validators.pattern(this.PRICE_PATTERN),
            ]);
        }
        this.propertyForm.get('fixed_price')?.updateValueAndValidity();
        this.propertyForm.get('min_price')?.updateValueAndValidity();
        this.propertyForm.get('max_price')?.updateValueAndValidity();
      });
    this.route.params.subscribe((params) => {
      this.project_id = params['projectId'];
      this.property_id = params['propertyId'];
      this.propertyForm.controls['project_id'].setValue(
        parseInt(this.project_id)
      );
      this.propertyForm.controls['id'].setValue(parseInt(this.property_id));
      this.floorPlanForm.controls['property_id'].setValue(
        parseInt(this.property_id)
      );
      this.mediaForm.controls['property_id'].setValue(
        parseInt(this.property_id)
      );
      this.documentForm.controls['property_id'].setValue(
        parseInt(this.property_id)
      );
    });
    this.f['lat'].setValue(this.lat);
    this.f['long'].setValue(this.lng);
    this.propertyForm.controls['property_category'].setValue(
      this.commonSrvc.getFromLocal('property_category')
    );
    forkJoin([
      this.propertyService
      .getPropertyMasters(this.f['property_category'].value),
      this.commonSrvc.getNotificationCount(),
    ])
      .pipe(
        catchError((error) => {
          // Handle error, e.g., hide loader
          console.error('Error in one of the requests:', error);
          // You can return an observable here, like throwError() to propagate the error
          this.util.hideSpinner();
          return of([]);
        })
      )
      .subscribe(([masterRes, notificationRes]) => {
        if (masterRes.status == 200) {
          this.propertyMasterData = masterRes.data;
          this.propertyMasterData.property_feature_other.featureAttr =
            this.propertyMasterData.property_feature_other.featureAttr.map(
              (item: any) => {
                return {
                  id: item.id,
                  name: item.name,
                  checked: false,
                };
              }
            );
          this.f['property_features_other']
            .get('featureId')
            ?.setValue(masterRes.data.property_feature_other.featureId);
          this.f['climate_control_features']
            .get('featureId')
            ?.setValue(masterRes.data.climate_control_energy.featureId);
          this.f['outdoor_features']
            .get('featureId')
            ?.setValue(masterRes.data.outdoor_feature.featureId);
          this.f['indoor_features']
            .get('featureId')
            ?.setValue(masterRes.data.indoor_feature.featureId);
          this.propertyMasterData.propertyDocumentMaster.unshift({
            id: '',
            name: 'Select document',
          });
          this.propertyMasterData.propertyTypeMaster.unshift({
            id: '',
            name: 'Select type',
          });
          this.propertyMasterData.propertySizeUnitMaster.unshift({
            id: '',
            name: 'Select size',
          });
          if (this.f['property_category'].value == 2) {
            this.propertyMasterData.propertyNabersRatingMaster.unshift({
              id: '0',
              ratings: 'Any',
            });
            this.propertyMasterData.propertyTenureMaster.unshift({
              id: '0',
              name: 'Any',
            });
          }

          this.ref.detectChanges();
          this.isPropertyMasterDataLoaded = true;
          if (this.property_id > 0) {
            this.getPropertyDetails();
          }
        }
        if (notificationRes && notificationRes.status == 200) {
          this.notificationService.setNotificationCount(
            notificationRes.data
          );
        }
      });
    this.propertyForm.get('external_size_unit')?.disable();
    this.valueChanges();
  }

  get f(): { [key: string]: AbstractControl } {
    return this.propertyForm.controls;
  }

  get floorPlan(): { [key: string]: AbstractControl } {
    return this.floorPlanForm.controls;
  }

  get featureForm(): { [key: string]: AbstractControl } {
    return (this.propertyForm.get('property_feature') as FormGroup).controls;
  }

  get propertyFeatureOthersForm() {
    return (this.propertyForm.get('property_features_other') as FormGroup).get(
      'feature_attr'
    ) as FormArray;
  }

  get climateControlFeaturesForm() {
    return (this.propertyForm.get('climate_control_features') as FormGroup).get(
      'feature_attr'
    ) as FormArray;
  }

  get outdoorFeaturesForm() {
    return (this.propertyForm.get('outdoor_features') as FormGroup).get(
      'feature_attr'
    ) as FormArray;
  }

  get indoorFeaturesForm() {
    return (this.propertyForm.get('indoor_features') as FormGroup).get(
      'feature_attr'
    ) as FormArray;
  }

  get media() {
    return this.mediaForm.get('property_media') as FormArray;
  }

  get document() {
    return this.documentForm.get('property_document') as FormArray;
  }

  goBack() {
    this.location.back();
  }

  changePriceType(event: any) {
    if (event.target.value == 1) {
      this.propertyForm.controls['fixed_price'].setValidators([
        Validators.required,
        Validators.pattern(this.PRICE_PATTERN),
      ]);
    } else if (event.target.value == 2) {
      this.propertyForm.controls['fixed_price'].setValidators(null);
    }
  }

  async setSelectedToursVideo(event: File): Promise<any> {
    this.selectedToursVideo = event;
    this.toursVideoUrl = this.sanitizer.bypassSecurityTrustUrl(
      URL.createObjectURL(event)
    );
    const fileUrl = URL.createObjectURL(event);
    const thumbUrl = await this.getThumbnailForVideo(fileUrl);
    this.floorPlanForm.get('fp_tour_video')?.setValue(event.name);
  }

  closeToursVideo() {
    if (this.selectedToursVideo) {
      this.toursVideoUrl = null;
      this.floorPlanForm.get('fp_tour_video')?.setValue('');
    } else {
      this.propertyService
        .deleteMedia('fp_tour_video', this.property_id)
        .subscribe({
          next: (res: any) => {
            if (res.status == 200) {
              this.toursVideoUrl = null;
              this.getPropertyDetails();
            }
          },
          error: (err: any) => {
            console.log(err);
          },
        });
    }
  }

  close3DToursVideo() {
    if (this.selected3DToursVideo) {
      this.threeDtoursVideoUrl = null;
      this.floorPlanForm.get('fp_3d_tour')?.setValue('');
    } else {
      this.propertyService
        .deleteMedia('fp_3d_tour', this.property_id)
        .subscribe({
          next: (res: any) => {
            if (res.status == 200) {
              this.threeDtoursVideoUrl = null;
              this.getPropertyDetails();
            }
          },
          error: (err: any) => {
            console.log(err);
          },
        });
    }
  }

  async setSelected3DToursVideo(event: File): Promise<any> {
    this.selected3DToursVideo = event;
    this.threeDtoursVideoUrl = this.sanitizer.bypassSecurityTrustUrl(
      URL.createObjectURL(event)
    );
    const fileUrl = URL.createObjectURL(event);
    const thumbUrl = await this.getThumbnailForVideo(fileUrl);
    this.floorPlanForm.get('fp_3d_tour')?.setValue(event.name);
  }

  async getThumbnailForVideo(videoUrl: any) {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    video.style.display = 'none';
    canvas.style.display = 'none';

    // Trigger video load
    await new Promise<void>((resolve, reject) => {
      video.addEventListener('loadedmetadata', () => {
        video.width = video.videoWidth;
        video.height = video.videoHeight;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        // Seek the video to 25%
        video.currentTime = video.duration * 0.25;
      });
      video.addEventListener('seeked', () => resolve());
      video.src = videoUrl;
    });

    // Draw the thumbnailz //
    canvas
      .getContext('2d')!
      .drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    const imageUrl = canvas.toDataURL('image/png');
    return imageUrl;
  }

  setSelectedFloorPlan(event: File): void {
    this.selectedFloorPlanSrc = URL.createObjectURL(event);
    this.selectedFloorPlanImage = event;
    this.floorPlanForm.get('fp_floor_plan')?.setValue(event.name);
  }

  closeFloorPlan() {
    if (this.selectedFloorPlanImage) {
      this.selectedFloorPlanSrc = undefined;
      this.floorPlanForm.get('fp_floor_plan')?.setValue('');
    } else {
      this.propertyService
        .deleteMedia('fp_floor_plan', this.property_id)
        .subscribe({
          next: (res: any) => {
            if (res.status == 200) {
              this.selectedFloorPlanSrc = undefined;
              this.getPropertyDetails();
            }
          },
          error: (err: any) => {
            console.log(err);
          },
        });
    }
  }

  setSelectedPropertyPhoto(event: File): void {
    this.selectedNewPropertyPhotosSrc.push(URL.createObjectURL(event));
    this.selectedPropertyImages.push(event);
    this.media.push(
      this.fb.group({
        id: [0],
        type: [1],
        filename: [event.name],
      })
    );
  }

  setSelectedPropertyDoc(event: File): void {
    this.selectedDocValue = event.name;
    this.docEvent = event;
  }

  addDoc() {
    this.docsubmitted = true;
    if (this.docId != '') {
      if (this.docEvent) {
        this.docsubmitted = false;
        this.selectedPropertyDocs.push(this.docEvent);
        let doc = this.fb.group({
          id: [0],
          document_type_id: [this.docId],
          document_type_name: [
            this.propertyMasterData.propertyDocumentMaster.find(
              (x: any) => x.id == this.docId
            ).name,
          ],
          name: [this.docEvent.name],
        });
        this.document.push(doc);
        this.selectedNewPropertyDocsSrc.push(this.docEvent);
        this.selectedNewPropertyDocsSrc[
          this.selectedNewPropertyDocsSrc.length - 1
        ].document_type_name =
          this.propertyMasterData.propertyDocumentMaster.find(
            (x: any) => x.id == this.docId
          ).name;
        this.docEvent = undefined;
        this.selectedDocValue = undefined;
        this.docId = '';
      }
    }
  }

  closeSelectedOldDoc(index: number) {
    let id = this.propertyDetails.property_document[index].id;
    if (id) {
      this.propertyService.deleteMedia('document', id).subscribe({
        next: (res: any) => {
          if (res.status == 200) {
            this.selectedPropertyDocsSrc.splice(index, 1);
            this.getPropertyDetails();
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
    }
  }

  closeSelectedNewDoc(index: number) {
    this.selectedNewPropertyDocsSrc.splice(index, 1);
    this.selectedPropertyDocs.splice(index, 1);
    this.document.removeAt(index);
  }

  closeSelectedOldImage(index: number) {
    let id = this.propertyDetails.property_media[index].id;
    if (id) {
      this.propertyService.deleteMedia('photo', id).subscribe({
        next: (res: any) => {
          if (res.status == 200) {
            this.selectedPropertyPhotosSrc.splice(index, 1);
            this.getPropertyDetails();
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
    }
  }

  closeSelectedNewImage(index: number) {
    this.selectedNewPropertyPhotosSrc.splice(index, 1);
    this.selectedPropertyImages.splice(index, 1);
    this.media.removeAt(index);
  }

  navChange(event: any) {
    this.docsubmitted = false;
    this.clearForm();
    this.active = event.nextId;
    if (this.property_id > 0) {
      this.getPropertyDetails();
    }
  }

  getPropertyDetails() {
    this.util.showSpinner();
    this.propertyService
      .getPropertyDetails(
        this.property_id,
        this.project_id,
        this.propertyForm.controls['property_category'].value,
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type
      )
      .subscribe({
        next: (res: any) => {
          this.lat = parseFloat(res.data.lat);
          this.lng = parseFloat(res.data.long);
          this.searchedAddress = res.data.address;
          this.propertyDetails = res.data;
          this.project_name = res.data.project.name;
          if (
            res &&
            res.data &&
            res.data.climate_control_features &&
            res.data.climate_control_features.feature_attr &&
            res.data.climate_control_features.feature_attr.length > 0
          ) {
            this.climateControlFeaturesForm.clear();
            for (
              let i = 0;
              i < res.data.climate_control_features.feature_attr.length;
              i++
            ) {
              let climate = this.fb.group({
                id: [],
              });
              this.climateControlFeaturesForm.push(climate);
            }
          }
          if (
            res &&
            res.data &&
            res.data.property_features_other &&
            res.data.property_features_other.feature_attr &&
            res.data.property_features_other.feature_attr.length > 0
          ) {
            this.propertyFeatureOthersForm.clear();
            for (
              let i = 0;
              i < res.data.property_features_other.feature_attr.length;
              i++
            ) {
              let feature = this.fb.group({
                id: [],
              });
              this.propertyFeatureOthersForm.push(feature);
            }
          }
          if (
            res &&
            res.data &&
            res.data.outdoor_features &&
            res.data.outdoor_features.feature_attr &&
            res.data.outdoor_features.feature_attr.length > 0
          ) {
            this.outdoorFeaturesForm.clear();
            for (
              let i = 0;
              i < res.data.outdoor_features.feature_attr.length;
              i++
            ) {
              let outdoor = this.fb.group({
                id: [],
              });
              this.outdoorFeaturesForm.push(outdoor);
            }
          }
          if (
            res &&
            res.data &&
            res.data.indoor_features &&
            res.data.indoor_features.feature_attr &&
            res.data.indoor_features.feature_attr.length > 0
          ) {
            this.indoorFeaturesForm.clear();
            for (
              let i = 0;
              i < res.data.indoor_features.feature_attr.length;
              i++
            ) {
              let indoor = this.fb.group({
                id: [],
              });
              this.indoorFeaturesForm.push(indoor);
            }
          }
          if (res.data.property_category == 2) {
            res.data.tenure_type = !res.data.tenure_id
              ? '0'
              : res.data.tenure_id;
            res.data.nabers_energy_rating = !res.data.nabers_energy_rating_id
              ? '0'
              : res.data.nabers_energy_rating_id;
          }
          this.propertyForm.patchValue(res.data);
          this.util.hideSpinner();
          if (this.indoorFeaturesForm.value[0].id > 0) {
            this.selectedIndoorFeatures = [];
            this.indoorFeaturesForm.value.forEach((element: any) => {
              this.propertyMasterData.indoor_feature.featureAttr.forEach(
                (feature: any) => {
                  if (element.id == feature.id) {
                    this.selectedIndoorFeatures.push(feature);
                  }
                }
              );
            });
          }
          if (this.outdoorFeaturesForm.value[0].id > 0) {
            this.selectedOutdoorFeatures = [];
            this.outdoorFeaturesForm.value.forEach((element: any) => {
              this.propertyMasterData.outdoor_feature.featureAttr.forEach(
                (feature: any) => {
                  if (element.id == feature.id) {
                    this.selectedOutdoorFeatures.push(feature);
                  }
                }
              );
            });
          }
          if (this.climateControlFeaturesForm.value[0].id > 0) {
            this.selectedClimateControls = [];
            this.climateControlFeaturesForm.value.forEach((element: any) => {
              this.propertyMasterData.climate_control_energy.featureAttr.forEach(
                (feature: any) => {
                  if (element.id == feature.id) {
                    this.selectedClimateControls.push(feature);
                  }
                }
              );
            });
          }
          if (this.propertyFeatureOthersForm.value[0].id > 0) {
            this.propertyMasterData.property_feature_other.featureAttr.forEach(
              (element: any) => {
                this.propertyFeatureOthersForm.value.forEach((feature: any) => {
                  if (element.id == feature.id) {
                    element.checked = true;
                  }
                });
              }
            );
          }
          this.ref.detectChanges();
          if (res.data.property_media && res.data.property_media.length > 0) {
            this.media.clear();
            this.selectedPropertyPhotosSrc = [];
            this.selectedNewPropertyPhotosSrc = [];
            res.data.property_media.forEach((element: any) => {
              this.selectedPropertyPhotosSrc.push(
                this.MEDIA_URL + this.PROPERTY_GALLERY_PATH + element.filename
              );
              this.media.push(
                this.fb.group({
                  id: [element.id],
                  type: [],
                  filename: [],
                })
              );
            });
            this.ref.detectChanges();
          }
          // this.mediaForm.patchValue(res.data);
          // this.floorPlanForm.patchValue(res.data);
          if (res.data.fp_tour_video) {
            // this.floorPlan['fp_tour_video'].setValue(res.data.fp_tour_video);
            this.toursVideoUrl =
              this.MEDIA_URL_DOCUMENT +
              this.PROPERTY_DOCUMENT_PATH +
              res.data.fp_tour_video;
          }
          if (res.data.fp_floor_plan) {
            // this.floorPlan['fp_floor_plan'].setValue(res.data.fp_floor_plan);
            this.selectedFloorPlanSrc =
              this.MEDIA_URL_DOCUMENT +
              this.PROPERTY_DOCUMENT_PATH +
              res.data.fp_floor_plan;
          }
          if (res.data.fp_3d_tour) {
            // this.floorPlan['fp_3d_tour'].setValue(res.data.fp_3d_tour);
            this.threeDtoursVideoUrl =
              this.MEDIA_URL_DOCUMENT +
              this.PROPERTY_DOCUMENT_PATH +
              res.data.fp_3d_tour;
          }
          this.ref.detectChanges();
          if (
            res.data.property_document &&
            res.data.property_document.length > 0
          ) {
            this.document.clear();
            this.selectedPropertyDocsSrc = [];
            this.selectedNewPropertyDocsSrc = [];
            res.data.property_document.forEach((element: any) => {
              this.selectedPropertyDocsSrc.push(element);
              this.document.push(
                this.fb.group({
                  id: [element.id],
                  document_type_id: [],
                  document_type_name: [],
                  name: [],
                })
              );
            });
            this.ref.detectChanges();
          }
          // this.documentForm.patchValue(res.data);
          this.mediaForm.get('property_id')?.setValue(this.property_id);
          this.floorPlanForm.get('property_id')?.setValue(this.property_id);
          this.floorPlanForm
            .get('fp_external_link')
            ?.setValue(res.data.fp_external_link);
          this.documentForm.get('property_id')?.setValue(this.property_id);
        },
        error: (err) => {
          console.log(err);
          this.util.hideSpinner();
        },
      });
  }

  valueChanges() {
    this.propertyForm.controls['min_price'].valueChanges.subscribe(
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
              this.propertyForm.controls['min_price'].setValidators([
                Validators.pattern(this.PRICE_PATTERN),
              ]);
            } else {
              this.propertyForm.controls['min_price'].setErrors({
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
              this.propertyForm.controls['min_price'].setValidators([
                Validators.pattern(this.PRICE_PATTERN),
              ]);
            } else {
              this.propertyForm.controls['min_price'].setErrors(null);
            }
          }
        }
        this.propertyForm.updateValueAndValidity();
      }
    );
    this.propertyForm.controls['max_price'].valueChanges.subscribe(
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
              this.propertyForm.controls['max_price'].setValidators([
                Validators.pattern(this.PRICE_PATTERN),
              ]);
            } else {
              this.propertyForm.controls['max_price'].setErrors({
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
              this.propertyForm.controls['max_price'].setValidators([
                Validators.pattern(this.PRICE_PATTERN),
              ]);
            } else {
              this.propertyForm.controls['max_price'].setErrors(null);
            }
          }
        }
        this.propertyForm.updateValueAndValidity();
      }
    );
    this.propertyForm.controls['internal_size_unit'].valueChanges.subscribe(
      (selected_size_unit: number) => {
        this.propertyForm
          .get('external_size_unit')
          ?.setValue(selected_size_unit);
        this.propertyForm.updateValueAndValidity();
      }
    );
  }

  decrease(type: string) {
    if (type == 'bedroom' && this.featureForm['bedroom'].value > 0) {
      this.featureForm['bedroom'].setValue(
        parseInt(this.featureForm['bedroom'].value) - 1
      );
    } else if (type == 'bathroom' && this.featureForm['bathroom'].value > 0) {
      this.featureForm['bathroom'].setValue(
        parseInt(this.featureForm['bathroom'].value) - 1
      );
    } else if (type == 'car_space' && this.featureForm['car_space'].value > 0) {
      this.featureForm['car_space'].setValue(
        parseInt(this.featureForm['car_space'].value) - 1
      );
    } else if (type == 'toilet' && this.featureForm['toilet'].value > 0) {
      this.featureForm['toilet'].setValue(
        parseInt(this.featureForm['toilet'].value) - 1
      );
    } else if (
      type == 'living_area' &&
      this.featureForm['living_area'].value > 0
    ) {
      this.featureForm['living_area'].setValue(
        parseInt(this.featureForm['living_area'].value) - 1
      );
    } else if (
      type == 'rooms_cabin' &&
      this.featureForm['rooms_cabin'].value > 0
    ) {
      this.featureForm['rooms_cabin'].setValue(
        parseInt(this.featureForm['rooms_cabin'].value) - 1
      );
    }
  }

  increase(type: string) {
    if (type == 'bedroom' && this.featureForm['bedroom'].value < 99) {
      this.featureForm['bedroom'].setValue(
        parseInt(this.featureForm['bedroom'].value) + 1
      );
    } else if (type == 'bathroom' && this.featureForm['bathroom'].value < 99) {
      this.featureForm['bathroom'].setValue(
        parseInt(this.featureForm['bathroom'].value) + 1
      );
    } else if (
      type == 'car_space' &&
      this.featureForm['car_space'].value < 99
    ) {
      this.featureForm['car_space'].setValue(
        parseInt(this.featureForm['car_space'].value) + 1
      );
    } else if (type == 'toilet' && this.featureForm['toilet'].value < 99) {
      this.featureForm['toilet'].setValue(this.featureForm['toilet'].value + 1);
    } else if (
      type == 'living_area' &&
      this.featureForm['living_area'].value < 99
    ) {
      this.featureForm['living_area'].setValue(
        parseInt(this.featureForm['living_area'].value) + 1
      );
    } else if (
      type == 'rooms_cabin' &&
      this.featureForm['rooms_cabin'].value < 99
    ) {
      this.featureForm['rooms_cabin'].setValue(
        parseInt(this.featureForm['rooms_cabin'].value) + 1
      );
    }
  }

  handleAddressChange(address: any) {
    this.lat = address.geometry.location.lat();
    this.lng = address.geometry.location.lng();
    this.f['lat'].setValue(address.geometry.location.lat());
    this.f['long'].setValue(address.geometry.location.lng());
    this.f['address'].setValue(address.formatted_address);
    this.searchedAddress = address.formatted_address;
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
    this.zoom = 13;
  }

  markerDragEnd($event: MouseEvent) {
    this.lat = $event.coords.lat;
    this.lng = $event.coords.lng;
    this.getAddress(this.lat, this.lng);
  }

  getAddress(latitude: any, longitude: any) {
    this.geocoder.geocode(
      { location: { lat: latitude, lng: longitude } },
      (results: any, status: any) => {
        if (status === 'OK') {
          if (results[0]) {
            this.searchedAddress = results[0].formatted_address;
            this.f['lat'].setValue(latitude);
            this.f['long'].setValue(longitude);
            this.f['address'].setValue(results[0].formatted_address);
            this.searchedAddress = results[0].formatted_address;
            for (let i = 1; i < results[0].address_components.length; i++) {
              let mapAddress = results[0].address_components[i];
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
                  this.f['post_code'].setValue(
                    mapPaostalCode.replace(/,/g, '')
                  );
                } else {
                  mapPaostalCode = '';
                }
                let streets =
                  street && houseNumber ? houseNumber + ', ' + street : '';
                mapAddress = streets ? streets : street;
              }
            }
            this.zoom = 13;
          } else {
            this.util.showError('No results found');
          }
        } else {
          this.util.showError('Geocoder failed due to: ' + status);
        }
      }
    );
  }

  getPropertyMasterData() {
    this.propertyService
      .getPropertyMasters(this.f['property_category'].value)
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.propertyMasterData = res.data;
            this.propertyMasterData.property_feature_other.featureAttr =
              this.propertyMasterData.property_feature_other.featureAttr.map(
                (item: any) => {
                  return {
                    id: item.id,
                    name: item.name,
                    checked: false,
                  };
                }
              );
            this.f['property_features_other']
              .get('featureId')
              ?.setValue(res.data.property_feature_other.featureId);
            this.f['climate_control_features']
              .get('featureId')
              ?.setValue(res.data.climate_control_energy.featureId);
            this.f['outdoor_features']
              .get('featureId')
              ?.setValue(res.data.outdoor_feature.featureId);
            this.f['indoor_features']
              .get('featureId')
              ?.setValue(res.data.indoor_feature.featureId);
            this.propertyMasterData.propertyDocumentMaster.unshift({
              id: '',
              name: 'Select document',
            });
            this.propertyMasterData.propertyTypeMaster.unshift({
              id: '',
              name: 'Select type',
            });
            this.propertyMasterData.propertySizeUnitMaster.unshift({
              id: '',
              name: 'Select size',
            });
            if (this.f['property_category'].value == 2) {
              this.propertyMasterData.propertyNabersRatingMaster.unshift({
                id: '0',
                ratings: 'Any',
              });
              this.propertyMasterData.propertyTenureMaster.unshift({
                id: '0',
                name: 'Any',
              });
            }

            this.ref.detectChanges();
            this.isPropertyMasterDataLoaded = true;
            if (this.property_id > 0) {
              this.getPropertyDetails();
            }
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  saveProperty() {
    console.log(this.propertyForm.value);
    this.submitted = true;
    if (this.active == 1 && this.propertyForm.valid) {
      if (this.property_id == 0) {
        this.propertyFeatureOthersForm.removeAt(0);
        this.climateControlFeaturesForm.removeAt(0);
        this.outdoorFeaturesForm.removeAt(0);
        this.indoorFeaturesForm.removeAt(0);
      } else {
        this.propertyFeatureOthersForm.clear();
        this.climateControlFeaturesForm.clear();
        this.outdoorFeaturesForm.clear();
        this.indoorFeaturesForm.clear();
      }
      this.propertyMasterData.property_feature_other.featureAttr.map(
        (item: any) => {
          if (item.checked) {
            let attr = this.fb.group({
              id: [item.id],
            });
            this.propertyFeatureOthersForm.push(attr);
          }
        }
      );
      this.selectedClimateControls.map((item: any) => {
        let attr = this.fb.group({
          id: [item.id],
        });
        this.climateControlFeaturesForm.push(attr);
      });
      this.selectedOutdoorFeatures.map((item: any) => {
        let attr = this.fb.group({
          id: [item.id],
        });
        this.outdoorFeaturesForm.push(attr);
      });
      this.selectedIndoorFeatures.map((item: any) => {
        let attr = this.fb.group({
          id: [item.id],
        });
        this.indoorFeaturesForm.push(attr);
      });
      this.propertyService
        .savePropertyBasicInfo(this.propertyForm.getRawValue())
        .subscribe({
          next: (res) => {
            if (res.status == 200) {
              this.util.showSuccess(res.message);
              if (this.property_id == 0) {
                this.router.navigate(
                  [
                    '/builder/add-property/',
                    this.project_id,
                    res.data.property_id,
                  ],
                  { replaceUrl: true }
                );
              }
              this.project_name = res.data.project_name;
              this.nav.select(2);
            }
          },
          error: (err) => {
            console.log(err);
          },
        });
    }
    if (this.active == 2 && this.mediaForm.valid) {
      if (this.media.length <= 20) {
        if (this.selectedPropertyImages.length) {
          this.mediaForm.controls['property_id'].setValue(this.property_id);
          this.propertyService
            .addPropertyMedia(this.mediaForm.value)
            .subscribe({
              next: (res) => {
                if (res.status == 200) {
                  this.util.showSuccess(res.message);
                  if (res && res.data && res.data.length) {
                    for (let i = 0; i < res.data.length; i++) {
                      this.uploadPropertyImages(
                        res.data[i].signedRequest,
                        res.data[i].url,
                        this.selectedPropertyImages[i]
                      );
                    }
                  }
                  this.clearForm();
                  this.nav.select(3);
                  return;
                }
              },
              error: (err) => {
                console.log(err);
              },
            });
        } else {
          this.nav.select(3);
          return;
        }
      } else {
        this.util.showWarning('You can upload only 20 images');
      }
    }
    if (this.active == 3 && this.floorPlanForm.valid) {
      this.floorPlanForm.controls['property_id'].setValue(this.property_id);
      this.propertyService.addFloorPlan(this.floorPlanForm.value).subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.util.showSuccess(res.message);
            if (res.data.tour_video && res.data.tour_video.signedRequest) {
              if (this.selectedToursVideo && this.selectedToursVideo.name) {
                this.uploadPropertyImages(
                  res.data.tour_video.signedRequest,
                  res.data.tour_video.url,
                  this.selectedToursVideo!
                );
              }
            }
            if (res.data.floor_plan && res.data.floor_plan.signedRequest) {
              if (
                this.selectedFloorPlanImage &&
                this.selectedFloorPlanImage.name
              ) {
                this.uploadPropertyImages(
                  res.data.floor_plan.signedRequest,
                  res.data.floor_plan.url,
                  this.selectedFloorPlanImage!
                );
              }
            }
            if (res.data.tour_3d && res.data.tour_3d.signedRequest) {
              if (this.selected3DToursVideo && this.selected3DToursVideo.name) {
                this.uploadPropertyImages(
                  res.data.tour_3d.signedRequest,
                  res.data.tour_3d.url,
                  this.selected3DToursVideo!
                );
              }
            }
            this.clearForm();
            this.nav.select(4);
            return;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
    }
    if (this.active == 4 && this.documentForm.valid) {
      this.docsubmitted = false;
      if (this.document.length <= 10) {
        this.documentForm.controls['property_id'].setValue(this.property_id);
        this.propertyService
          .addPropertyDocs(this.documentForm.value)
          .subscribe({
            next: (res) => {
              if (res.status == 200) {
                this.util.showSuccess(res.message);
                if (res && res.data && res.data.length) {
                  if (this.selectedPropertyDocs.length) {
                    for (let i = 0; i < res.data.length; i++) {
                      this.uploadPropertyImages(
                        res.data[i].signedRequest,
                        res.data[i].url,
                        this.selectedPropertyDocs[i]
                      );
                    }
                  }
                }
                // this.clearForm();
                this.router.navigate(
                  ['builder/view-project/', this.project_id],
                  { replaceUrl: true }
                );
              }
            },
            error: (err) => {
              console.log(err);
            },
          });
      } else {
        this.util.showWarning('You can upload only 10 documents');
      }
    }
  }

  uploadPropertyImages(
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

  backToPrevNav() {
    if (this.active == 4) {
      this.clearForm();
      this.floorPlanForm.reset();
      this.selectedFloorPlanImage = undefined;
      this.selected3DToursVideo = undefined;
      this.selectedToursVideo = undefined;
      this.ref.detectChanges();
      this.nav.select(3);
    } else if (this.active == 3) {
      this.clearForm();
      this.nav.select(2);
    } else if (this.active == 2) {
      this.clearForm();
      this.nav.select(1);
    }
    this.getPropertyDetails();
  }

  changePropertyFeature(event: any, index: number) {
    this.propertyMasterData.property_feature_other.featureAttr[index].checked =
      event.target.checked;
  }

  clearForm() {
    if (this.active == 1) {
      this.propertyForm.reset();
      this.propertyMasterData.property_feature_other.featureAttr =
        this.propertyMasterData.property_feature_other.featureAttr.map(
          (item: any) => {
            return {
              id: item.id,
              name: item.name,
              checked: false,
            };
          }
        );
      this.selectedClimateControls = [];
      this.selectedIndoorFeatures = [];
      this.selectedOutdoorFeatures = [];
      this.ref.detectChanges();
      this.ref.detectChanges();
    } else if (this.active == 2) {
      this.mediaForm.reset();
      this.selectedNewPropertyPhotosSrc = [];
      this.selectedPropertyImages = [];
      this.ref.detectChanges();
    } else if (this.active == 3) {
      this.floorPlanForm.reset();
      this.selectedFloorPlanSrc = undefined;
      this.selectedFloorPlanImage = undefined;
      this.selected3DToursVideo = undefined;
      this.selectedToursVideo = undefined;
      this.toursVideoUrl = null;
      this.threeDtoursVideoUrl = null;
      this.ref.detectChanges();
    } else if (this.active == 4) {
      this.documentForm.reset();
      this.selectedNewPropertyDocsSrc = [];
      this.selectedPropertyDocs = [];
      this.docId = '';
      this.docEvent = undefined;
      this.selectedDocValue = undefined;
      this.ref.detectChanges();
    }
  }
}
