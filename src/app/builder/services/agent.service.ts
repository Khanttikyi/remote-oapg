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

  listAgents(
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/builder-agent', {
      page,
      record_per_page,
      search,
    });
  }

  listInvitedAgents(
    page: number = 1,
    record_per_page: number = 10,
    search: string = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/list-agent', {
      page,
      record_per_page,
      search,
    });
  }

  inviteAgent(email: string, name: string, phone: string): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/invite-agent', {
      email,
      name,
      phone,
    });
  }

  assignPropertyToAgent(agent_id: string, property_id: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'builder/assign-property-agent', {
      agent_id,
      property_id,
    });
  }

  getProfileData(
    agent_id: any,
    info_type: "full",
    page:number= 1,
    record_per_page:number = 6,
    search:string='',
    property_category: any = 1
  ): Observable<any> {
    return this.http.post<any>(environment.API_BASE_URL + 'builder/agent-detail', {
      agent_id,
      info_type,
      page,
      record_per_page,
      search,
      property_category
    });
  }
  getEois(
    property_id: number,
    page: number,
    record_per_page: number = 10
  ): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}builder/view-eoi?property_id=${property_id}&page=${page}&record_per_page=${record_per_page}`
    );
  }

}
