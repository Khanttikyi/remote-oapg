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

  applyForFinance(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'buyer/apply-for-finance', data);
  }

  getAppliedFinancesList(
    page: number = 1,
    record_per_page: number = 10,
    search: string = '',
    status: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}agent/applied-finance-list?page=${page}&record_per_page=${record_per_page}&search=${search}&status=${status}`
    );
  }

  getDocumentMasterList(): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}apply-for-finance-docuement-list`
    );
  }

  getDocumentList(finance_id: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'buyer/list-finance-document', {
      finance_id,
    });
  }

  uploadDocument(data: any): Observable<any> {
    return this.http.post<any>(
      this.API_URL + 'buyer/upload-finance-document',
      data
    );
  }

  commentOnDoc(data: any): Observable<any> {
    return this.http.post<any>(
      this.API_URL + 'buyer/finance-document-comments',
      data,
      {
        headers: { 'NO-SPINNER': 'true' },
      }
    );
  }
  replyOnComment(data: any): Observable<any> {
    return this.http.post<any>(
      this.API_URL + 'buyer/finance-document-reply',
      data,
      {
        headers: { 'NO-SPINNER': 'true' },
      }
    );
  }

  getCustomers(property_id: any): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}getPropertyDetailBuyer?property_id=${property_id}`
    );
  }
}
