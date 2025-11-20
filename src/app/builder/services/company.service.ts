import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  public API_URL = environment.API_BASE_URL;
  constructor(private http: HttpClient) {}

  createCompany(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'entity/add', data);
  }

  getCompanyDetails(id:any): Observable<any> {
    return this.http.get<any>(`${this.API_URL}entity?id=${id}`);
  }

  listCompanies(
    page: number = 1,
    record_per_page: number = 6,
    search: string = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'entity/all', {
      page,
      record_per_page,
      search
    });
  }
}
