import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SubUserService {
  public API_URL = environment.API_BASE_URL;
  constructor(private http: HttpClient) {}

  getSubUsers(page: any=1,record_per_page:any=10,search:any=''): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}builder/sub-user?page=${page}&record_per_page=${record_per_page}&search=${search}`
    );
  }

  inviteSubUser(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'addSubUser', data);
  }

  activateDeactivateUser(data:any): Observable<any> {
    return this.http.put<any>(
      `${this.API_URL}builder/sub-user`, data
    );
  }

}
