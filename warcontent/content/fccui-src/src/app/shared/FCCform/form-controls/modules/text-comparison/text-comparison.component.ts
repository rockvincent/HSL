import {
  AfterViewInit,
  Component,
  EventEmitter,
  Output,
  Input,
  OnInit,
} from '@angular/core';
import { FCCBase } from './../../../../../base/model/fcc-base';
import {
  FCCMVFormControl,
  FCCFormGroup,
  FCCFormControl,
} from './../../../../../base/model/fcc-control.model';

import {
  IDataEmittterModel,
  IUpdateFccBase,
} from '../../form-control-resolver/form-control-resolver.model';

@Component({
  selector: 'fcc-text-comparison',
  templateUrl: './text-comparison.component.html',
  styleUrls: ['./text-comparison.component.scss']
})
export class TextComparisonComponent
  extends FCCBase
implements OnInit, AfterViewInit, IUpdateFccBase {
  @Input() control!: FCCMVFormControl;
  @Input() form!: FCCFormGroup;
  @Input() mode!: string;
  @Input() hostComponentData!: any | null;
  @Output() controlDataEmitter: EventEmitter<IDataEmittterModel> =
    new EventEmitter<IDataEmittterModel>();
  compData = new Map<string, any>();
  module: any;
  newForm: FCCFormGroup;
  constructor() {
    super();
    this.module = '';
  }

  ngOnInit(): void {
    //eslint : no-empty-function
    if (this.control.value instanceof FCCFormControl) {
      this.newForm = new FCCFormGroup({});
      this.newForm.addControl(this.control.key, this.control.value);
    }
  }

  ngAfterViewInit(): void {
    this.controlDataEmitter.emit({
      control: this.control,
      data: this.compData,
    });
  }

  isString(val): boolean { return typeof val === 'string'; }
  isFccControl(val): boolean {
    if(val instanceof FCCFormControl){
      return true;
    }
    return false;
  }
}
