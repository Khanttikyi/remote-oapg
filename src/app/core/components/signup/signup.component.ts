import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { TermsOfServiceComponent } from 'src/app/shared/components/terms-of-service/terms-of-service.component';
import { UtilService } from 'src/app/shared/services';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss'],
})
export class SignupComponent implements AfterViewInit {
  @ViewChild('emailInput') emailInput!: ElementRef;
  terms_of_use:boolean = false;
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  signupForm: FormGroup = new FormGroup({
    email: new FormControl(''),
  });
  submitted: boolean = false;
  userType: any;
  deviceType: any='web';
  constructor(
    public fb: FormBuilder, 
    public authSrvc: AuthService,
    public router: Router,
    public route: ActivatedRoute,
    public util: UtilService,
    private modalService: NgbModal
    ) {
    this.signupForm = this.fb.group({
      email: ['', [Validators.required, Validators.pattern(this.EMAIL_REGEX)]],
    });

    this.userType = this.route.snapshot.paramMap.get('userType');
    this.route.queryParams.subscribe((params) => {
      if (params && params['deviceType']) {
        this.deviceType = params['deviceType'];
      }
    });
  }
  get f(): { [key: string]: AbstractControl } {
    return this.signupForm.controls;
  }

  ngAfterViewInit(): void {
    this.emailInput.nativeElement.focus();
  }

  signUp(){
    if (!this.terms_of_use) {
      this.util.showError('Please select terms of services.', '');
      return;
    }
    const userType = this.route.snapshot.paramMap.get('userType');
    this.submitted = true;
    if (this.signupForm.valid) {
      this.authSrvc.userSignUp(this.f['email'].value, userType).subscribe({
        next: (res: any) => {  
         if (res.status==200) {
          this.router.navigate(['../../check-email/', this.f['email'].value, this.deviceType],{relativeTo: this.route});
         }
        },
        error: (err: any) => {
        }
      })
    }
  }

  openTermsOfUse(){
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
      fullscreen: true
    };
    const modalRef = this.modalService.open(
      TermsOfServiceComponent,
      ngbModalOptions
    );
    
    modalRef.result
      .then((result: any) => {
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }

}
