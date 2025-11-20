import { Component, ElementRef, Input, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { devLogger } from "../../utils";
import { ToastrService } from "ngx-toastr";
import { VideoFileUploadConfigInterface } from '../../models/interfaces/video-file-upload-config.interface';

@Component({
  selector: 'app-video-file-upload',
  templateUrl: './video-file-upload.component.html',
  styleUrls: ['./video-file-upload.component.css']
})
export class VideoFileUploadComponent implements OnInit {
  @Input() config: VideoFileUploadConfigInterface | undefined;
  @Input() showValidFileTypeList = true;
  @ViewChild('videoFileInputForm') inputForm: ElementRef<HTMLFormElement> | undefined;
  @ViewChild('videoFileUploadInputElement') inputElement: ElementRef<HTMLElement> | undefined;
  @Output() fileChange = new EventEmitter<File>();
  constructor(private toaster: ToastrService) { }

  ngOnInit(): void {
  }

  onVideoFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      const file: File = target.files[0];
      if (this.satisfiesConfig(file)) {
        this.fileChange.emit(target.files[0]);
        this.inputForm?.nativeElement.reset();
      } else {
        const allowedFileTypesString = this.config?.fileTypes.map(type => {
          const index = type.indexOf('/');
          return type.slice(index + 1);
        }).join(', ');

        if (this.showValidFileTypeList) {
          this.toaster.error(`Only files in
        ${allowedFileTypesString} format(s) are valid`
            , 'Invalid file type');
        } else {
          this.toaster.error(`Selected file type is not allowed`
            , 'Invalid file type');
        }

        this.inputForm?.nativeElement.reset();
      }

    }
  }

  satisfiesConfig(file: File): boolean {
    if (this.config && file) {
      return this.config?.fileTypes.includes(file.type);
    } else {
      return false;
    }
  }

}
