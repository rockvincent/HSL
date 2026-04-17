import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from '../../services/common.service';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { FccGlobalConstantService } from '../../core/fcc-global-constant.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'fcc-calendar-events-listing',
  templateUrl: './calendar-events-listing.component.html',
  styleUrls: ['./calendar-events-listing.component.scss']
})
export class CalendarEventsListingComponent implements OnInit {

  inputParams: any = {};
  contextPath: string;
  selectedDay: string;
  langDir: string = localStorage.getItem('langDir');

  constructor(protected activatedRoute: ActivatedRoute, protected commonService: CommonService,
    protected fccGlobalConstantService: FccGlobalConstantService, protected router: Router,
    public datePipe: DatePipe) { }

  ngOnInit(): void {
    this.contextPath = this.commonService.getContextPath();
    if (this.commonService.getQueryParameters()) {
      this.commonService.getQueryParameters().delete(FccGlobalConstant.CATEGORY);
    }
    this.selectedDay = this.datePipe.transform(new Date(), FccGlobalConstant.DATE_FORMAT_1);
    this.activatedRoute.queryParams.subscribe(params => {
      this.inputParams = params;
    });
  }

  navigateToMilestoneView() {
    let milestoneViewUrl = '';
    //http://localhost:8083/portal/screen/FullEventsScreen?operation=LIST_FEATURES&option=MILESTONES&date=202308
    if (this.commonService.isnonEMptyString(this.contextPath)) {
      milestoneViewUrl = this.contextPath;
    }
    milestoneViewUrl += this.fccGlobalConstantService.servletName + '/' + FccGlobalConstant.calendarMilestoneViewUrl;
    milestoneViewUrl = "http://localhost:8083/portal/screen/FullEventsScreen?operation=LIST_FEATURES&option=MILESTONES&date=";
    const eventDate = this.selectedDay.split('/')[2] + this.selectedDay.split('/')[1] + this.selectedDay.split('/')[0];
    milestoneViewUrl += eventDate;
    this.router.navigate([]).then(() => { window.open(milestoneViewUrl, '_self'); });
 }
}
