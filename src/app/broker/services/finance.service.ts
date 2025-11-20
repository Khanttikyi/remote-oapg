import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class FinanceService {
  public API_URL = environment.API_BASE_URL;
  constructor(private http: HttpClient) {}

  getFinanceApplications(
    page: number = 1,
    record_per_page: number = 10,
    search: string = '',
    status: any = '',
    projectFilter:any= ''
  ): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}broker/applied-finance-list?page=${page}&record_per_page=${record_per_page}&search=${search}&status=${status}&projectFilter=${projectFilter}`
    );
  }

  getDocumentList(finance_id: any, property_id:any, property_category:any=1): Observable<any> {
    return this.http.post<any>(this.API_URL + 'broker/finance-document-list', {finance_id, property_id, property_category});
  }

  commentOnDoc(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'broker/finance-document-comments', data, {
      headers: { 'NO-SPINNER': 'true' },
    });
  }
  replyOnComment(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'broker/finance-document-reply', data, {
      headers: { 'NO-SPINNER': 'true' },
    });
  }

  acceptReject(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'broker/finance-document-action', data);
  }

}
