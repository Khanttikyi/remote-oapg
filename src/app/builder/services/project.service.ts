import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  public API_URL = environment.API_BASE_URL;
  public project_name: string = '';
  constructor(private http: HttpClient) {}

  listProjects(
    page: number = 1,
    record_per_page: number = 10,
    search: string = '',
    status: number = 0,
    type: number = 0,
    entity: number = 0,
    project_category: number = 1
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'project/list', {
      page,
      record_per_page,
      search,
      project_status: status,
      type,
      entity,
      project_category
    });
  }

  getProjectMasters(project_category:any, isSuburb:boolean = false): Observable<any> {
    return this.http.get<any>(`${this.API_URL}project/projectMaster?project_category=${project_category}&isSuburb=${isSuburb}`);
  }

  createProject(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'project/add', data);
  }
  viewEditProject(
    id: number,
    is_edit: number = 0,
    page: number = 1,
    record_per_page: number = 9,
    search: string = '',
    status: any = 0,
    type: any = 0,
    category: any = 0
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'project/details', {
      id,
      is_edit,
      page,
      record_per_page,
      search,
      timeline_status: status,
      type,
      category
    });
  }

  deleteProject(id:number): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}project/${id}`);
  }

  makeSalesContract(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'contract/sales-contract-admin-builder', data);
  }

  sendForm6(data: any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'contract/form-6-admin-builder', data);
  }
}
