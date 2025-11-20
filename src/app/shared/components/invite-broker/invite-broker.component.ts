import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BrokerService as SellerBrokerService } from 'src/app/builder/services/broker.service';
import { BrokerService as BuyerBrokerService } from 'src/app/buyer/services/broker.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { environment } from 'src/environments/environment';
import { CommonService, UtilService } from '../../services';

@Component({
  selector: 'app-invite-broker',
  templateUrl: './invite-broker.component.html',
  styleUrls: ['./invite-broker.component.scss'],
})
export class InviteBrokerComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  loginUserDetails: any = this.authSrvc.getFromLocal('currentUser');
  page: number = 1;
  record_per_page: number = 10;
  active: any = 1;
  EMAIL_REGEX = new RegExp(
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,20}))$/
  );
  inviteBrokerForm: FormGroup;
  submitted: boolean = false;
  totalItems: number = 0;
  fromFilter: number = 0;
  search: string = '';
  brokers: any = [];
  constructor(
    private activeModal: NgbActiveModal,
    private fb: FormBuilder,
    public commonSrvc: CommonService,
    private authSrvc: AuthService,
    private util: UtilService,
    private buyerBrokerService: BuyerBrokerService,
    private sellerBrokerService: SellerBrokerService
  ) {
    this.inviteBrokerForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(20), noWhiteSpace]],
      email: ['', [Validators.required, Validators.pattern(this.EMAIL_REGEX)]],
      phone: [''],
    });
  }

  ngOnInit(): void {
    if (this.loginUserDetails.role_id == 1) {
      this.getSellerBrokers();
    }
    if (this.loginUserDetails.role_id == 3) {
      this.getBuyerBrokers();
    }
  }

  navChange(event: any) {
    this.active = event.nextId;
    if (this.active == 1) {
      this.page = 1;
      this.brokers = [];
      this.fromFilter = 0;
      this.search = '';
      this.totalItems = 0;
      if (this.loginUserDetails.role_id == 1) {
        this.getSellerBrokers();
      }
      if (this.loginUserDetails.role_id == 3) {
        this.getBuyerBrokers();
      }
    }
  }

  get f(): { [key: string]: AbstractControl } {
    return this.inviteBrokerForm.controls;
  }

  public dismiss() {
    this.activeModal.dismiss();
  }

  inviteBroker() {
    this.submitted = true;
    if (this.inviteBrokerForm.invalid) {
      return;
    }
    this.activeModal.close({
      form: this.inviteBrokerForm.value,
    });
  }

  getBuyerBrokers() {
    this.commonSrvc
      .getNewBuyerBrokers(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search)
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data.results.length > 0) {
            if (this.search == '') {
              this.brokers = this.brokers.concat(res.data.results);
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            } else {
              this.brokers = res.data.results;
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            }
          } else if (res.status == 200 && res.data) {
            if (this.search == '') {
              this.brokers = this.brokers.concat(res.data.results);
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            } else {
              this.brokers = res.data.results;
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

  getSellerBrokers() {
    this.commonSrvc
      .getNewSellerBrokers(
        this.page,
        this.record_per_page,
        encodeURIComponent(this.search)
      )
      .subscribe({
        next: (res) => {
          if (res.status == 200 && res.data.results.length > 0) {
            if (this.search == '') {
              this.brokers = this.brokers.concat(res.data.results);
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            } else {
              this.brokers = res.data.results;
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            }
          } else if (res.status == 200 && res.data) {
            if (this.search == '') {
              this.brokers = this.brokers.concat(res.data.results);
              this.totalItems = res.data.totalItems;
              this.fromFilter = res.data.fromFilter;
            } else {
              this.brokers = res.data.results;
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
        this.getSellerBrokers();
      }
      if (this.loginUserDetails.role_id == 3) {
        this.getBuyerBrokers();
      }
    }
  }

  onScroll() {
    this.page++;
    if (this.active == 1) {
      if (this.loginUserDetails.role_id == 1) {
        this.getSellerBrokers();
      }
      if (this.loginUserDetails.role_id == 3) {
        this.getBuyerBrokers();
      }
    }
  }

  sendRequestToBroker(data: any, direct: boolean = false) {
    if (this.loginUserDetails.role_id == 1) {
      this.addSellerBroker(data);
    }
    if (this.loginUserDetails.role_id == 3) {
      this.addBuyerBroker(data);
    }
  }

  addBuyerBroker(data: any) {
    this.buyerBrokerService
      .inviteBroker(data.email, data.name, data.phone)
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

  addSellerBroker(data: any) {
    this.sellerBrokerService
      .inviteBroker(data.email, data.name, data.phone)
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
