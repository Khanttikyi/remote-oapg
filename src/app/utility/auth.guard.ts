import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  RouterStateSnapshot,
  UrlTree,
  Router,
  ActivatedRoute,
  Params,
} from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../core/services/auth.service';
import { CommonService } from '../shared/services';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  userId: any;
  deviceType: any;
  email: any;
  password: any;
  project_id: any;
  property_id: any;
  constructor(
    private router: Router,
    private commonSrvc: CommonService,
    private aroute: ActivatedRoute,
    private authSrvc: AuthService
  ) {}
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ):
    | Observable<boolean | UrlTree>
    | Promise<boolean | UrlTree>
    | boolean
    | UrlTree {
    let url: string = state.url;
    const currentUser = this.commonSrvc.getFromLocal('currentUser');
    // logged in so return true
    return this.checkUserRole(route, url, currentUser);
  }

  checkUserRole(
    route: ActivatedRouteSnapshot,
    url: any,
    userData: any
  ):
    | Observable<boolean | UrlTree>
    | Promise<boolean | UrlTree>
    | boolean
    | UrlTree {
    if (!userData) {
      this.commonSrvc.logout();
      this.router.navigate(['/auth/login']);
      return false;
    }
    if (userData && !userData.first_name && url != '/auth/set-profile') {
      this.router.navigate(['/auth/set-profile']);
      return false;
    }
    if (userData && userData.role_id != 2 && userData.first_name) {
      // Check if the current route already has AuthGuard applied
      const currentRouteHasAuthGuard =
        route.routeConfig &&
        route.routeConfig.canActivate &&
        route.routeConfig.canActivate.includes(AuthGuard);

      if (!currentRouteHasAuthGuard) {
        // Redirect to the desired path if the condition is true
        const desiredPath = url; // Get the desired path from the router state
        return this.router.parseUrl(desiredPath); // Redirect to the desired path
      }
    }
    if (
      userData &&
      userData.role_id == 2 &&
      userData.first_name &&
      !userData.deed_status
    ) {
      if (
        url.includes('/my-profile') || url.includes('/change-password')
      ) {
        // Check if the current route already has AuthGuard applied
        const currentRouteHasAuthGuard =
          route.routeConfig &&
          route.routeConfig.canActivate &&
          route.routeConfig.canActivate.includes(AuthGuard);

        if (!currentRouteHasAuthGuard) {
          // Redirect to the desired path if the condition is true
          const desiredPath = url; // Get the desired path from the router state
          return this.router.parseUrl(desiredPath); // Redirect to the desired path
        }
      }else{
        this.router.navigate(['/auth/sign-deed']);
        return false;
      }
    }

    if (
      userData &&
      userData.role_id == 2 &&
      userData.first_name &&
      userData.deed_status
    ) {
      if (
        userData.deed_status.agent_status == 'completed' &&
        userData.deed_status.admin_status == 'completed'
      ) {
        // Check if the current route already has AuthGuard applied
        const currentRouteHasAuthGuard =
          route.routeConfig &&
          route.routeConfig.canActivate &&
          route.routeConfig.canActivate.includes(AuthGuard);

        if (!currentRouteHasAuthGuard) {
          // Redirect to the desired path if the condition is true
          const desiredPath = url; // Get the desired path from the router state
          return this.router.parseUrl(desiredPath); // Redirect to the desired path
        }
      } else if (
        userData.deed_status.agent_status != 'completed' &&
        userData.deed_status.admin_status != 'completed' &&
        (url.includes('/my-profile') || url.includes('/change-password'))
      ) {
        // Check if the current route already has AuthGuard applied
        const currentRouteHasAuthGuard =
          route.routeConfig &&
          route.routeConfig.canActivate &&
          route.routeConfig.canActivate.includes(AuthGuard);

        if (!currentRouteHasAuthGuard) {
          // Redirect to the desired path if the condition is true
          const desiredPath = url; // Get the desired path from the router state
          return this.router.parseUrl(desiredPath); // Redirect to the desired path
        }
      } else {
        this.router.navigate(['/auth/sign-deed']);
        return false;
      }
    }

    if (!userData && url.includes('/builder/agent-detail')) {
      if (
        route.queryParams['agentId'] &&
        route.queryParams['agentId'] != undefined &&
        route.queryParams['deviceType'] &&
        route.queryParams['deviceType'] != undefined &&
        route.queryParams['e'] &&
        route.queryParams['e'] != undefined &&
        route.queryParams['p'] &&
        route.queryParams['p'] != undefined
      ) {
        this.userId = route.queryParams['agentId'];
        this.deviceType = route.queryParams['deviceType'];
        this.email = this.commonSrvc.decryptQueryParams(route.queryParams['e']);
        this.password = this.commonSrvc.decryptQueryParams(
          route.queryParams['p']
        );
        if (
          this.email &&
          this.email != '' &&
          this.password &&
          this.password != ''
        ) {
          this.authSrvc.userLogin(this.email, this.password).subscribe({
            next: (res: any) => {
              if (res.status == 200) {
                this.authSrvc.setInLocal('currentUser', res.data);
                this.router.navigate(['/builder/agent-detail/'], {
                  queryParams: {
                    agentId: this.userId,
                    deviceType: this.deviceType,
                    e: res.data.encryptEmail,
                    p: res.data.pin,
                  },
                });
              }
            },
            error: (err: any) => {
              this.router.navigate(['/auth/login']);
            },
          });
        }
      }
      return false;
    }
    if (!userData && url.includes('/builder/view-property')) {
      if (
        route.queryParams['project_id'] &&
        route.queryParams['project_id'] != undefined &&
        route.queryParams['id'] &&
        route.queryParams['id'] != undefined &&
        route.queryParams['deviceType'] &&
        route.queryParams['deviceType'] != undefined &&
        route.queryParams['e'] &&
        route.queryParams['e'] != undefined &&
        route.queryParams['p'] &&
        route.queryParams['p'] != undefined
      ) {
        this.project_id = route.queryParams['project_id'];
        this.property_id = route.queryParams['id'];
        this.deviceType = route.queryParams['deviceType'];
        this.email = this.commonSrvc.decryptQueryParams(route.queryParams['e']);
        this.password = this.commonSrvc.decryptQueryParams(
          route.queryParams['p']
        );
        this.authSrvc.userLogin(this.email, this.password).subscribe({
          next: (res: any) => {
            if (res.status == 200) {
              this.authSrvc.setInLocal('currentUser', res.data);
              this.router.navigate(['/builder/view-property/'], {
                queryParams: {
                  project_id: this.project_id,
                  id: this.property_id,
                  deviceType: this.deviceType,
                  e: res.data.encryptEmail,
                  p: res.data.pin,
                },
              });
            }
          },
          error: (err: any) => {
            this.router.navigate(['/auth/login']);
          },
        });
      }
      return false;
    }
    if (!userData && url.includes('/buyer/view-property')) {
      if (
        route.queryParams['project_id'] &&
        route.queryParams['project_id'] != undefined &&
        route.queryParams['id'] &&
        route.queryParams['id'] != undefined &&
        route.queryParams['deviceType'] &&
        route.queryParams['deviceType'] != undefined &&
        route.queryParams['e'] &&
        route.queryParams['e'] != undefined &&
        route.queryParams['p'] &&
        route.queryParams['p'] != undefined
      ) {
        this.project_id = route.queryParams['project_id'];
        this.property_id = route.queryParams['id'];
        this.deviceType = route.queryParams['deviceType'];
        this.email = this.commonSrvc.decryptQueryParams(route.queryParams['e']);
        this.password = this.commonSrvc.decryptQueryParams(
          route.queryParams['p']
        );
        this.authSrvc.userLogin(this.email, this.password).subscribe({
          next: (res: any) => {
            if (res.status == 200) {
              this.authSrvc.setInLocal('currentUser', res.data);
              this.router.navigate(['/buyer/view-property/'], {
                queryParams: {
                  project_id: this.project_id,
                  id: this.property_id,
                  deviceType: this.deviceType,
                  e: res.data.encryptEmail,
                  p: res.data.pin,
                },
              });
            }
          },
          error: (err: any) => {
            this.router.navigate(['/auth/login']);
          },
        });
      }
      return false;
    }
    if (userData && userData.role_id != 2 && url == '/') {
      this.commonSrvc.navigateByRole(userData.role_id);
      return false;
    }
    if (userData && userData.role_id == 2 && url == '/') {
      if (
        userData.deed_status &&
        userData.deed_status.agent_status == 'completed' &&
        userData.deed_status.admin_status == 'completed'
      ) {
        this.commonSrvc.navigateByRole(userData.role_id);
        return false;
      } else {
        this.router.navigate(['/auth/sign-deed']);
        return false;
      }
    }
    if (!userData && url == '/') {
      this.router.navigate(['/']);
      return false;
    } else {
      if (
        route.data['roles'] &&
        route.data['roles'].indexOf(userData.role_id) === -1
      ) {
        this.commonSrvc.navigateByRole(userData.role_id);
        return false;
      }
      return true;
    }
  }
}
