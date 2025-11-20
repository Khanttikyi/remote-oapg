import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, LOCALE_ID } from '@angular/core';
import { Router } from '@angular/router';
import * as crypto from 'crypto-js';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { environment } from 'src/environments/environment';
import { userRole as Role } from '../models/userRole';
import { UtilService } from './util.service';
import { formatCurrency, getCurrencySymbol, formatDate, Location } from '@angular/common';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { AssignAgentToPropertyComponent } from '../components/assign-agent-to-property/assign-agent-to-property.component';
import { AgentService } from 'src/app/builder/services/agent.service';
import { AssignLawyerToPropertyComponent } from '../components/assign-lawyer-to-property/assign-lawyer-to-property.component';
import { AssignBrokerToPropertyComponent } from '../components/assign-broker-to-property/assign-broker-to-property.component';
import { UploadFileService } from './upload-file.service';
import { SwPush } from '@angular/service-worker';

@Injectable({
  providedIn: 'root',
})
export class CommonService {
  lat: any = '';
  long: any = '';
  ip: any;
  device_type: any;
  secret = 'AJIA1890YUOU123$w#W';
  EncryptionKEY = 'oapg_secret@9384983#NbdT3';
  private _userInfo = new BehaviorSubject<any>({});
  private _user$ = this._userInfo.asObservable();
  originalWidth!: number;
  originalHeight!: number;
  resizedWidth: number = 800;
  resizedHeight: number = 600;
  constructor(
    public router: Router,
    public util: UtilService,
    public http: HttpClient,
    private modalService: NgbModal,
    private agentService: AgentService,
    @Inject(LOCALE_ID) private locale: string,
    private fileUploadService: UploadFileService,
    private swPush: SwPush,
    private location: Location
  ) {
    const user = this.getFromLocal('currentUser');
    if (user) {
      this.setUser(user);
    }
  }

  back(){
    this.location.back();
  }

  public handleError(error: any) {
    console.error('Error in one of the requests:', error);
    this.util.hideSpinner();
    return of([]);
  }

  getInNumber(num: any) {
    if (num) {
      return parseFloat(num);
    } else {
      return 0;
    }
  }

  resizeWindow() {
    this.originalWidth = window.innerWidth;
    this.originalHeight = window.innerHeight;
    window.resizeTo(this.resizedWidth, this.resizedHeight);
  }

  restoreWindow() {
    window.resizeTo(this.originalWidth, this.originalHeight);
  }

  uploadDepositReceipt(
    signedRequest: string,
    fileUrl: string,
    file: File
  ): void {
    if (file) {
      this.fileUploadService.doUpload(signedRequest, fileUrl, file, (url) => {
        return url;
      });
    }
  }

  getTransformedCurrency(amount: number) {
    return formatCurrency(
      amount,
      this.locale,
      getCurrencySymbol('USD', 'wide')
    );
  }

  isValidDate(date:any) {
    return !(date === null || date === undefined || date === '' || date.toLowerCase() == 'invalid date');
  }

  getTransformedDate(date: any) {
    if (!this.isValidDate(date)) {
      return '';
    }
    return formatDate(date, 'dd MMM, yyyy', this.locale);
  }

  getTransformedDay(date: any) {
    if (!this.isValidDate(date)) {
      return '';
    }
    return formatDate(date, 'dd', this.locale);
  }

  getTransformedMonth(date: any) {
    if (!this.isValidDate(date)) {
      return '';
    }
    return formatDate(date, 'MMM', this.locale);
  }

  getTransformedTime(date: any) {
    if (!this.isValidDate(date)) {
      return '';
    }
    return formatDate(date, 'hh:mm a', this.locale);
  }

  getTransformedStringTime(time: any) {
    if (time === null || time === undefined || time === '' || time.toLowerCase() == 'invalid time') {
      return '';
    }
    const datetime = new Date('1970-01-01T' + time);
    const hours = datetime.getHours();
    const minutes = datetime.getMinutes();
    return `${hours < 10 ? '0' + hours : hours}:${minutes < 10 ? '0' + minutes : minutes} ${hours < 12 ? 'AM' : 'PM'}`;
  }

  getTransformedDateTime(date: any) {
    if (!this.isValidDate(date)) {
      return '';
    }
    return formatDate(date, 'dd MMM, yyyy hh:mm a', this.locale);
  }

