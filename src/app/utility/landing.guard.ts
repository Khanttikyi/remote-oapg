import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { Observable } from 'rxjs';
import { CommonService } from '../shared/services';

@Injectable({
  providedIn: 'root',
})
export class LandingGuard implements CanActivate {
  constructor(private commonSrvc: CommonService, private router: Router) {}
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ):
    | Observable<boolean | UrlTree>
    | Promise<boolean | UrlTree>
    | boolean
    | UrlTree {
    const currentUser = this.commonSrvc.getFromLocal('currentUser');
    if (currentUser && state.url == '/' && !currentUser.first_name) {
      this.router.navigate(['/auth/set-profile']);
      return false;
    }
    if (
      currentUser &&
      state.url == '/' &&
      currentUser.role_id != 2 &&
      currentUser.first_name
    ) {
      this.commonSrvc.navigateByRole(currentUser.role_id);
      return false;
    }
    if (
      currentUser &&
      state.url == '/' &&
      currentUser.role_id == 2 &&
      currentUser.first_name &&
      !currentUser.deed_status
    ) {
      this.router.navigate(['/auth/sign-deed']);
      return false;
    }
    if (
      currentUser &&
      state.url == '/' &&
      currentUser.role_id == 2 &&
      currentUser.first_name &&
      currentUser.deed_status
    ) {
      if (
        currentUser.deed_status.agent_status == 'completed' &&
        currentUser.deed_status.admin_status == 'completed'
      ) {
        this.commonSrvc.navigateByRole(currentUser.role_id);
        return false;
      }else{
        this.router.navigate(['/auth/sign-deed']);
        return false;
      }
    }
    return true;
  }
}
