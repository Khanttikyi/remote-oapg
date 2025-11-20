import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BuilderService {
  public API_URL = environment.API_BASE_URL;
  constructor(private http: HttpClient) { }

  brokerBuilders(
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'broker/broker-seller-list', {
      page,
      record_per_page,
      search
    });
  }

  builderRequests(
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'broker/pending-request', {
      page,
      record_per_page,
      search
    });
  }

  acceptRejectRequest(
    sender_id: any,
    status: any,
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'broker/accept-reject', {
    sender_id,
    status
    });
  }
}
