import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PropertyService {
  public API_URL = environment.API_BASE_URL;
  constructor(private http: HttpClient) {}

  getPropertyMasters(property_category: any): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}property/master?property_category=${property_category}`
    );
  }

  savePropertyBasicInfo(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'property/basic-info', data);
  }

  getPropertyDetails(
    id: number,
    project_id: number,
    property_category: any = 1,
    lat: any,
    long: any,
    device_type: any
  ): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}property?user_id=""&project_id=${project_id}&property_id=${id}&property_category=${property_category}&lat=${lat}&long=${long}&device_type=${device_type}`
    );
  }

  addPropertyMedia(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'property/media', data);
  }

  addFloorPlan(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'property/floor-plan', data);
  }

  addPropertyDocs(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'property/document', data);
  }

  deleteProperty(id: number): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}property/${id}`);
  }

  deleteMedia(type: string, id: number): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}property-media/${type}/${id}`);
  }

  getAgents(id: number): Observable<any> {
    return this.http.get<any>(`${this.API_URL}getPropertyDetailAgent/${id}`);
  }

  getLawyers(property_id: number): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}getPropertyDetailLawyer?property_id=${property_id}`
    );
  }

  getBrokers(property_id: number, isFrom: any = 0): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}getPropertyDetailBroker?property_id=${property_id}&isFromPropertyDetail=${isFrom}`
    );
  }

  addPropertyRegularUpdate(data: any): Observable<any> {
    return this.http.post<any>(
      this.API_URL + 'property-regular-update/add',
      data
    );
  }

  getRegularUpdates(property_id: number, page: number): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}property-regular-update/list?property_id=${property_id}&page=${page}&record_per_page=5`
    );
  }

  sendEnquiry(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'buyer-enquiry', data);
  }

  submitEOI(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'buyer/submit-eoi', data);
  }

  property_contract(data: any): Observable<any> {
    return this.http.post<any>(
      this.API_URL + 'builder/property-contract',
      data
    );
  }

  executeSellerBuyerContractResidential(
    property_id: any,
    deal_log_id: any,
    deal_log_status: any
  ): Observable<any> {
    return this.http.post<any>(
      this.API_URL + 'contract/residential-property-contract',
      {
        property_id: property_id,
        deal_log_id: deal_log_id,
        deal_log_status: deal_log_status,
      }
    );
  }

  executeSellerBuyerContractCommercial(
    property_id: any,
    deal_log_id: any,
    deal_log_status: any
  ): Observable<any> {
    return this.http.post<any>(
      this.API_URL + 'contract/commercial-property-contract',
      {
        property_id: property_id,
        deal_log_id: deal_log_id,
        deal_log_status: deal_log_status,
      }
    );
  }

  requestAccountDetails(lawyer_id: any, property_id: any): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}request-for-acc-detail-email?lawyer_id=${lawyer_id}&property_id=${property_id}`
    );
  }

  getPrefilledContractDetails(
    property_id: any,
    property_category: any
  ): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}builder/property-contract-form?property_id=${property_id}&property_category=${property_category}`
    );
  }
}
