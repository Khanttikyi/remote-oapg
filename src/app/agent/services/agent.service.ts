import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AgentService {
  public API_URL = environment.API_BASE_URL;
  constructor(private http: HttpClient) {}

  getBuyerLeads(
    project_id: number,
    page: number,
    search: string = '',
    property_category: any = 1
  ): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}agent/buyer-leads?page=${page}&record_per_page=10&project_id=${project_id}&search=${search}&property_category=${property_category}`
    );
  }

  getProjectsForFilter(category: any = 1): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}agent/buyer-leads/project-list?category=${category}`
    );
  }

  getEois(
    property_id: number,
    page: number,
    record_per_page: number = 10
  ): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}agent/view-eoi?property_id=${property_id}&page=${page}&record_per_page=${record_per_page}`
    );
  }

  searchPropertiesForAgent(
    page: number = 1,
    record_per_page: number = 9,
    search: string = '',
    property_category: any = 1,
    property_type_name: any='',
    min_price: any='',
    max_price: any='',
    min_bedrooms: any='',
    max_bedrooms: any='',
    bathroom: any='',
    car_space: any='',
    other_features: any='',
    new_or_established: any='',
    tenure_type: any='',
    nabers_energy_rating: any=''
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}get-property-agent?page=${page}&record_per_page=${record_per_page}&search=${search}&property_category=${property_category}&property_types=${property_type_name}&min_price=${min_price}&max_price=${max_price}&min_bedrooms=${min_bedrooms}&max_bedrooms=${max_bedrooms}&bathroom=${bathroom}&car_space=${car_space}&other_features=${other_features}&new_or_established=${new_or_established}&tenure_type=${tenure_type}&nabers_energy_rating=${nabers_energy_rating}`
    );
  }

  assignPropertyToAgent(
    agent_id: string,
    property_id: any,
    seller_id: any
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/assign-property-agent', {
      agent_id,
      property_id,
      seller_id,
    });
  }

  inviteAgent(
    email: string,
    name: string,
    phone: string,
    seller_id: any
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/invite-agent', {
      email,
      name,
      phone,
      seller_id,
    });
  }

  record_a_sale(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'agent/record-a-sale', data);
  }

  getAccountStatusList(): Observable<any> {
    return this.http.get<any>(
      environment.API_BASE_URL + 'admin/get-account-status-list'
    );
  }

  addNotes(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/add-note',
      data
    );
  }

  getNotes(
    page: number = 1,
    record_per_page: number = 10,
    property_id: any
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/notes?user_id=''&page=${page}&record_per_page=${record_per_page}&property_id=${property_id}`
    );
  }

  getUpcomingMeetings(
    page: number = 1,
    record_per_page: number = 10,
    property_id:any
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/upcoming-meetings?page=${page}&record_per_page=${record_per_page}&user_id=''&property_id=${property_id}`
    );
  }

  getPreviousMeetings(
    page: number = 1,
    record_per_page: number = 10,
    property_id:any
  ): Observable<any> {
    return this.http.get<any>(
      `${environment.API_BASE_URL}common/previous-meetings?page=${page}&record_per_page=${record_per_page}&user_id=''&property_id=${property_id}`
    );
  }

  getTimezones(): Observable<any> {
    return this.http.get<any>(`${environment.API_BASE_URL}timezones`);
  }

  scheduleMeeting(data: any): Observable<any> {
    return this.http.post<any>(
      environment.API_BASE_URL + 'common/schedule-meeting',
      data
    );
  }
  
  getParticipants(property_id:any): Observable<any> {
    return this.http.get<any>(`${environment.API_BASE_URL}participants-list?property_id=${property_id}`);
  }

}
