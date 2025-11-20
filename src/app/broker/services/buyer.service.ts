import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BuyerService {
  public API_URL = environment.API_BASE_URL;
  constructor(private http: HttpClient) { }

  brokerBuyers(
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'broker/broker-buyer-list', {
      page,
      record_per_page,
      search,
      type: 'buyer'
    });
  }

  buyerRequests(
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'broker/pending-request', {
      page,
      record_per_page,
      search,
      type: 'buyer'
    });
  }

  acceptRejectRequest(
    sender_id: any,
    status: any,
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'broker/accept-reject', {
    sender_id,
    status,
    type: 'buyer'
    });
  }
}
