import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { CommonService } from '../../services';

@Component({
  selector: 'app-properties-for-form6',
  templateUrl: './properties-for-form6.component.html',
  styleUrls: ['./properties-for-form6.component.scss'],
})
export class PropertiesForForm6Component implements OnInit {
  @Input() project_id: any;
  @Input() expired: boolean = false;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  properties: any = [];
  isMasterSel: any = [];
  checkedPropertyList: any = [];
  selectAll: boolean = false;
  constructor(
    private activeModal: NgbActiveModal,
    public commonSrvc: CommonService
  ) {}

  ngOnInit(): void {
    if (this.expired) {
      this.getUnsignedExpiredForm6Properties();
    } else {
      this.getUnsignedForm6Properties();
    }
  }

  getUnsignedForm6Properties() {
    this.commonSrvc.getUnsignedForm6Properties(this.project_id).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.properties = res.data;
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  getUnsignedExpiredForm6Properties() {
    this.commonSrvc
      .getUnsignedExpiredForm6Properties(this.project_id)
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.properties = res.data;
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  selectAllItems() {
    for (let item of this.properties) {
      item.checked = this.selectAll;
    }
  }

  checkIfAllSelected() {
    this.selectAll = this.properties.every((property: any) => property.checked);
  }

  close() {
    this.activeModal.dismiss();
  }

  done() {
    this.checkedPropertyList = this.properties.filter(
      (property: any) => property.checked
    );
    this.activeModal.close(this.checkedPropertyList);
  }
}
