import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LawyerService {
  public API_URL = environment.API_BASE_URL;
  constructor(private http: HttpClient) {}

  listLawyers(
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/builder-lawyer', {
      page,
      record_per_page,
      search,
    });
  }

  listInvitedLawyers(
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/list-lawyer', {
      page,
      record_per_page,
      search,
    });
  }

  listTrustedLawyers(
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'lawyer/trusted-lawyer', {
      page,
      record_per_page,
      search,
    });
  }

  inviteLawyer(email: string, name: string, phone: string): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/invite-lawyer', {
      email,
      name,
      phone,
    });
  }
  contactRequestToLawyer(data:any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/request-to-contact-lawyer', {
      request_to: data.request_to,
      request_by: data.request_by,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      mobile: data.mobile,
      contacted_by: data.contacted_by,
      lawyer_email: data.lawyer_email,
      lawyer_company_name: data.lawyer_company_name,
    });
  }

}
