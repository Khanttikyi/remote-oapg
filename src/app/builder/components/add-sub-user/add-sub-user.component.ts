import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';

@Component({
  selector: 'app-add-sub-user',
  templateUrl: './add-sub-user.component.html',
  styleUrls: ['./add-sub-user.component.scss']
})
export class AddSubUserComponent {
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  inviteSubUserForm: FormGroup;
  submitted:boolean = false;
  constructor(private activeModal: NgbActiveModal, private fb: FormBuilder) {
    this.inviteSubUserForm = this.fb.group({
      first_name: ['', [Validators.required, Validators.maxLength(20), noWhiteSpace]],
      last_name: ['', [Validators.required, Validators.maxLength(20), noWhiteSpace]],
      email: ['', [Validators.required, Validators.pattern(this.EMAIL_REGEX)]],
    });
  }

  get f(): { [key: string]: AbstractControl }{
    return this.inviteSubUserForm.controls;
  }

  public dismiss() {
    this.activeModal.dismiss();
  }

  inviteSubUser(){
    this.submitted = true;
    if(this.inviteSubUserForm.invalid){
      return;
    }
    this.activeModal.close(this.inviteSubUserForm.value);
  }
}
