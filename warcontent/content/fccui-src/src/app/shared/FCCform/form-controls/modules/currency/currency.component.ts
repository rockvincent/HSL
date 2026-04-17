import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { FCCBase } from './../../../../../base/model/fcc-base';
import {
  FCCFormGroup,
  FCCMVFormControl,
} from './../../../../../base/model/fcc-control.model';
import {
  IDataEmittterModel,
  IUpdateFccBase,
} from '../../form-control-resolver/form-control-resolver.model';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import { CommonService } from '../../../../../common/services/common.service';


@Component({
  selector: 'fcc-currency',
  templateUrl: './currency.component.html',
  styleUrls: ['./currency.component.scss'],
})
export class CurrencyComponent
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

  constructor(protected commonService: CommonService) {
    super();
  }
  ngAfterViewInit(): void {
    this.controlDataEmitter.emit({
      control: this.control,
      data: this.compData,
    });
  }

  parentEvent(evt,key){
    const eventType = evt?.type;
    if(eventType === 'blur'){
      const amt = this.form?.get(key);
      if(amt && amt?.value && amt?.value.trim() !== '' && amt?.value.includes(FccGlobalConstant.DOT) 
        && this.commonService.getGroupSeparator() !== FccGlobalConstant.DOT){
      const val = amt?.value?.replaceAll(FccGlobalConstant.DOT, this.commonService.getDecimalSeparator());
      this.form.get(key).setValue(val);
      }
    }
  }

  ngOnInit(): void {
    //eslint : no-empty-function
  }
}
