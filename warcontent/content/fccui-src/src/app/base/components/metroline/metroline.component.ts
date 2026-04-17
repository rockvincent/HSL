import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { UtilityService } from '../../../corporate/trade/lc/initiation/services/utility.service';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from '../../../common/services/common.service';
import { MetrolinePrimaryComponent } from '../metroline-primary/metroline-primary.component';
import { FccGlobalConstant } from './../../../common/core/fcc-global-constants';

@Component({
  selector: 'fcc-metroline',
  templateUrl: './metroline.component.html',
  styleUrls: ['./metroline.component.scss']
})
export class MetrolineComponent implements OnInit {

  @Input() nodes: any;
  @Input() steps: any;
  secondLevelNodes: any[] = [];
  dir: string = localStorage.getItem('langDir');
  showNodes: any[] = [];
  displaySecondaryNodes: any[] = [];
  selectedNode: any;
  selectedEvent: any;
  selectedEventStep: any;
  selectedSubEvent: any;
  selectedSubEventStep: any;
  disableBackButton: boolean = true;
  disableForwardButton: boolean = false;
  currentIndex: number;
  clickedNodeIndex: number;
  @Output() closeEvent: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild(MetrolinePrimaryComponent)
  private metrolinePrimaryComponent !: MetrolinePrimaryComponent;
  constructor(protected translate: TranslateService, protected commonService: CommonService, protected fccGlobalConstant: FccGlobalConstant,
    protected utilityService: UtilityService) { }

  ngOnInit(): void {
    this.generateNodes();
    this.commonService.metrolineClicked$.subscribe(message => {
      if(message === 'no') {
        this.metrolinePrimaryComponent.resetNodes();
      }
    });
  }

  ngOnChanges() {
  }

  onMatMiniFabClicked(node) {
    if (node.type === 'EVENT') {
      this.clickedNodeIndex = 1;
      let index = node.index - 1;
      this.showNodes = [];
      if (this.selectedEvent && node.tnxId === this.selectedEvent.tnxId) {
        node.steps = this.selectedEvent.steps;
      }
      const nodesLength = this.nodes.length > 5 ? 5 : this.nodes.length;
      for (let i = index; i < (nodesLength + index); i++) {
        if (this.nodes[i]) {
          this.showNodes.push(this.nodes[i]);
        }
      }
      for (let a = 0; a < this.showNodes.length; a++) {
        if (this.showNodes[a].index === node.index) {
          this.clickedNodeIndex = a;
        }
      }
    }
    if (node.type === 'SUB_EVENT') {
      if (this.selectedEvent && node.tnxId === this.selectedEvent.tnxId) {
        node.steps = this.selectedEvent.steps;
      }
      this.clickedNodeIndex = 1;
      let index = node.index - 1;
      this.displaySecondaryNodes = [];
      const nodesLength = this.secondLevelNodes.length > 5 ? 5 : this.secondLevelNodes.length;
      for (let i = index; i < (nodesLength + index); i++) {
        if (this.secondLevelNodes[i]) {
          this.displaySecondaryNodes.push(this.secondLevelNodes[i]);
        }
      }
      for (let a = 0; a < this.displaySecondaryNodes.length; a++) {
        if (this.displaySecondaryNodes[a].index === node.index) {
          this.clickedNodeIndex = a;
        }
      }
    }
    switch (node.type) {
      case 'EVENT':
        this.selectedEvent = node;
        this.secondLevelNodes = [];
        this.displaySecondaryNodes = [];
        if (this.selectedEvent && this.selectedEvent.bankSteps && this.selectedEvent.bankSteps.length > 0) {
          this.selectedEvent.bankSteps = this.selectedEvent.bankSteps;
        }
        if (this.selectedEvent && this.selectedEvent.subEvents && this.selectedEvent.subEvents.length > 0
          && this.selectedEvent.subEvents[0].type === 'SUB_EVENT') {
          this.selectedEvent.subEvent = this.selectedEvent.subEvents;
          this.secondLevelNodes = this.selectedEvent.subEvent;
          const nodesLength = this.selectedEvent.subEvent.length > 5 ? 5 : this.selectedEvent.subEvent.length;
          for (let i = 0; i < nodesLength; i++) {
            this.displaySecondaryNodes.push(this.secondLevelNodes[i]);
          }
        }
        break;
      case 'EVENT_STEP':
        this.selectedEventStep = node;
        break;
      case 'SUB_EVENT':
        this.selectedSubEvent = node;
        break;
      case 'SUB_EVENT_STEP':
        this.selectedSubEventStep = node;
        break;
      default:
        this.selectedNode = node;
    }
  }

