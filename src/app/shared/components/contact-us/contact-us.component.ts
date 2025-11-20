import { Component } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { CommonService } from '../../services';

@Component({
  selector: 'app-contact-us',
  templateUrl: './contact-us.component.html',
  styleUrls: ['./contact-us.component.scss'],
})
export class ContactUsComponent {
  MOBILE_REGEX = new RegExp(
    /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im
  );
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  contact_us: FormGroup;
  user: any;
  submitted: boolean = false;
  constructor(public commonSrvc: CommonService, private fb: FormBuilder) {
    this.user = this.commonSrvc.getFromLocal('currentUser');

    this.contact_us = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(20), noWhiteSpace]],
      email: ['', [Validators.required, Validators.pattern(this.EMAIL_REGEX)]],
      phone: ['', [Validators.pattern(this.MOBILE_REGEX)]],
      related_to: ['', [Validators.required]],
      message: ['', [Validators.required, Validators.maxLength(500)]],
      user_id: [this.user ? this.user.id : null],
    });
  }
  get f(): { [key: string]: AbstractControl } {
    return this.contact_us.controls;
  }

  reset(){
    this.contact_us.reset();
  }

  submit(){
    this.submitted = true;
    if (this.contact_us.status == 'INVALID') {
      return;
    }
    this.commonSrvc.contact_us(this.contact_us.value).subscribe({
      next:(res)=>{
      if (res.status == 200) {
        this.submitted = false;
        this.reset();
        this.f['user_id'].setValue(this.user ? this.user.id : null);
        this.f['related_to'].setValue('');
      }
      },
      error:(err)=>{
        console.log(err);
      }
    })
  }

}