  getUser(): Observable<any> {
    return this._user$;
  }

  setUser(user: any) {
    this._userInfo.next(user);
  }

  navigateByRole(userRole: any) {
    const roleRoutes: { [key: string]: string } = {
      [Role.BUILDER]: '/builder',
      [Role.SUB_USER]: '/builder',
      [Role.AGENT]: '/agent',
      [Role.BUYER]: '/buyer',
      [Role.LAWYER]: '/lawyer',
      [Role.BROKER]: '/broker'
    };
  
    const route = roleRoutes[userRole];
  
    if (route) {
      this.router.navigate([route], { replaceUrl: true });
    } else {
      // Show prompt
      this.logout();
      this.util.showError('You are not authorized');
      this.router.navigate(['/auth/login']);
    }
  }

  encrypt(data: any) {
    return crypto.AES.encrypt(JSON.stringify(data), this.secret, {
      keySize: 128 / 8,
      mode: crypto.mode.CBC,
      padding: crypto.pad.Pkcs7,
    }).toString();
  }

  decrypt(data: any) {
    return JSON.parse(
      crypto.enc.Utf8.stringify(
        crypto.AES.decrypt(data, this.secret, {
          keySize: 128 / 8,
          mode: crypto.mode.CBC,
          padding: crypto.pad.Pkcs7,
        })
      )
    );
  }

  encryptQueryParams(data: any) {
    return crypto.AES.encrypt(JSON.stringify(data), this.EncryptionKEY, {
      keySize: 128 / 8,
      mode: crypto.mode.CBC,
      padding: crypto.pad.Pkcs7,
    }).toString();
  }

  decryptQueryParams(data: any) {
    const result = crypto.AES.decrypt(data, this.EncryptionKEY);
    return result.toString(crypto.enc.Utf8);
  }

  setInLocal(key: string, data: any): void {
    localStorage.setItem(environment.env + key, this.encrypt(data));
  }

  getFromLocal(key: string): any {
    let data = localStorage.getItem(environment.env + key);
    if (data) {
      return this.decrypt(data);
    }
    return null;
  }

  removeItemFromLocal(key: string): void {
    localStorage.removeItem(environment.env + key);
  }

  changePassword(old_password: string, password: string): Observable<any> {
    return this.http.post<any>(environment.API_BASE_URL + 'changePassword', {
      old_password,
      password,
    });
  }

  getProfileData(
    userRole: any = 1,
    info_type:any='full'
  ): Observable<any> {
    return this.http.post<any>(environment.API_BASE_URL + 'user', {
      userRole,
      info_type
    });
  }

  getProfileProjectList(
    page: number = 1,
    record_per_page: number = 6,
    page_name: string = 'my_profile',
    search: string = '',
    project_status: any = 0,
    type: any = 0,
    project_category: any = 1
  ): Observable<any> {
    return this.http.post<any>(environment.API_BASE_URL + 'project/list', {
      page,
      record_per_page,
      page_name,
      search,
      project_status,
      type,
      project_category,
    });
  }

