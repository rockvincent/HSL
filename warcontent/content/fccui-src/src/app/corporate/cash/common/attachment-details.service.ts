import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { EventEmitterService } from './../../../common/services/event-emitter-service';
import { ProductValidator } from './../../common/validator/productValidator';
import { ProductStateService } from './../../trade/lc/common/services/product-state.service';
import { Subject } from 'rxjs/internal/Subject';
import { Subscription } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AttachmentDetailsService implements ProductValidator{
  tnxTypeCode: any;
  public onBrowseButtonClick = new Subject<boolean>();
  public onAutoUploadHandler = new Subject<any>();
  public onDownloadIconClick = new Subject<any>();
  public onTrashIconClick = new Subject<any>();
  public attachmentSubscriptions : Map<string, Subscription> = new Map();

  constructor(protected eventEmitterService: EventEmitterService,
              protected productStateService: ProductStateService,
              protected translateService: TranslateService) { }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  beforeSaveValidation(form?: any): boolean {
    return true;
  }

  /**
   * Invoked before submit
   */
  beforeSubmitValidation(): boolean {
    const isValid = this.validate();
    this.eventEmitterService.subFlag.next(isValid);
    return true;
  }

  validate() {
    const isValid = true;
    return isValid;
  }
}

