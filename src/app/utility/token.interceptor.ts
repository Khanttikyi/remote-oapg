import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
  HttpResponse,
} from '@angular/common/http';
import { catchError, tap, map, finalize, takeUntil } from 'rxjs/operators';
import { Router } from '@angular/router';
import { Observable, Subject, throwError } from 'rxjs';
import { JwtHelperService } from '@auth0/angular-jwt';
import { CommonService, UtilService } from '../shared/services';
import { SpinnerShowHideBlurService } from '../shared/services/spinner-show-hide-blur.service';
import { AuthService } from '../core/services/auth.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from '../shared/services/notification.service';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {
  private excludedUrls: string[] = [
    '/project/projectMaster',
    '/property/master',
    '/project/list',
    '/project/details',
    '/checkAccessPinGenPage',
    '/property',
    '/user',
    '/builder-agent',
    '/list-agent',
    '/property-by-project',
    '/assign-property-agent',
    '/agent-detail',
    '/agent-builder-list',
    '/pending-request',
    '/accept-reject',
    '/getPropertyDetailAgent',
    '/getUnAssignedAgent',
    '/property-regular-update/list',
    '/entity?id=',
    '/entity/all',
    '/get-property',
    '/agent-deed-status',
    '/agent/buyer-leads',
    '/agent/buyer-leads/project-list',
    '/lawyer/lawyer-seller-list',
    '/builder/builder-lawyer',
    '/builder/list-lawyer',
    '/lawyer/trusted-lawyer',
    '/builder/invite-lawyer',
    '/builder/assign-property-lawyer',
    '/builder/request-to-contact-lawyer',
    '/user-detail',
    '/lawyer/pending-request',
    '/lawyer/accept-reject',
    '/getPropertyDetailLawyer',
    '/buyer/buyer-lawyer',
    '/buyer/list-lawyer',
    '/buyer/trusted-lawyer',
    '/buyer/invite-lawyer',
    '/buyer/assign-property-lawyer',
    '/buyer/request-to-contact-lawyer',
    '/lawyer/lawyer-buyer-list',
    '/buyer/buyer-broker',
    '/buyer/list-broker',
    '/buyer/trusted-broker',
    '/buyer/invite-broker',
    '/buyer/assign-property-broker',
    '/buyer/request-to-contact-broker',
    '/getPropertyDetailBroker',
    '/buyer/applied-finance-list',
    '/apply-for-finance-docuement-list',
    '/buyer/list-finance-document',
    '/buyer/finance-document-comments',
    '/buyer/finance-document-reply',
    '/broker/finance-document-list',
    '/broker/finance-document-comments',
    '/broker/finance-document-reply',
    '/agent/applied-finance-list',
    '/getPropertyDetailBuyer',
    '/broker/applied-finance-list',
    '/builder/builder-broker',
    '/builder/list-broker',
    '/builder/trusted-broker',
    '/property-by-project-broker',
    '/lawyer/all-property',
    '/lawyer/pending-property',
    '/lawyer/project-details',
    '/lawyer/property-accept-reject',
    '/broker/broker-seller-list',
    '/broker/pending-request',
    '/broker/accept-reject',
    '/broker/broker-buyer-list',
    '/buyer/agent-list',
    '/buyer/assign-property-agent',
    '/buyer/update-deal',
    '/agent/agent-builder-list',
    '/agent/pending-request',
    '/agent/accept-reject',
    '/agent/buyer?property_id=',
    '/builder/view-eoi?property_id=',
    '/lawyer/view-eoi?property_id=',
    '/broker/view-eoi?property_id=',
    '/get-property-agent',
    '/broker/all-property',
    '/broker/pending-property',
    '/project-list-to-assign',
    '/property-list-assign-to-agent',
    '/property-list-assign-to-lawyer',
    '/getUnAssignedLawyer',
    '/getUnAssignedBroker',
    '/common/lawyer-detail',
    '/common/broker-detail',
    '/lawyer/project-list',
    '/broker/project-list',
    '/broker/project-details',
    '/add-lawyer-into-deal',
    '/property-status-list',
    '/common/dashboard-summary',
    '/common/dashboard-property-list',
    '/builder/builder-customers',
    '/builder/actionable-eois',
    '/builder/sub-user',
    '/favorite-property',
    '/home-loans',
    '/lawyers',
    '/sellers',
    '/agents',
    '/clients',
    '/analytics',
    '/buyer/agent-property-list',
    '/agent-property-list',
    '/buyer/realestate-agent-list',
    '/buyer/favorite-property',
    '/buyer/viewed-property',
    '/get-similar-property',
    '/get-purchased-property',
    '/new-lawyers',
    '/new-brokers',
    '/documents-list',
    '/uploaded-documents-list',
    '/property-list-of-expired-from6-sales',
    '/update-notification-config',
    '/unsubscribe-notification',
    '/common/notifications-count',
    '/common/notifications',
    '/common/list-review-ratings',
    '/common/list-user-review-ratings',
    '/builder/property-contract-form',
    '/common/project-filter',
    '/get-applied-property',
    '/review-rating-list',
    '/guest-user/broker-details',
    '/guest-user/lawyer-details',
    '/common/follow-ups',
    '/common/calendar',
    '/property-filter',
    '/participants-list',
    '/timezones',
    '/common/previous-meetings',
    '/common/upcoming-meetings',
    '/common/notes',
    '/admin/get-account-status-list',
  ];
  helper: any = new JwtHelperService();
  private ongoingRequests = 0;
  loginUserDetails: any;
  private cancelRequests$ = new Subject<void>();
  constructor(
    private router: Router,
    private commonService: CommonService,
    private notificationService: NotificationService,
    public util: UtilService,
    public isSpinnerTransparent: SpinnerShowHideBlurService,
    private authSrvc: AuthService,
    private modalService: NgbModal
  ) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    this.showSpinnerIfNeeded(request);

    request = this.addAuthorizationHeader(request);
    if (!request.headers.has('NO-AUTH')) {
    request = this.setDefaultHeaders(request);
    }

    return next.handle(request).pipe(
      takeUntil(this.cancelRequests$),
      tap({
        next: event => this.handleSuccess(event, request),
        error: error => this.handleError(error)
      }),
      finalize(() => this.finalizeRequest())
    );
  }

  private showSpinnerIfNeeded(request: HttpRequest<any>): void {
    if (!this.isNotIncludeFavorite(request.url) && this.ongoingRequests === 0) {
      this.util.showSpinner();
    }
    this.ongoingRequests++;
  }

  private addAuthorizationHeader(request: HttpRequest<any>): HttpRequest<any> {
    const currentUser = this.authSrvc.getFromLocal('currentUser');
    const token = currentUser?.jwtToken || '';
    if (request.headers.has('NO-SPINNER')) {
      this.isSpinnerTransparent.isSpinnerTransparent.next(true);
    }
    if (token && !request.headers.has('NO-AUTH')) {
      return request.clone({
        headers: request.headers.set('Authorization', `${token}`)
      });
    }
    return request;
  }

  private setDefaultHeaders(request: HttpRequest<any>): HttpRequest<any> {
    let headers = request.headers
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');
    return request.clone({ headers });
  }


  private isExcludedUrl(url: string): boolean {
    return this.excludedUrls.some((excludedUrl) => url.includes(excludedUrl));
  }

  private isNotIncludeFavorite(url: string): boolean {
    return url.includes('/favorite-property');
  }

  private handleSuccess(event: HttpEvent<any>, request: HttpRequest<any>): void {
    if (!this.isExcludedUrl(request.url)) {
      this.util.clearToastr();
      if (!this.isSpecialCase(request.url)) {
        if(event.type)
        this.util.showSuccessInterceptor(event);
      }
    }
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    this.util.clearToastr();
    if ([401, 403].includes(error.status) && this.router.url !== '/auth/login') {
      this.cancelRequests$.next();
      this.ongoingRequests = 0;
      this.modalService.dismissAll();
      this.commonService.logout();
    }
    this.util.showError(error.error.message || 'An error occurred');
    return throwError(() => error);
  }

  private finalizeRequest(): void {
    this.ongoingRequests--;
    if (this.ongoingRequests === 0) {
      this.isSpinnerTransparent.isSpinnerTransparent.next(false);
      this.util.hideSpinner();
    }
  }

  private isSpecialCase(url: string): boolean {
    const currentUser = this.authSrvc.getFromLocal('currentUser');
    return (url.includes('/builder/invite-agent') || url.includes('/builder/assign-property-agent')) &&
           currentUser?.role_id === 2;
  }
}
