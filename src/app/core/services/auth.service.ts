import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CommonService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  public API_URL = environment.API_BASE_URL;
  constructor(public commonSrvc: CommonService, public http: HttpClient) {}

  setInLocal(key: string, data: any): void {
    this.commonSrvc.setInLocal(key, data);
  }

  getFromLocal(key: string): any {
    return this.commonSrvc.getFromLocal(key);
  }

  removeItemFromLocal(key: string): void {
    this.commonSrvc.removeItemFromLocal(key);
  }

  userSignUp(email: string, role_id:any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'addUser', {email, role_id});
  }

  generatePin(token: any, login_pin:any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'generatePin', {token, login_pin});
  }

  checkPinToken(token: any): Observable<any> {
    return this.http.get<any>(`${this.API_URL}checkAccessPinGenPage?token=${token}`);
  }

  userLogin(email: string, pin: string): Observable<any> {
    return this.http.post<any>(this.API_URL + 'login',
     { email, pin });
  }
  setProfile(profileData:any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'basicProfile', profileData);
  }
  resendEmail(role_id:any, email:any): Observable<any> {
    return this.http.post<any>(this.API_URL + 'resendEmail', {role_id, email});
  }
  forgotPassword(email: string): Observable<any> {
    return this.http.post<any>(this.API_URL + 'forgotPassword', { email });
  }
  resetPassword(token: string, login_pin: string): Observable<any> {
    return this.http.post<any>(this.API_URL + 'resetPassword', { token, login_pin });
  }
}
