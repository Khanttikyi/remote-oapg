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

  getEois(
    property_id: number,
    page: number,
    record_per_page: number = 10
  ): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}broker/view-eoi?property_id=${property_id}&page=${page}&record_per_page=${record_per_page}`
    );
  }
}
