import { Component,Input,OnInit } from '@angular/core';
import { OPEN_CLOSE_ANIMATION } from './../../../model/animation';
import { GlobalDashboardComponent } from './../../../components/global-dashboard/global-dashboard.component';
import { HideShowDeleteWidgetsService } from './../../../services/hide-show-delete-widgets.service';
import { CommonService } from './../../../services/common.service';
import { FccGlobalConstant } from './../../../core/fcc-global-constants';
import { TranslateService } from '@ngx-translate/core';
import { FccGlobalConstantService } from '../../../core/fcc-global-constant.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-report-detail',
  templateUrl: './report-detail.component.html',
  styleUrls: ['./report-detail.component.scss'],
  animations: [OPEN_CLOSE_ANIMATION]
})
export class ReportDetailComponent implements OnInit{
  hideShowCard;
  checkCustomise;
  classCheck: any;
  searchRow = [];
  slicedList = [];
  numberOfRows = 0;
  hasReportAccess: boolean;
  contextPath: string;
  allReportsUrl = '';
  reportUrl = '';
  @Input() widgetDetails: any;
  langDir: string = localStorage.getItem('langDir');

  constructor(protected globalDashboardComponent: GlobalDashboardComponent,
    protected translateService: TranslateService,
    protected hideShow:HideShowDeleteWidgetsService,protected commonService:CommonService,protected router: Router,
    protected fccGlobalConstantService: FccGlobalConstantService) { }

  ngOnInit(): void {
    this.contextPath = this.commonService.getContextPath();
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.numberOfRows = response.rowsInReportWidgetDefault;
      }
    });
    this.getSelectedReports();
    this.hideShow.customiseSubject.subscribe(data => {
      this.checkCustomise = data;
    });
    this.commonService.dashboardOptionsSubject.subscribe(data => {
      this.classCheck = data;
    });
    this.commonService.closeReportDialog$.subscribe(data=>{
      if(data){
        this.getSelectedReports();
      }
    });
  }
  getSelectedReports() {
    this.hideShow.fetchReportDetails().subscribe(
      response => {
        if(response.body.reportDetailsList.length === 0){
          this.hasReportAccess = false;
        } else {
          this.hasReportAccess = true;
        }
        if(response && response.body && response.body.reportDetailsList && response.body.reportDetailsList.length > 0){
          if (this.numberOfRows && response.body.reportDetailsList.length > this.numberOfRows){
            this.slicedList = response.body.reportDetailsList.slice(0, this.numberOfRows);
          } else {
            this.slicedList = response.body.reportDetailsList;
          }
          this.slicedList.forEach(data=>{
            this.commonService.reportListData.push(data.reportId);
          });
        }
      }
    );
  }
  getAllReports() {
    this.commonService.openReportDialog$.next(true);
  }
deleteCards() {//Used for card removal
    this.hideShow.reportDetailCardHideShow.next(true);
    this.hideShow.reportDetailCardHideShow.subscribe(
      res => {
        this.hideShowCard = res;
      }
    );
    setTimeout(() => {
      this.hideShow.getSmallWidgetActions(JSON.parse(this.widgetDetails).widgetName,
        JSON.parse(this.widgetDetails).widgetPosition);
        this.globalDashboardComponent.deleteCardLayout(JSON.parse(this.widgetDetails).widgetName);
      } , FccGlobalConstant.DELETE_TIMER_INTERVAL);
  }
  ngOnDestroy() {
    this.hideShow.reportDetailCardHideShow.next(false);
  }

  onClickViewAllReports() {
    if (this.commonService.isnonEMptyString(this.contextPath)) {
      this.allReportsUrl = this.contextPath;
  }
  this.allReportsUrl += this.fccGlobalConstantService.servletName + '/' + FccGlobalConstant.allReportsUrl;
  this.router.navigate([]).then(() => { window.open(this.allReportsUrl , '_self'); });
  }

  onRowClick(data: any) {
    const reportId = data.reportId;
    const reportDescription = data.reportDescription;
    if (this.commonService.isnonEMptyString(this.contextPath)) {
      this.reportUrl = this.contextPath;
    }
    this.reportUrl += this.fccGlobalConstantService.servletName + '/' +
    FccGlobalConstant.reportExecutionScreen + reportId + '&operation=' + FccGlobalConstant.REPORT_EXECUTE;
    this.router.navigate([]).then(() => { window.open( this.reportUrl , '_self'); });
  }

  setDirections() {
    if (this.langDir === 'rtl') {
      return 'left';
    } else {
      return 'right';
    }
  }

}
