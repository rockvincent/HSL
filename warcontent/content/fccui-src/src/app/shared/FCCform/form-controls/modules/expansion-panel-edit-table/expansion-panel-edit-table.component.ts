import { CommonService } from './../../../../../common/services/common.service';
import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { IDataEmittterModel, IUpdateFccBase } from '../../form-control-resolver/form-control-resolver.model';
import { FCCBase } from './../../../../../base/model/fcc-base';
import { FCCFormGroup, FCCMVFormControl } from './../../../../../base/model/fcc-control.model';
import { amountToLessThanFromError } from 'public_api';

@Component({
  selector: 'fcc-expansion-panel-edit-table',
  templateUrl: './expansion-panel-edit-table.component.html',
  styleUrls: ['./expansion-panel-edit-table.component.scss']
})
export class ExpansionPanelEditTableComponent
extends FCCBase
implements OnInit, AfterViewInit, IUpdateFccBase
{
  @Input() control!: FCCMVFormControl;
  @Input() form!: FCCFormGroup;
  @Input() mode!: string;
  @Input() hostComponentData!: any | null;
  @Output() controlDataEmitter: EventEmitter<IDataEmittterModel> =
    new EventEmitter<IDataEmittterModel>();
  compData = new Map<string, any>();

  constructor(protected commonService : CommonService) {
    super();
  }

  ngOnInit(): void {
    //eslint : no-empty-function
  }
  ngAfterViewInit(): void {
    this.controlDataEmitter.emit({
      control: this.control,
      data: this.compData,
    });
  }
  handleAccordinClose(event, opt) {
    opt.open = false;
  }
  handleAccordinOpen(event, opt) {
    opt.open = true;
  }
    /** The label for the checkbox on the passed row */
    checkboxLabel(rowData): string {
      return `${rowData.selected === 'true' ? 'deselect' : 'select'} row`;
    }

    isGreaterAmt(rowData, col)
    {
      if(col.editable)
        {
          return parseFloat(this.commonService.replaceCurrency(rowData.amount_due)) <
          parseFloat(this.commonService.replaceCurrency(rowData.amt_to_pay));
        } else {
          return false;
        }
    }
  
}
