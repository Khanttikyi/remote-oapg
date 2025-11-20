import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BuyerService {
  public API_URL = environment.API_BASE_URL;
  constructor(private http: HttpClient) {}

  getBuyers(
    property_id: number
  ): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}agent/buyer?property_id=${property_id}`
    );
  }

  createDeal(
    data:any
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'buyer/create-deal', data);
  }
}
