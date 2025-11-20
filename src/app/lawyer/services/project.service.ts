import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  public API_URL = environment.API_BASE_URL;
  public project_name: string = '';
  constructor(private http: HttpClient) {}

  listProjects(
    page: number = 1,
    record_per_page: number = 10,
    search: string = '',
    type: number = 0,
    category:any='1'
  ): Observable<any> {
    return this.http.post<any>(this.API_URL + 'lawyer/project-list', {
      page,
      record_per_page,
      search,
      type,
      category
    });
  }

  getProjectMasters(project_category:any='1'): Observable<any> {
    return this.http.get<any>(`${this.API_URL}project/projectMaster?project_category=${project_category}`);
  }

  viewProject(project_id:any, project_category:any='1'): Observable<any> {
    return this.http.post<any>(this.API_URL + 'lawyer/project-details',{project_id:project_id, project_category:project_category});
  }

}
