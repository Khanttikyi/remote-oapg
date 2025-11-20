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
    search: string = '',
    property_id: any,
    is_trusted: number = 0
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'buyer/agent-list', {
      page,
      record_per_page,
      search,
      property_id,
      is_trusted,
    });
  }

  assignAgentToThisDeal(
    property_id: number,
    agent_id: number
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'buyer/assign-property-agent', {
      property_id,
      agent_id,
    });
  }

  createDeal(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'buyer/update-deal', data);
  }

  get_agents(
    page: number,
    record_per_page: number,
    search: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}buyer/realestate-agent-list?page=${page}&record_per_page=${record_per_page}&search=${search}`
    );
  }

  getBuyerAgentDetail(
    page: number = 1,
    record_per_page: number = 10,
    search: string = '',
    property_category: any = 1,
    excludeSold: any = 0,
    agentId: any,
    timeline_status: any = ''
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'buyer/agent-property-list', {
      page,
      record_per_page,
      search,
      property_category,
      excludeSold,
      agentId,
      timeline_status,
    });
  }

  getGuestAgentDetail(
    page: number,
    record_per_page: number,
    search: any = '',
    property_category: any = 1,
    excludeSold: any = 0,
    agentId: any,
    timeline_status: any = ''
  ): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}agent-property-list?page=${page}&record_per_page=${record_per_page}&search=${search}&property_category=${property_category}&excludeSold=${excludeSold}&agentId=${agentId}&timeline_status=${timeline_status}`
    );
  }
}