  getProfilePropertiesList(
    page: number = 1,
    record_per_page: number = 6,
    search: string = '',
    property_category: any = '1'
  ): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'agent/property-list',
      {
        page,
        record_per_page,
        search,
        property_category,
      }
    );
  }

  getBuyerProfilePropertiesList(
    page: number = 1,
    record_per_page: number = 10,
    search: string = '',
    property_category: any = 1
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}buyer/favorite-property?property_category=${property_category}&search=${search}&record_per_page=${record_per_page}&page=${page}`
    );
  }

  getBuyerProfileViewedPropertiesList(
    page: number = 1,
    record_per_page: number = 10,
    search: string = '',
    property_category: any = 1
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}buyer/viewed-property?property_category=${property_category}&search=${search}&record_per_page=${record_per_page}&page=${page}`
    );
  }

  getBuyerProfileBoughtPropertiesList(
    page: number = 1,
    record_per_page: number = 10,
    search: string = '',
    property_category: any = 1
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}get-purchased-property?property_category=${property_category}&search=${search}&record_per_page=${record_per_page}&page=${page}`
    );
  }

  getProjectListForAssign(
    project_category: any = 1,
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}project-list-to-assign?project_category=${project_category}&search=${search}&record_per_page=${record_per_page}&page=${page}`
    );
  }

  getAgentPropertiesList(
    agent_id: any,
    project_id: any,
    property_category: any = 1,
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}property-list-assign-to-agent?agent_id=${agent_id}&property_category=${property_category}&project_id=${project_id}&search=${search}&record_per_page=${record_per_page}&page=${page}`
    );
  }

  getLawyerPropertiesList(
    lawyer_id: any,
    project_id: any,
    property_category: any = 1,
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}property-list-assign-to-lawyer?lawyer_id=${lawyer_id}&property_category=${property_category}&project_id=${project_id}&search=${search}&record_per_page=${record_per_page}&page=${page}`
    );
  }

  getBrokerPropertiesList(
    broker_id: any,
    project_id: any,
    property_category: any = 1,
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}property-list-assign-to-broker?broker_id=${broker_id}&property_category=${property_category}&project_id=${project_id}&search=${search}&record_per_page=${record_per_page}&page=${page}`
    );
  }
  logout() {
    // Helper function to unsubscribe and reset state
    const handleLogout = () => {
      this.swPush.unsubscribe().then(() => {
        console.log('Unsubscribed from push notifications');
      }).catch((error) => {
        console.error('Error unsubscribing from push notifications:', error);
      });
      this.removeItemFromLocal('currentUser');
  
      this.router.navigate(['/auth/login']);
    };
  
    // Perform the unsubscription and state reset, then navigate
    this.unsubscribeFromNotification().subscribe({
      next: (res) => {
        if (res.status === 200) {
          handleLogout();
        }
      },
      error: (error) => {
        console.log('Error in unsubscribe:', error);
        if (error.status === 401) {
          handleLogout();
        }
      }
    });
  }

  unauthorizedLogout() {
    this.removeItemFromLocal('currentUser');
    this.router.navigate(['/auth/login']);
  }

  getUnAssignedAgents(propertyId: number): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}getUnAssignedAgent/${propertyId}`
    );
  }
  getUnAssignedLawyers(propertyId: number): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}getUnAssignedLawyer?property_id=${propertyId}`
    );
  }
  getUnAssignedBrokers(propertyId: number): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}getUnAssignedBroker?property_id=${propertyId}`
    );
  }

  assignPropertyToAgent(property_id: any, cb: (status: boolean) => void) {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      AssignAgentToPropertyComponent,
      ngbModalOptions
    );
    modalRef.componentInstance.propertyId = property_id;
    modalRef.result
      .then((agentId: any) => {
        if (agentId) {
          this.assignAgentToProperty(agentId, [property_id], cb);
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }

  assignAgentToProperty(
    agentId: any,
    propertyIds: any,
    cb: (status: boolean) => void
  ) {
    this.agentService.assignPropertyToAgent(agentId, propertyIds).subscribe({
      next: (res) => {
        if (res.status == 200) {
          cb(true);
        } else {
          cb(false);
        }
      },
      error: (err) => {
        console.log(err);
        cb(false);
      },
    });
  }

  assignPropertyToLawyer(property_id: any, cb: (status: boolean) => void) {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      AssignLawyerToPropertyComponent,
      ngbModalOptions
    );
    modalRef.componentInstance.propertyId = property_id;
    modalRef.result
      .then((lawyerId: any) => {
        if (lawyerId) {
          this.assignLawyerToProperty(lawyerId, [property_id], cb);
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }

  assignLawyerToProperty(
    lawyerId: any,
    propertyIds: any,
    cb: (status: boolean) => void
  ) {
    this.assignPropertyToLawyerAPI(lawyerId, propertyIds).subscribe({
      next: (res) => {
        if (res.status == 200) {
          cb(true);
        } else {
          cb(false);
        }
      },
      error: (err) => {
        console.log(err);
        cb(false);
      },
    });
  }

  assignPropertyToBroker(property_id: any, cb: (status: boolean) => void) {
    let ngbModalOptions: NgbModalOptions = {
      backdrop: 'static',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      AssignBrokerToPropertyComponent,
      ngbModalOptions
    );
    modalRef.componentInstance.propertyId = property_id;
    modalRef.result
      .then((brokerId: any) => {
        if (brokerId) {
          this.assignBrokerToProperty(brokerId, [property_id], cb);
        }
      })
      .catch((result) => {
        console.log('cancelling');
      });
  }

  assignBrokerToProperty(
    brokerId: any,
    propertyIds: any,
    cb: (status: boolean) => void
  ) {
    this.assignPropertyToBrokerAPI(brokerId, propertyIds).subscribe({
      next: (res) => {
        if (res.status == 200) {
          cb(true);
        } else {
          cb(false);
        }
      },
      error: (err) => {
        console.log(err);
        cb(false);
      },
    });
  }

  getUnsignedForm6Properties(project_id: number): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}property-list-of-pending-from6-sales?project_id=${project_id}`
    );
  }

  searchPropertiesForBuyer(
    page: number = 1,
    record_per_page: number = 9,
    search: string = '',
    property_category: string = '1',
    property_type_name: any = '',
    min_price: any = '',
    max_price: any = '',
    min_bedrooms: any = '',
    max_bedrooms: any = '',
    bathroom: any = '',
    car_space: any = '',
    other_features: any = '',
    new_or_established: any = '',
    tenure_type: any = '',
    nabers_energy_rating: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}get-property?page=${page}&record_per_page=${record_per_page}&search=${search}&property_category=${property_category}&property_types=${property_type_name}&min_price=${min_price}&max_price=${max_price}&min_bedrooms=${min_bedrooms}&max_bedrooms=${max_bedrooms}&bathroom=${bathroom}&car_space=${car_space}&other_features=${other_features}&new_or_established=${new_or_established}&tenure_type=${tenure_type}&nabers_energy_rating=${nabers_energy_rating}`
    );
  }

  sendForm6ToAdmin(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'contract/form-6-admin-agent',
      data
    );
  }

  getAgentDeedStatus(): Observable<any> {
    return this.http.get<any>(`${environment.API_BASE_URL}agent-deed-status`);
  }

  getUserDetailsByUserId(user_id: any): Observable<any> {
    return this.http.get<any>(
      environment.API_BASE_URL + 'user-detail?user_id=' + user_id
    );
  }

  getProfileDataLawyer(
    lawyer_id: any,
    info_type: 'full',
    page: number = 1,
    record_per_page: number = 6,
    search: string = '',
    property_category: any = 1
  ): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/lawyer-detail',
      {
        lawyer_id,
        info_type,
        page,
        record_per_page,
        search,
        property_category,
      }
    );
  }

  getProfileDataBroker(
    broker_id: any,
    info_type: 'full',
    page: number = 1,
    record_per_page: number = 6,
    search: string = '',
    property_category: any = 1
  ): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/broker-detail',
      {
        broker_id,
        info_type,
        page,
        record_per_page,
        search,
        property_category,
      }
    );
  }

  assignPropertyToLawyerAPI(
    lawyer_id: string,
    property_id: any
  ): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/assign-property-lawyer',
      {
        lawyer_id,
        property_id,
      }
    );
  }

  assignPropertyToBrokerAPI(
    broker_id: string,
    property_id: any
  ): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/assign-property-broker',
      {
        broker_id,
        property_id,
      }
    );
  }

  madeDeposit(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/property-final-deposit',
      data
    );
  }

  requestExtension(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/property-extend-settlement-date',
      data
    );
  }

  getPropertyTimeline(property_id: any): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}property/getPropertyTimeline?property_id=${property_id}`
    );
  }

  finance_available(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/update-unconditional-deal-log ',
      data
    );
  }

  getDashboardSummary(
    property_category: any = 1,
    date_duration: any = 1
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/dashboard-summary?property_category=${property_category}&date_duration=${date_duration}`
    );
  }

  getActionableProperties(
    property_category: any = '',
    page: any = 1,
    record_per_page: any = 10,
    search: any = '',
    statusFilter: any = '',
    sellerFilter: any = '',
    agentFilter: any = '',
    lawyerFilter: any = '',
    needAttention: any = '',
    sortFilter: any = '',
    projectFilter: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/dashboard-property-list?property_category=${property_category}&page=${page}&record_per_page=${record_per_page}&search=${search}&statusFilter=${statusFilter}&sellerFilter=${sellerFilter}&agentFilter=${agentFilter}&lawyerFilter=${lawyerFilter}&needAttention=${needAttention}&sortFilter=${sortFilter}&projectFilter=${projectFilter}`
    );
  }

  getActionableEois(
    page: any = 1,
    record_per_page: any = 10,
    search: any = '',
    property_category: any = 1
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/actionable-eois?page=${page}&record_per_page=${record_per_page}&search=${search}&property_category=${property_category}`
    );
  }

  getActionableBuyerEois(
    page: any = 1,
    record_per_page: any = 10,
    search: any = '',
    property_category: any = 1
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}get-applied-property?page=${page}&record_per_page=${record_per_page}&search=${search}&property_category=${property_category}`
    );
  }

  getPropertyStatus(isDashboard: any = 1): Observable<any> {
    // return this.http.get<any>(
    //   `${environment.API_BASE_URL}property-status-list?isDashboard=${isDashboard}`
    // );
  
    // Optional: You can return an empty observable or a mock data for testing purposes if needed
    return new Observable<any>(); // Placeholder to keep method structure intact
  }
  addRemoveFavorite(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'favorite-property',
      data
    );
  }

  contact_us(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/contact-us',
      data
    );
  }

  guest_sellers(
    page: number = 1,
    record_per_page: number = 9,
    search: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}sellers?page=${page}&record_per_page=${record_per_page}&search=${search}`
    );
  }

  guest_agents(
    page: number = 1,
    record_per_page: number = 9,
    search: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}agents?page=${page}&record_per_page=${record_per_page}&search=${search}`
    );
  }

  guest_lawyers(
    page: number = 1,
    record_per_page: number = 9,
    search: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}lawyers?page=${page}&record_per_page=${record_per_page}&search=${search}`
    );
  }

  guest_brokers(
    page: number = 1,
    record_per_page: number = 9,
    search: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}home-loans?page=${page}&record_per_page=${record_per_page}&search=${search}`
    );
  }

  guest_clients(
    page: number = 1,
    record_per_page: number = 9,
    search: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}clients?page=${page}&record_per_page=${record_per_page}&search=${search}`
    );
  }

  guest_recent_properties(
    page: number = 1,
    record_per_page: number = 9,
    search: any = '',
    category: any = '',
    property_type_name: any = '',
    min_price: any = '',
    max_price: any = '',
    min_bedrooms: any = '',
    max_bedrooms: any = '',
    bathroom: any = '',
    car_space: any = '',
    other_features: any = '',
    new_or_established: any = '',
    tenure_type: any = '',
    nabers_energy_rating: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}guest-user/property?page=${page}&record_per_page=${record_per_page}&search=${search}&property_category=${category}&property_types=${property_type_name}&min_price=${min_price}&max_price=${max_price}&min_bedrooms=${min_bedrooms}&max_bedrooms=${max_bedrooms}&bathroom=${bathroom}&car_space=${car_space}&other_features=${other_features}&new_or_established=${new_or_established}&tenure_type=${tenure_type}&nabers_energy_rating=${nabers_energy_rating}`
    );
  }

  guest_analytics(): Observable<any> {
    return this.http.get<any>(`${environment.API_BASE_URL}analytics`);
  }

  getGuestPropertyDetails(
    id: number,
    project_id: number,
    property_category: any = 1,
    lat: any,
    long: any,
    device_type: any
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}guest-user/property/details?project_id=${project_id}&property_id=${id}&property_category=${property_category}&lat=${lat}&long=${long}&device_type=${device_type}`
    );
  }

  getSimilarProperties(
    property_category: any = 1,
    city: any = '',
    type: any = '',
    price: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}get-similar-property?property_category=${property_category}&suburb=${city}&type=${type}&price=${price}`
    );
  }

  upload_appraisal(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/add-property-appraisal',
      data
    );
  }

  upload_valuation(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/add-property-valuation',
      data
    );
  }

  getNewBuyerLawyers(
    page: number = 1,
    record_per_page: number = 10,
    search: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}buyer/new-lawyers?page=${page}&record_per_page=${record_per_page}&search=${search}`
    );
  }

  getNewSellerLawyers(
    page: number = 1,
    record_per_page: number = 10,
    search: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}seller/new-lawyers?page=${page}&record_per_page=${record_per_page}&search=${search}`
    );
  }

  getNewBuyerBrokers(
    page: number = 1,
    record_per_page: number = 10,
    search: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}buyer/new-brokers?page=${page}&record_per_page=${record_per_page}&search=${search}`
    );
  }

  getNewSellerBrokers(
    page: number = 1,
    record_per_page: number = 10,
    search: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}seller/new-brokers?page=${page}&record_per_page=${record_per_page}&search=${search}`
    );
  }

  getIdPointsDocMaster(buyer_id: any): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}documents-list?buyer_id=${buyer_id}`
    );
  }
  getUploadedIdPointsDocs(buyer_id: any): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/uploaded-documents-list?buyer_id=${buyer_id}`
    );
  }

  saveDoc(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/upload-identity-document',
      data
    );
  }

  getUnsignedExpiredForm6Properties(project_id: number): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}property-list-of-expired-from6-sales?project_id=${project_id}`
    );
  }

  uploadTitleSearchDocument(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'property/upload-title-search-document',
      data
    );
  }

  getTitleSearchDocs(property_id: number): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}property/title-search-list?property_id=${property_id}`
    );
  }

  unsubscribeFromNotification(): Observable<any> {
    return this.http.put<any>(
      `${environment.API_BASE_URL}common/unsubscribe-notification`,
      {}
    );
  }

  call(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/audio-video-call',
      data
    );
  }

  declineCall(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/decline-call',
      data
    );
  }

  getNotificationCount(): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/notifications-count`
    );
  }

  getNotificationList(
    page: any = 1,
    record_per_page: any = 10
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/notifications?page=${page}&record_per_page=${record_per_page}`
    );
  }

  getMyRatingsAndReviews(
    page: any = 1,
    record_per_page: any = 10
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/list-review-ratings?page=${page}&record_per_page=${record_per_page}`
    );
  }

  publishUnpublishReview(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + '/common/publish-unpublish',
      data
    );
  }

  showHideReviewRating(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + '/common/show-hide-ratings-reviews',
      data
    );
  }

  getUserRatingsAndReviews(
    page: any = 1,
    record_per_page: any = 10,
    user_id: any
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/list-user-review-ratings?page=${page}&record_per_page=${record_per_page}&user_id=${user_id}`
    );
  }

  getUserRatingsAndReviewsByGuest(
    page: any = 1,
    record_per_page: any = 10,
    user_id: any
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}review-rating-list?page=${page}&record_per_page=${record_per_page}&user_id=${user_id}`
    );
  }

  getPropertyStatusListGuest(is_dashboard: any = 0): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}guest-user/property-status-list?is_dashboard=${is_dashboard}`
    );
  }

  writeReview(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'buyer/write-review-rating',
      data
    );
  }

  terminateContract(property_id: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/terminate-contract',
      { property_id }
    );
  }

  readNotification(id: any): Observable<any> {
    return this.http.put<any>(
      `${environment.API_BASE_URL}common/notification-read`,
      { id }
    );
  }

  getProjectTypeMasters(property_category: any = '1'): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}property-filter?property_category=${property_category}`
    );
  }

  getProjectFilter(isDashboard: any = 1): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/project-filter?is_dashboard=${isDashboard}`
    );
  }

  listBrokerAllProperties(
    project_id: number,
    page: number = 1,
    record_per_page: number = 6,
    search: string = '',
    status: string = '',
    property_category: any = '1'
  ): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'broker/all-property',
      {
        project_id,
        page,
        record_per_page,
        search,
        status,
        property_category,
      }
    );
  }

  getGuestBrokerDetail(
    page: number,
    record_per_page: number,
    search: any = '',
    property_category: any = 1,
    brokerId: any = 0,
    timeline_status: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}guest-user/broker-details?broker_id=${brokerId}&info_type=full&page=${page}&record_per_page=${record_per_page}&search=${search}&property_category=${property_category}&timeline_status=${timeline_status}`
    );
  }
  getGuestLawyerDetail(
    page: number,
    record_per_page: number,
    search: any = '',
    property_category: any = 1,
    lawyerId: any = 0,
    timeline_status: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}guest-user/lawyer-details?lawyer_id=${lawyerId}&info_type=full&page=${page}&record_per_page=${record_per_page}&search=${search}&property_category=${property_category}&timeline_status=${timeline_status}`
    );
  }

  getCalendarData(startDate: any, endDate: any): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/calendar?startDate=${startDate}&endDate=${endDate}`
    );
  }

  getFollowUps(page: any, record_per_page: any): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/follow-ups?page=${page}&record_per_page=${record_per_page}`
    );
  }

  unsubscribeFromMails(token: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'unsubscribeMail',
      token
    );
  }
}
