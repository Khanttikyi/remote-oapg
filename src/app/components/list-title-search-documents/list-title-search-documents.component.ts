import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService, UtilService } from 'src/app/shared/services';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { catchError, forkJoin, of } from 'rxjs';
@Component({
  selector: 'app-list-title-search-documents',
  templateUrl: './list-title-search-documents.component.html',
  styleUrls: ['./list-title-search-documents.component.scss'],
})
export class ListTitleSearchDocumentsComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public PROPERTY_DOCUMENT_PATH = environment.PROPERTY_DOCUMENT_PATH;
  public PROPERTY_TITLE_SEARCH = environment.PROPERTY_TITLE_SEARCH;
  title_search_documents: any = [];
  property_id: any;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public commonSrvc: CommonService,
    private util: UtilService,
    private notificatinSrvc: NotificationService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.property_id = params['property_id'];
      forkJoin([
        this.commonSrvc.getTitleSearchDocs(this.property_id),
        this.commonSrvc.getNotificationCount(),
      ])
        .pipe(
          catchError((error) => {
            // Handle error, e.g., hide loader
            console.error('Error in one of the requests:', error);
            // You can return an observable here, like throwError() to propagate the error
            this.util.hideSpinner();
            return of([]);
          })
        )
        .subscribe(([titleSearchRes, notificationRes]) => {
          if (titleSearchRes.status == 200 && titleSearchRes.data) {
            this.title_search_documents = titleSearchRes.data || [];
          }
          if (notificationRes && notificationRes.status == 200) {
            this.notificatinSrvc.setNotificationCount(
              notificationRes.data
            );
          }
        });
    });
    
  }

  getTitleSearchDocuments() {
    this.commonSrvc.getTitleSearchDocs(this.property_id).subscribe({
      next: (res: any) => {
        if (res.status == 200 && res.data) {
          this.title_search_documents = res.data || [];
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  handleFileNotFound(event: MouseEvent, fileName: string = '') {
    let fileUrl: any;
      fileUrl =
        this.MEDIA_URL +
        this.PROPERTY_DOCUMENT_PATH +
        this.PROPERTY_TITLE_SEARCH +
        fileName;

    const request = new XMLHttpRequest();
    request.open('HEAD', fileUrl, false);
    request.send();

    if (request.status === 404 || request.status === 403) {
      // window.location.href = 'file_not_found.html';
      this.router.navigate(['/file-not-found']);
      event.preventDefault(); // Prevent the default link behavior
    }
  }

}
