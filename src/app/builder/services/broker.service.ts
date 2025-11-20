import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BrokerService {
  public API_URL = environment.API_BASE_URL;
  constructor(private http: HttpClient) {}

  listBrokers(
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/builder-broker', {
      page,
      record_per_page,
      search,
    });
  }

  listInvitedBrokers(
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/list-broker', {
      page,
      record_per_page,
      search,
    });
  }

  listTrustedBrokers(
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/trusted-broker', {
      page,
      record_per_page,
      search,
    });
  }

  inviteBroker(email: string, name: string, phone: string): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/invite-broker', {
      email,
      name,
      phone,
    });
  }

  assignPropertyToBroker(broker_id: string, property_id: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/assign-property-broker', {
      broker_id,
      property_id,
    });
  }

  contactRequestToBroker(data:any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/request-to-contact-broker', {
      request_to: data.request_to,
      request_by: data.request_by,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      mobile: data.mobile,
      contacted_by: data.contacted_by,
      broker_email: data.broker_email,
      broker_company_name: data.broker_company_name,
    });
  }
}
