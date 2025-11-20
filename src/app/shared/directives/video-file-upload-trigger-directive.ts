import {AfterViewInit, Component, ComponentRef, Directive, ElementRef, Input, OnInit} from '@angular/core';
import { VideoFileUploadComponent } from '../components/video-file-upload/video-file-upload.component';
import {devLogger} from '../utils';

@Directive({
  selector: '[appVideoFileUploadTrigger]'
})
export class VideoFileUploadTriggerDirective implements OnInit, AfterViewInit {

  @Input() fileUploadComponentRef!: VideoFileUploadComponent;
  private el: HTMLElement;

  constructor(ref: ElementRef) {
    this.el = ref.nativeElement;
  }

  ngOnInit(): void {
    this.el.addEventListener('click', e => {
      devLogger('log', {fileComREf: this.fileUploadComponentRef});
      this.fileUploadComponentRef?.inputElement?.nativeElement.click();
    });
    // throw new Error('Method not implemented.');
  }

  ngAfterViewInit(): void {
  }
}
