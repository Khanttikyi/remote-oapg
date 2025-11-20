import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';
import { PropertyService } from '../../services/property.service';

@Component({
  selector: 'app-all-documents',
  templateUrl: './all-documents.component.html',
  styleUrls: ['./all-documents.component.scss'],
})
export class AllDocumentsComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public PROJECT_LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public MEDIA_URL_DOCUMENT = environment.MEDIA_BUCKET_DOCUMENT;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  public PROPERTY_DOCUMENT_PATH = environment.PROPERTY_DOCUMENT_PATH;
  public VALUTION_PATH = environment.VALUATION;
  public APPRAISAL_PATH = environment.APPRAISAL;
  public PROPERTY_REGULAR_UPDATE_PATH =
    environment.PROPERTY_REGULAR_UPDATE_PATH;
  public MEDIA_BUCKET_DOCUSIGN = environment.MEDIA_BUCKET_DOCUSIGN;
  public DOCUSIGN_CONTRACT_SALES = environment.DOCUSIGN_CONTRACT_SALES;
  public DOCUSIGN_FORM6_CONTRACT_SALES =
    environment.DOCUSIGN_FORM6_CONTRACT_SALES;
  public DOCUSIGN_FORM6_CONTRACT_AGENT =
    environment.DOCUSIGN_FORM6_CONTRACT_AGENT;
  public BUYER_EOI = environment.BUYER_EOI;
  public BUYER_SELLER_CONTRACT_RESIDENTIAL =
    environment.BUYER_SELLER_CONTRACT_RESIDENTIAL;
  public BUYER_SELLER_CONTRACT_COMMERCIAL =
    environment.BUYER_SELLER_CONTRACT_COMMERCIAL;
  public FINANCE_DOCUMENT = environment.FINANCE_DOCUMENT;
  public PROPERTY_TITLE_SEARCH = environment.PROPERTY_TITLE_SEARCH;
  public DEPOSIT_RECEIPT = environment.DEPOSIT_RECEIPT;
  public BUYER_IDENTITY_DOC = environment.BUYER_IDENTITY_DOC;
  property_id: any = '';
  documents: any;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private propertyService: PropertyService,
    public commonSrvc:CommonService
  ) {
    this.route.paramMap.subscribe((params) => {
      // Retrieve the value of property_id from the paramMap
      this.property_id = params.get('property_id');
      this.getAllDocuments();
    });
  }

  ngOnInit() {}

  getAllDocuments() {
    this.propertyService.getAllPropertyDocs(this.property_id).subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          this.documents = res.data;
        }
      },
      error: (error: any) => {
        console.log('Error retrieving documents:', error);
      },
    });
  }

  handleFileNotFound(event: MouseEvent, type: string, fileName: string = '') {
    const fileUrl = this.getFileUrl(type, fileName);
    const request = new XMLHttpRequest();
    request.open('HEAD', fileUrl, false);
    request.send();

    if (request.status === 404 || request.status === 403) {
      this.router.navigate(['/file-not-found']);
      event.preventDefault();
    }
  }

  getFileUrl(type: string, fileName: string): string {
    switch (type) {
      case 'tv':
      case '3dtv':
      case 'fp':
      case 'el':
      case 'property_doc':
        return this.MEDIA_URL_DOCUMENT + this.PROPERTY_DOCUMENT_PATH + fileName;
      case 'sales':
        return this.MEDIA_BUCKET_DOCUSIGN + this.DOCUSIGN_CONTRACT_SALES + fileName;
      case 'form6':
        return this.MEDIA_BUCKET_DOCUSIGN + this.DOCUSIGN_FORM6_CONTRACT_SALES + fileName;
      case 'agform6':
        return this.MEDIA_BUCKET_DOCUSIGN + this.DOCUSIGN_FORM6_CONTRACT_AGENT + fileName;
      case 'eoi':
        return this.MEDIA_BUCKET_DOCUSIGN + this.BUYER_EOI + fileName;
      case 'title_search':
        return this.MEDIA_URL + this.PROPERTY_DOCUMENT_PATH + this.PROPERTY_TITLE_SEARCH + fileName;
      case 'appraisal':
        return this.MEDIA_URL_DOCUMENT + this.PROPERTY_DOCUMENT_PATH + this.APPRAISAL_PATH + fileName;
      case 'valution':
        return this.MEDIA_URL_DOCUMENT + this.PROPERTY_DOCUMENT_PATH + this.VALUTION_PATH + fileName;
      case 'finance':
        return this.MEDIA_URL_DOCUMENT + this.FINANCE_DOCUMENT + fileName;
      case 'receipt':
        return this.MEDIA_URL_DOCUMENT + this.DEPOSIT_RECEIPT + fileName;
      case 'identity':
        return this.MEDIA_URL + this.USER_IMAGE_PATH + this.BUYER_IDENTITY_DOC + fileName;
      case 'contract':
        return this.MEDIA_URL_DOCUMENT +
          (this.documents.property_category == 1
            ? this.BUYER_SELLER_CONTRACT_RESIDENTIAL
            : this.BUYER_SELLER_CONTRACT_COMMERCIAL) + fileName;
      default:
        return '';
    }
  }

  checkTrue(category: any) {
    if (category === 1) {
      return !!this.documents?.residential_contract?.contract_file;
    } else if (category === 2) {
      return !!this.documents?.commercial_contract?.contract_file;
    } else {
      return false;
    }
  }

  checkFalse(category: any) {
    if (category === 1) {
      return !this.documents?.residential_contract;
    } else if (category === 2) {
      return !this.documents?.commercial_contract;
    } else {
      return true;
    }
  }

}
