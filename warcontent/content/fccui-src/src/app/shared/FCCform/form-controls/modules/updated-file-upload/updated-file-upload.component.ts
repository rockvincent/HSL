import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FCCFormGroup, FCCMVFormControl } from '../../../../../base/model/fcc-control.model';
import { IDataEmittterModel, IUpdateFccBase } from '../../form-control-resolver/form-control-resolver.model';
import { FCCBase } from '../../../../../base/model/fcc-base';
@Component({
  selector: 'app-updated-file-upload',
  templateUrl: './updated-file-upload.component.html',
  styleUrls: ['./updated-file-upload.component.scss']
})
export class UpdatedFileUploadComponent extends FCCBase implements OnInit, AfterViewInit, IUpdateFccBase {
  @Input() control!: FCCMVFormControl;
  @Input() form!: FCCFormGroup;
  @Input() mode!: string;
  @Input() hostComponentData!: any | null;
  @Output() controlDataEmitter: EventEmitter<IDataEmittterModel> =
    new EventEmitter<IDataEmittterModel>();
  compData = new Map<string, any>();
  constructor() {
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
}