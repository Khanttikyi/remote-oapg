import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { LawyerService as BuyerLawyerService } from 'src/app/buyer/services/lawyer.service';
import { LawyerService as BuilderLawyerService } from 'src/app/builder/services/lawyer.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { environment } from 'src/environments/environment';
import { CommonService, UtilService } from '../../services';

@Component({
  selector: 'app-invite-lawyer',
  templateUrl: './invite-lawyer.component.html',
  styleUrls: ['./invite-lawyer.component.scss'],
})
export class InviteLawyerComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  loginUserDetails: any = this.authSrvc.getFromLocal('currentUser');
  page: number = 1;
  record_per_page: number = 10;
  active: any = 1;
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  inviteLawyerForm: FormGroup;
  submitted: boolean = false;
  totalItems: number = 0;
  fromFilter: number = 0;
  search: string = '';
  lawyers: any = [];
  constructor(
    private activeModal: NgbActiveModal,
    private fb: FormBuilder,
    public commonSrvc: CommonService,
    private authSrvc: AuthService,
    private util: UtilService,
    private buyerLawyerService: BuyerLawyerService,
    private sellerLawyerService: BuilderLawyerService
  ) {
    this.inviteLawyerForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(20), noWhiteSpace]],
      email: ['', [Validators.required, Validators.pattern(this.EMAIL_REGEX)]],
      phone: [''],
    });
  }

  ngOnInit(): void {
    if (this.loginUserDetails.role_id == 1) {
      this.getSellerLawyers();
    }
    if (this.loginUserDetails.role_id == 3) {
      this.getBuyerLawyers();
    }
  }

  navChange(event: any) {
    this.active = event.nextId;
    if (this.active == 1) {
      this.search = '';
      this.lawyers = [];
      this.page = 1;
      this.totalItems = 0;
      this.fromFilter = 0;
      if (this.loginUserDetails.role_id == 1) {
        this.getSellerLawyers();
      }
      if (this.loginUserDetails.role_id == 3) {
        this.getBuyerLawyers();
      }
    }
  }

  get f(): { [key: string]: AbstractControl } {
    return this.inviteLawyerForm.controls;
  }

  public dismiss() {
    this.activeModal.dismiss();
  }

  inviteLawyer() {
    this.submitted = true;
    if (this.inviteLawyerForm.invalid) {
      return;
    }
    this.activeModal.close({
      form: this.inviteLawyerForm.value,
    });
  }

  getBuyerLawyers() {
    this.commonSrvc
      .getNewBuyerLawyers(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search)
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data.results.length > 0) {
            if (this.search == '') {
              this.lawyers = this.lawyers.concat(res.data.results);
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            } else {
              this.lawyers = res.data.results;
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            }
          }
          else if (res.status == 200 && res.data) {
            if (this.search == '') {
              this.lawyers = this.lawyers.concat(res.data.results);
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            }
            else{
              this.lawyers = res.data.results;
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            }
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  getSellerLawyers() {
    this.commonSrvc
      .getNewSellerLawyers(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search)
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data.results.length > 0) {
            if (this.search == '') {
              this.lawyers = this.lawyers.concat(res.data.results);
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            } else {
              this.lawyers = res.data.results;
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            }
          }
          else if (res.status == 200 && res.data) {
            if (this.search == '') {
              this.lawyers = this.lawyers.concat(res.data.results);
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            }
            else{
              this.lawyers = res.data.results;
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            }
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  searchByText() {
      this.page = 1;
    if (this.active == 1) {
      if (this.loginUserDetails.role_id == 1) {
        this.getSellerLawyers();
      }
      if (this.loginUserDetails.role_id == 3) {
        this.getBuyerLawyers();
      }
    }
  }

  onScroll() {
    this.page++;
    if (this.active == 1) {
      if (this.loginUserDetails.role_id == 1) {
        this.getSellerLawyers();
      }
      if (this.loginUserDetails.role_id == 3) {
        this.getBuyerLawyers();
      }
    }
  }

  sendRequestToLawyer(data: any, direct: boolean = false) {
    if (this.loginUserDetails.role_id == 1) {
      this.addSellerLawyer(data);
    }
    if (this.loginUserDetails.role_id == 3) {
      this.addBuyerLawyer(data);
    }
  }

  addBuyerLawyer(data: any) {
    this.buyerLawyerService
      .inviteLawyer(data.email, data.name, data.phone)
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.activeModal.close({
              addFromList: true,
            });
          } else if (res.status == 230) {
            this.util.showWarning(res.message);
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  addSellerLawyer(data: any) {
    this.sellerLawyerService
      .inviteLawyer(data.email, data.name, data.phone)
      .subscribe({
        next: (res) => {
          if (res.status == 200) {
            this.activeModal.close({
              addFromList: true,
            });
          } else if (res.status == 230) {
            this.util.showWarning(res.message);
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }
}