  generateNodes() {
    this.nodes.forEach(data => {
      this.steps.forEach(step => {
        if (step.tnx_id === data.tnxId) {
          data.steps = this.getSteps(step, false);
          if (data.bankSteps && data.bankSteps.length > 0) {
            const bankSteps = this.getSteps(data.bankSteps, true);
            if (bankSteps && bankSteps.length > 0) {
              bankSteps.forEach(bankStep => {
                data.steps.push(bankStep);
              });
              data.steps = this.sortSteps(data.steps);
            }
          }
          if (data.steps) {
            if(!this.commonService.isEmptyValue(data.boReleaseDttm)){
              data.steps.push(this.addBankActionStep(data));
            }

            if (data.tnxStatCode !== '04') {
              data.steps.push(this.addStatus(data));
            }
          }
        }
        if (data.subEvents && data.subEvents.length > 0) {
          data.subEvents.forEach(subEvent => {
            if (step.tnx_id === subEvent.tnxId) {
              subEvent.steps = this.getSteps(step, false);
              if (subEvent.bankSteps && subEvent.bankSteps.length > 0) {
                const bankSteps = this.getSteps(data.bankSteps, true);
                if (bankSteps && bankSteps.length > 0) {
                  bankSteps.forEach(bankStep => {
                    subEvent.steps.push(bankStep);
                  });
                  subEvent.steps = this.sortSteps(subEvent.steps);
                }
              }
              if (subEvent.steps) {
                if(!this.commonService.isEmptyValue(subEvent.boReleaseDttm)){
                  subEvent.steps.push(this.addBankActionStep(subEvent));
                }

                if (subEvent.tnxStatCode !== '04') {
                  subEvent.steps.push(this.addStatus(subEvent));
                }
              }
            }
          });
        }
      });
    });
    this.currentIndex = this.nodes.length > 5 ? this.nodes.length - 5 : 0;
    // const currentIndex = this.nodes.length-5;
    const nodesLength = this.nodes.length > 5 ? 5 : this.nodes.length;
    for (let i = this.currentIndex; i < (nodesLength + this.currentIndex); i++) {
      this.showNodes.push(this.nodes[i]);
    }
  }

  sortSteps(steps) {
    if (steps && steps.length > 0) {
      steps.sort(
        (a, b) => 
           this.commonService.convertDate(a.inpDttm).getTime() - this.commonService.convertDate(b.inpDttm).getTime()
      );
      steps.forEach((step, index) => {
        step.index = index + 1;
      });
      return steps;
    }
  }

  addBankActionStep(data) {
    return {
      author: (this.commonService.isEmptyValue(data.boReleaseUser)) ? '' : `${this.translate.instant('bankUser')}`,
      name: this.getActionLabel(data.tnxStatCode, data.prodStatCode, data.tnxTypeCode, data.subTnxTypeCode),
      inpDttm: (this.commonService.isEmptyValue(data.boReleaseDttm)) ? this.utilityService.transformDateTimeFormat((data.boInpDttm))
        : this.utilityService.transformDateTimeFormat((data.boReleaseDttm)),
      index: data.steps?.length + 1,
      type: "subEventStep",
      icon: (data.prodStatCode === "01") ? "alert_error" : "success_icon",
      styleClass: (data.prodStatCode === "01") ? "error_outline-icon" : "more_horiz-icon",
      actionReqCode: data.actionReqCode,
      showActionReqFlag: this.showActionReqFlag(data.actionReqCode),
      actionReqLabel: `${this.translate.instant('N042_' + data.actionReqCode)}`,
    }
  }

  addStatus(data) {
    return {
      author: '',
      name: this.getActionLabel(data.tnxStatCode, data.prodStatCode),
      inpDttm: '',
      index: data.steps?.length + 1,
      type: "status",
      icon: (data.prodStatCode === "01") ? "alert_error" : "success_icon",
      styleClass: (data.prodStatCode === "01") ? "error_outline-icon" : "more_horiz-icon"
    }
  }

  showActionReqFlag(actionReqCode) {
    if (!this.commonService.isEmptyValue(actionReqCode)) {
      return true;
    }
    return false;
  }

  getActionLabel(tnxStatCode, prodStatCode, tnxTypeCode?, subTnxTypeCode?) {
    if (tnxStatCode !== '04') {
      return `${this.translate.instant('N004_' + tnxStatCode)}`;
    } else {
      if(this.commonService.isNonEmptyValue(tnxTypeCode) && tnxTypeCode === FccGlobalConstant.N002_MESSAGE
    && this.commonService.isNonEmptyValue(subTnxTypeCode) && subTnxTypeCode === FccGlobalConstant.N003_CANCELLATION_REQUEST){
      return `${this.translate.instant('N004_' + tnxStatCode)}`;
    }else{
      return `${this.translate.instant('N005_' + prodStatCode)}`;
    }
    }
  }

  getSteps(item, bankStep) {
    const childArr = [];
    if (bankStep) {
      let index = 1;
      for (const child of item) {
        index = index + 1;
        childArr.push({
          author: `${this.translate.instant('bankUser')}`,
          name: `${this.translate.instant('N015_' + child.subTnxStatCode)}`,
          inpDttm: !this.commonService.isEmptyValue(child.boReleaseDttm)
            ? this.utilityService.transformDateTimeFormat(child.boReleaseDttm)
            : (!this.commonService.isEmptyValue(child.boInpDttm)
            ? this.utilityService.transformDateTimeFormat(child.boInpDttm)
            : this.utilityService.transformDateTimeFormat(child.inpDttm)),
          index: index,
          type: "subEventStep",
          icon: "success_icon",
          styleClass: "more_horiz-icon"
        });
      }
    }
    else if (!bankStep && item.validationSteps && item.validationSteps.length > 0) {
      let index = 0;
      for (const child of item.validationSteps) {
        index = index + 1;
        childArr.push({
          author: child.fullName,
          name: `${this.translate.instant('ACTION_' + child.actionLabel)}`,
          inpDttm: this.utilityService.transformDateTimeFormat((child.date)),
          index: index,
          type: "subEventStep",
          icon: (child.actionLabel === "VALIDATION_STEP_D") ? "return_icon" : "success_icon",
          styleClass: (child.actionLabel === "VALIDATION_STEP_D") ? "error_outline-icon" : "more_horiz-icon"
        });
      }
    }
    return childArr;
  }

  closeMetroline() {
    this.closeEvent.emit(true);
    this.commonService.isMetrolineClicked("no");
    this.metrolinePrimaryComponent.resetNodes();
  }

}
