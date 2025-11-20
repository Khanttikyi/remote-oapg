import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { CommonService } from '../../services';

@Component({
  selector: 'app-agent-properties',
  templateUrl: './agent-properties.component.html',
  styleUrls: ['./agent-properties.component.scss']
})
export class AgentPropertiesComponent {
  @Input() project_id: any;
  @Input() property_category: any;
  @Input() agent_id: any;
  @Input() project_name: any;
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  public LOGO_PATH = environment.PROJECT_LOGO_PATH;
  public BANNER_PATH = environment.PROJECT_BANNER_PATH;
  public PROPERTY_GALLERY_PATH = environment.PROPERTY_GALLERY_PATH;
  properties: any = [];
  checkAll: boolean = false;
  checkedPropertyList: any = [];
  page: number = 1;
  record_per_page: number = 10;
  search: string = '';
  totalItems: any = 0;
  constructor(
    private activeModal: NgbActiveModal,
    public commonSrvc: CommonService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    if (this.agent_id) {
      this.getAgentPropertiesList();
    }
  }

  onCategoryChange(ev: any) {
    this.getAgentPropertiesList();
  }

  searchByText() {
    this.getAgentPropertiesList();
  }

  loadPage(page: number) {
    this.page = page;
    this.getAgentPropertiesList();
  }

  getAgentPropertiesList() {
    this.commonSrvc.getAgentPropertiesList(this.agent_id,this.project_id,this.property_category,this.page, this.record_per_page, encodeURIComponent(this.search)).subscribe({
      next: (res) => {
        if (res.status == 200 && res.data) {
          this.properties = res.data.results;
          this.totalItems = res.data.totalItems;
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  close() {
    this.activeModal.dismiss();
  }

  checkUncheckAll(ev: any) {
    for (var i = 0; i < this.properties.length; i++) {
      this.properties[i].checked = ev.target.checked;
    }
    this.getCheckedItemList();
  }

  isAllSelected(ev: any) {
    this.checkAll = this.properties.every(function (
      item: any
    ) {
      return item.checked == true;
    });
    this.getCheckedItemList();
  }

  getCheckedItemList() {
    if (!this.checkAll) {
      this.checkedPropertyList = [];
    }
    for (var i = 0; i < this.properties.length; i++) {
      if (this.properties[i].checked)
        this.checkedPropertyList.push(this.properties[i].id);
    }
  }

  assignToAgent() {
    this.checkedPropertyList = [...new Set(this.checkedPropertyList)];
    this.activeModal.close(this.checkedPropertyList);
  }
}
