import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PropertyService {
  public API_URL = environment.API_BASE_URL;
  public project_name: string = '';
  constructor(private http: HttpClient) {}

  listAllProperties(
    project_id:number,
    page: number = 1,
    record_per_page: number = 6,
    search: string = '',
    status: string = '',
    property_category:any='1'
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'lawyer/all-property', {
      project_id,
      page,
      record_per_page,
      search,
      status,
      property_category
    });
  }

  listPendingProperties(
    project_id:number,
    page: number = 1,
    record_per_page: number = 6,
    search: string = '',
    status: string = '',
    property_category:any='1'
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'lawyer/pending-property', {
      project_id,
      page,
      record_per_page,
      search,
      status,
      property_category
    });
  }

  propertyAcceptReject(
    id:number,
    property_action: number
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'lawyer/property-accept-reject', {
      id,
      property_action
    });
  }

  addLawyerIntoDeal(
    data:any
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'add-lawyer-into-deal', data);
  }

  getAllPropertyDocs(property_id:any): Observable<any> {
    return this.http.get<any>(`${this.API_URL}property-documents?property_id=${property_id}`);
  }

}
