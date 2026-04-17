import { Injectable, EventEmitter, Output } from '@angular/core';
import { Subscription } from 'rxjs/internal/Subscription';
import { BehaviorSubject } from 'rxjs';
import { ChildProductDetails } from '../model/params-model';

@Injectable({
  providedIn: 'root'
})
export class EventEmitterService {
  subFlag: BehaviorSubject<boolean> = new BehaviorSubject(false);
  autoSaveForLater : BehaviorSubject<any> = new BehaviorSubject(null);
  cancelTransaction : BehaviorSubject<any> = new BehaviorSubject(null);
  autoSaveDetails : BehaviorSubject<any> = new BehaviorSubject(null);
  renderSavedValues : BehaviorSubject<any> = new BehaviorSubject(null);
  removeChildView$ : BehaviorSubject<any> = new BehaviorSubject(null);
  childContainerParams$ = new BehaviorSubject<ChildProductDetails>(null);
  editChildContainerEvent$ = new BehaviorSubject<ChildProductDetails>(null);
  renderSavedEnrichValues : BehaviorSubject<any> = new BehaviorSubject(null);
  onSmsFormStatusChange : BehaviorSubject<any> = new BehaviorSubject(false);
  onEmailFormStatusChange : BehaviorSubject<any> = new BehaviorSubject(false);
  invokeOnTabChange = new EventEmitter();
  @Output() submitEvent = new EventEmitter();
  invokeProductComponentSaveFunction = new EventEmitter();
  invokeProductComponentSaveNewFunction = new EventEmitter();
  invokeSaveForLater = new EventEmitter();
  @Output() submitClickedEvent = new EventEmitter();
  @Output() loanCutOffPresent = new EventEmitter();

  subsVar: Subscription;
  subsVarData: Subscription;
  subsPopUpData: Subscription;
  constructor() {
    //eslint : no-empty-function
   }
  // getSubmitEvent() {
  //   this.submitEvent.emit();
  // }

  SubmitClicked(displayConfirmationDialog: boolean){
    this.submitClickedEvent.emit(displayConfirmationDialog);
  }
  emitSubmitEvent() {
    this.submitEvent.emit();
  }
  getSubmitEvent(): any {
    return this.submitEvent;
  }
  onConfirmationSave() {
    this.invokeProductComponentSaveFunction.emit();
  }
  onNewLoanSave() {
    this.invokeProductComponentSaveNewFunction.emit();
  }
  onInvokeOnTabChange(event){
    this.invokeOnTabChange.emit(event);
  }

  loanCutOffEvent(loanCutoff: boolean){
    this.loanCutOffPresent.emit(loanCutoff);
  }
}
