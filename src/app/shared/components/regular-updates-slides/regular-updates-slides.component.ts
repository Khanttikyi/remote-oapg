import { Component, Input, OnInit } from '@angular/core';
import {
  NgxGalleryAnimation,
  NgxGalleryImage,
  NgxGalleryOptions,
} from '@kolkov/ngx-gallery';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-regular-updates-slides',
  templateUrl: './regular-updates-slides.component.html',
  styleUrls: ['./regular-updates-slides.component.scss'],
})
export class RegularUpdatesSlidesComponent implements OnInit {
  image: any;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public PROPERTY_REGULAR_UPDATE_PATH = environment.PROPERTY_REGULAR_UPDATE_PATH;

  constructor(private activeModal: NgbActiveModal) {}

  ngOnInit(): void {
  }

  close() {
    this.activeModal.dismiss();
  }
}
