import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { DynamicDialogConfig } from 'primeng';
import { FCCBase } from '../../../../../base/model/fcc-base';
import { FCCFormGroup } from '../../../../../base/model/fcc-control.model';
import { FormControlService } from '../../../../trade/lc/initiation/services/form-control.service';
import { UtilityService } from '../../../../trade/lc/initiation/services/utility.service';
import { CommonService } from '../../../../../common/services/common.service';
import { FormModelService } from '../../../../../common/services/form-model.service';
import { ListDefService } from '../../../../../common/services/listdef.service';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import { HOST_COMPONENT } from '../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';

@Component({
    templateUrl: './repayment-schedule-popup.component.html',
    styleUrls: ['./repayment-schedule-popup.component.scss'],
    providers: [{ provide: HOST_COMPONENT, useExisting: RepaymentSchedulePopupComponent }]
})
export class RepaymentSchedulePopupComponent extends FCCBase implements OnInit {
    boRefID;
    loanCCY;
    filterParams: any;
    interestDetails: any[] = Array(6).fill({});
    repaymentScheduleDetailsXml: string;
    showSpinner = false;
    hasInterestAmt : boolean = false;
    tableColumns = [];
    form: FCCFormGroup;
    module = '';
    public tableName = 'repaymentSchedule';
    constructor(
        protected listService: ListDefService,
        protected dynamicDialogConfig: DynamicDialogConfig,
        protected translate: TranslateService,
        protected formModelService: FormModelService,
        protected formControlService: FormControlService,
        protected utilityService: UtilityService,
        protected commonService: CommonService
    ) {
        super();
    }

    ngOnInit() {
        this.boRefID = this.dynamicDialogConfig.data.boRefId;
        this.loanCCY = this.dynamicDialogConfig.data.loanCCY;
        this.initializeFormGroup();
        this.getRepaymentSchedule();
        this.commonService.addTitleBarCloseButtonAccessibilityControl();
    }

    initializeFormGroup() {
        this.formModelService.getSubSectionModelAPI().subscribe((model) => {
            const dialogModel = model[FccGlobalConstant.REPAYMENT_SCHEDULE_MODEL];
            this.form = this.formControlService.getFormControls(dialogModel);
        });
    }

    getRepaymentSchedule(): void {
        this.repaymentScheduleDetailsXml = 'loan/listdef/customer/LN/inquiryLNRepaymentCycleInfo';

        const filterValues = {};
        const boRefIdKey = 'borefid';
        filterValues[boRefIdKey] = this.boRefID;
        const loanCcykey = 'loan_ccy';
        filterValues[loanCcykey] = this.loanCCY;
        this.filterParams = JSON.stringify(filterValues);
        const paginatorParams = {};
        this.listService.getTableData(this.repaymentScheduleDetailsXml, this.filterParams, JSON.stringify(paginatorParams))
            .subscribe(result => {
                if(result && result.rowDetails){
                    const tmpdata = result.rowDetails.map((ele) => ele.index);
                    tmpdata.map( ( el , index ) => {
                      el.map( e => {
                        if (index === 0) {
                          if (e.name === FccGlobalConstant.REPAYTYPE) {
                            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.REPAYTYPE),
                                this.translate.instant(this.commonService.decodeHtml(e.value)), {});
                          }
                          if (e.name === FccGlobalConstant.REPAYFREQUENCY) {
                            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.REPAYFREQUENCY),
                                this.translate.instant(e.value), {});
                          }
                          if (e.name === FccGlobalConstant.OUTSTANDING_AMOUNT) {
                            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.OUTSTANDING_AMOUNT),
                                this.translate.instant(e.value), {});
                          }
                          if (e.name === FccGlobalConstant.REPAYCURRENCY) {
                            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.REPAYCURRENCY),
                                this.translate.instant(e.value), {});
                          }
                          if (e.name === FccGlobalConstant.HAS_INTEREST) {
                            this.hasInterestAmt = e.value === 'true' ? true : false;
                          }
                        }
                      });
                    });
                
                  }
                  this.populateTableData(result.rowDetails);
                  
            });
    }

    populateTableData(tableData): void {
        const repaymentScheduleData = [];
        tableData.forEach(element => {
            const objMap: any = {};
            element.index.forEach((ele: any) => {
                objMap[ele.name] = this.commonService.decodeHtml(ele.value);
            });
            repaymentScheduleData.push(objMap);
        });

        if(this.hasInterestAmt) {
          this.patchFieldParameters(this.form.get('repaymentSchedule'), { columns: this.getColumnsForInterest() });
        } else {
          this.patchFieldParameters(this.form.get('repaymentSchedule'), { columns: this.getColumns() });
        }
        this.form.get('repaymentSchedule')[FccGlobalConstant.PARAMS].hideActionColumn = true;
        this.patchFieldParameters(this.form.get('repaymentSchedule'), { data: repaymentScheduleData });
        this.patchFieldParameters(this.form.get('repaymentSchedule'), { hasData: true });
    }

    getColumns() {
        this.tableColumns = [
                  {
                    field: 'itemNo',
                    header: `${this.translate.instant('itemNo')}`,
                    width: '6%'
                  },
                  {
                    field: 'dueDate',
                    header: `${this.translate.instant('dueDate')}`,
                    direction: 'left',
                    width: '6%'
                  },
                  {
                    field: 'principleAmt',
                    header: `${this.translate.instant('principleAmt')}`,
                    direction: 'right',
                    width: '10%'
                  },
                  {
                    field: 'unpaidPrincipleAmt',
                    header: `${this.translate.instant('unpaidPrincipleAmt')}`,
                    direction: 'right',
                    width: '10%'
                  },
                  {
                    field: 'remainingAmt',
                    header: `${this.translate.instant('remainingAmt')}`,
                    direction: 'right',
                    width: '10%'
                  }];
        return this.tableColumns;
      }

      getColumnsForInterest() {
        this.tableColumns = [
                  {
                    field: 'itemNo',
                    header: `${this.translate.instant('itemNo')}`,
                    width: '6%'
                  },
                  {
                    field: 'dueDate',
                    header: `${this.translate.instant('dueDate')}`,
                    direction: 'left',
                    width: '6%'
                  },
                  {
                    field: 'paymentAmt',
                    header: `${this.translate.instant('payment')}`,
                    width: '10%',
                    direction: 'right'
                  },
                  {
                    field: 'interestAmt',
                    header: `${this.translate.instant('interest')}`,
                    width: '10%',
                    direction: 'right'
                  },
                  {
                    field: 'principleAmt',
                    header: `${this.translate.instant('principleAmt')}`,
                    direction: 'right',
                    width: '10%'
                  },
                  {
                    field: 'unpaidInterestAmt',
                    header: `${this.translate.instant('unpaidInterestAmt')}`,
                    direction: 'right',
                    width: '10%'
                  },
                  {
                    field: 'unpaidPrincipleAmt',
                    header: `${this.translate.instant('unpaidPrincipleAmt')}`,
                    direction: 'right',
                    width: '10%'
                  },
                  {
                    field: 'remainingAmt',
                    header: `${this.translate.instant('remainingAmt')}`,
                    direction: 'right',
                    width: '10%'
                  }];
        return this.tableColumns;
      }

}
