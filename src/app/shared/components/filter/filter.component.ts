import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { PropertyService } from 'src/app/builder/services/property.service';

@Component({
  selector: 'app-filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
})
export class FilterComponent implements OnInit {
  @Input() property_category: any = '1';
  selected_min_price: any = '';
  selected_max_price: any = '';
  propertyMasterData: any;
  min_price: any = [
    { id: '', name: 'Any' },
    { id: '50000', name: 50000 },
    { id: '75000', name: 75000 },
    { id: 100000, name: 100000 },
  ];
  max_price: any = [
    { id: '', name: 'Any' },
    { id: '50000', name: 50000 },
    { id: '75000', name: 75000 },
    { id: '100000', name: 100000 },
  ];
  min_bedroom: any = [
    { id: '', name: 'Any' },
    { id: '1', name: 1 },
    { id: '2', name: 2 },
    { id: '3', name: 3 },
    { id: '4', name: 4 },
    { id: '5', name: 5 },
  ];
  max_bedroom: any = [
    { id: '', name: 'Any' },
    { id: '1', name: 1 },
    { id: '2', name: 2 },
    { id: '3', name: 3 },
    { id: '4', name: 4 },
    { id: '5', name: 5 },
  ];
  selected_min_bedroom: any = '';
  selected_max_bedroom: any = '';
  selected_bathroom: any = '';
  selected_car_space: any = '';
  selected_new_or_established: any = '';
  selected_property_type: any = [];
  selected_outdoor_features: any = [];
  selected_indoor_features: any = [];
  selected_climate_control_features: any = [];
  selected_tenure: any = '0';
  selected_nabers: any = '0';
  constructor(
    private activeModal: NgbActiveModal,
    private propertyService: PropertyService
  ) {}

  reset() {
    this.getPropertyMasterData();
    this.selected_min_price = '';
    this.selected_max_price = '';
    this.min_price = [
      { id: '', name: 'Any' },
      { id: '50000', name: 50000 },
      { id: '75000', name: 75000 },
      { id: 100000, name: 100000 },
    ];
    this.max_price = [
      { id: '', name: 'Any' },
      { id: '50000', name: 50000 },
      { id: '75000', name: 75000 },
      { id: '100000', name: 100000 },
    ];
    this.min_bedroom = [
      { id: '', name: 'Any' },
      { id: '1', name: 1 },
      { id: '2', name: 2 },
      { id: '3', name: 3 },
      { id: '4', name: 4 },
      { id: '5', name: 5 },
    ];
    this.max_bedroom = [
      { id: '', name: 'Any' },
      { id: '1', name: 1 },
      { id: '2', name: 2 },
      { id: '3', name: 3 },
      { id: '4', name: 4 },
      { id: '5', name: 5 },
    ];
    this.selected_min_bedroom = '';
    this.selected_max_bedroom = '';
    this.selected_bathroom = '';
    this.selected_car_space = '';
    this.selected_new_or_established = '';
    this.selected_property_type = [];
    this.selected_outdoor_features = [];
    this.selected_indoor_features = [];
    this.selected_climate_control_features = [];
    this.selected_tenure = '0';
    this.selected_nabers = '0';
  }

  public dismiss() {
    this.activeModal.dismiss();
  }

  ngOnInit(): void {
    this.getPropertyMasterData();
  }

  onMinPriceChange(ev: any) {
    const selectedMinPrice =
      ev.target.value == '' ? 50000 : parseInt(ev.target.value); // Remove commas and parse to integer
    const step = 25000; // Define the step value
    const maxPriceArray = [{ id: '', name: 'Any' }]; // Initialize the max_price array
    // Generate values for max_price array starting from selectedMinPrice up to 1,500,000
    for (let price = selectedMinPrice; price <= 15000000; price += step) {
      maxPriceArray.push({ id: price.toString(), name: price.toString() });
    }

    // Update max_price array
    this.max_price = maxPriceArray;
  }

  onMinBedroomChange(ev: any) {
    const selectedMinBedroom = parseInt(ev.target.value);
    const maxBedroomArray = [{ id: '', name: 'Any' }];
    for (let bedroom = selectedMinBedroom; bedroom <= 5; bedroom++) {
      maxBedroomArray.push({
        id: bedroom.toString(),
        name: bedroom.toString(),
      });
    }

    // Update max_price array
    this.max_bedroom = maxBedroomArray;
  }

  onPropertyCategoryChange(ev: any) {
    this.reset();
    this.getPropertyMasterData();
  }

  changeType(ev: any, value: any) {
    if (ev.target.checked) {
      this.selected_property_type.push(value);
    } else {
      const index = this.selected_property_type.indexOf(value);
      if (index !== -1) {
        this.selected_property_type.splice(index, 1);
      }
    }
  }

  changeOutdoor(ev: any, value: any) {
    if (ev.target.checked) {
      this.selected_outdoor_features.push(value);
    } else {
      const index = this.selected_outdoor_features.indexOf(value);
      if (index !== -1) {
        this.selected_outdoor_features.splice(index, 1);
      }
    }
  }

  changeIndoor(ev: any, value: any) {
    if (ev.target.checked) {
      this.selected_indoor_features.push(value);
    } else {
      const index = this.selected_indoor_features.indexOf(value);
      if (index !== -1) {
        this.selected_indoor_features.splice(index, 1);
      }
    }
  }

  changeClimate(ev: any, value: any) {
    if (ev.target.checked) {
      this.selected_climate_control_features.push(value);
    } else {
      const index = this.selected_climate_control_features.indexOf(value);
      if (index !== -1) {
        this.selected_climate_control_features.splice(index, 1);
      }
    }
  }

  getPropertyMasterData() {
    this.propertyService.getPropertyMasters(this.property_category).subscribe({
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
          this.propertyMasterData.propertyTypeMaster.unshift({
            id: '',
            name: 'All types',
          });
          if (this.property_category == 2) {
            this.propertyMasterData.propertyNabersRatingMaster.unshift({
              id: '0',
              ratings: 'Any',
            });
            this.propertyMasterData.propertyTenureMaster.unshift({
              id: '0',
              name: 'Any',
            });
          }
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  convertToNumber(price: any) {
    return parseInt(price);
  }

  search() {
    const otherFeaturesString = [
      this.selected_outdoor_features.join(','),
      this.selected_indoor_features.join(','),
      this.selected_climate_control_features.join(','),
    ]
      .filter(Boolean)
      .join(',');
    let data: any;
    data = {
      property_category: this.property_category,
      property_type_name: this.selected_property_type.join(','),
      min_price: this.selected_min_price,
      max_price: this.selected_max_price,
      min_bedrooms: this.selected_min_bedroom,
      max_bedrooms: this.selected_max_bedroom,
      bathroom: this.selected_bathroom,
      car_space: this.selected_car_space,
      other_features: otherFeaturesString || '',
      new_or_established: this.selected_new_or_established,
      tenure_type: this.selected_tenure,
      nabers_energy_rating: this.selected_nabers,
    };
    this.activeModal.close(data);
  }
}
