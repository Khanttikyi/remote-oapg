import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';

@Component({
  selector: 'app-invite-agent',
  templateUrl: './invite-agent.component.html',
  styleUrls: ['./invite-agent.component.scss'],
})
export class InviteAgentComponent {
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  inviteAgentForm: FormGroup;
  submitted:boolean = false;
  constructor(private activeModal: NgbActiveModal, private fb: FormBuilder) {
    this.inviteAgentForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(20), noWhiteSpace]],
      email: ['', [Validators.required, Validators.pattern(this.EMAIL_REGEX)]],
      phone: [''],
    });
  }

  get f(): { [key: string]: AbstractControl }{
    return this.inviteAgentForm.controls;
  }

  public dismiss() {
    this.activeModal.dismiss();
  }

  inviteAgent(){
    this.submitted = true;
    if(this.inviteAgentForm.invalid){
      return;
    }
    this.activeModal.close(this.inviteAgentForm.value);
  }
}
