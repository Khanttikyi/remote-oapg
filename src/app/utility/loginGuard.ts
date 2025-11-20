import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { CommonService } from '../shared/services';


@Injectable()
export default class LoginGuard implements CanActivate {
  constructor(
    private commonSrvc: CommonService,
    private router: Router) {
  }

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): /*Observable<boolean | UrlTree> | */Promise<boolean> /*| UrlTree> | boolean | UrlTree*/ {
    const currentUser = this.commonSrvc.getFromLocal('currentUser');
    if (currentUser && currentUser.jwtToken && !currentUser.first_name) {
      this.router.navigate(['/auth/set-profile']);
      return false;
    }
    if (currentUser && (currentUser.first_name && currentUser.role_id != 2)) {
      this.commonSrvc.navigateByRole(currentUser.role_id);
      return false;
    }
    if (currentUser && currentUser.first_name && currentUser.role_id == 2 && !currentUser.deed_status) {
      this.router.navigate(['/auth/sign-deed']);
      return false;
    }
    if (currentUser && currentUser.first_name && currentUser.role_id == 2 && currentUser.deed_status) {
      if (currentUser.deed_status && (currentUser.deed_status.agent_status == 'completed' && currentUser.deed_status.admin_status == 'completed')) {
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
