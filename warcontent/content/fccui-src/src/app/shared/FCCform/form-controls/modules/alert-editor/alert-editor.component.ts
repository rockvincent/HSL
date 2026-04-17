import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';
import { AngularEditorComponent, AngularEditorConfig } from '@kolkov/angular-editor';
import {
  IDataEmittterModel,
  IUpdateFccBase,
} from '../../form-control-resolver/form-control-resolver.model';
import { FCCBase } from '../../../../../base/model/fcc-base';
import {
  FCCFormGroup,
  FCCMVFormControl,
} from '../../../../../base/model/fcc-control.model';
import { CommonService } from '../../../../../common/services/common.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'fcc-alert-editor',
  templateUrl: './alert-editor.component.html',
  styleUrls: ['./alert-editor.component.scss'],
})
export class AlertEditorComponent
  extends FCCBase
  implements OnInit, AfterViewInit, IUpdateFccBase
{
  @Input() control!: FCCMVFormControl;
  @Input() form!: FCCFormGroup;
  @Input() mode!: string;
  @Input() langCode!: string;
  @Input() hostComponentData!: any | null;
  @ViewChild(AngularEditorComponent) editor: AngularEditorComponent;
  @Output() controlDataEmitter: EventEmitter<IDataEmittterModel> =
    new EventEmitter<IDataEmittterModel>();
  compData = new Map<string, any>();
 editorConfig: AngularEditorConfig ;
 editorError;
 savedSelection: Range | null;
 selectedText: string;
 options: any[] = [];
 filteredOptions: any[] = [];
 alertInfoMsg: string;
 dir: string = localStorage.getItem('langDir');
  constructor(protected commonService: CommonService, protected translateService: TranslateService) {
    super();
  }

  onChange(event, key, parentKey, component){
    const eventData = {
      event: event.option,
      key: key,
      parentKey: parentKey,
      component: component
    };
    this.onEditoraddFieldEventRaised(event.option, key,parentKey, this.langCode);
    this.commonService.addFieldSelectEvent.next(eventData);
    this.insertNodeValue(event.option.value.label, event.option.value.columnId, event.option.value.fieldType);
    setTimeout(() => {
      this.onEditorAddFieldNodeEventRaised(this.editor.textArea.nativeElement, parentKey, this.langCode);
    }, 100);
    this.applyFilter('');
    this.getValidationMessages();
  }

  displayFn(item: any): string {
    return '';
  }

  changeEvent(event, control) {
    if(control.params.changeEventFlag){
      this.onChangeCustomEventRaised(event, control.key);
    } else {
      this.onEditorCompEventRaised(event, control.key, this.langCode);
    }
  }

  applyFilter(evt: string) {
    evt = evt + "";
    if (!evt){
      this.filteredOptions = this.options;
    } else {
      evt = evt.toLowerCase();
      this.filteredOptions = this.options.filter(item => (item.label + "") === evt || item.label.toLowerCase().indexOf(evt) >= 0);
    }
  }

  ngAfterViewInit(): void {
    this.getValidationMessages();
    this.controlDataEmitter.emit({
      control: this.control,
      data: this.compData,
    });
  }

  ngOnInit(): void {
   this.setEditorConfig(this.control.params.showToolbar, this.control.params.hideRichTextFeatures);
   this.getValidationMessages();
   this.commonService.addFieldUpdateOptionsEvent.subscribe(
    (response) => {
      if (response && response[0]) {
        this.options = response[1];
        this.filteredOptions = this.options;
      }
    }
  );
  this.alertInfoMsg = `${this.translateService.instant('alertInfoMessage'+ this.getLabel(this.control.key))}`;
  }

  getLabel(key){
    return key.slice(2);
  }

  ngOnDestroy(){
    this.getValidationMessages();
    this.commonService.addFieldSelectEvent.next(null);
  }
  onEditorFocusEventRaised(){
    this.setEditorConfig(true, this.control.params.hideRichTextFeatures);
  }

  onEditorBlurEventRaised(event, key, languageCode){
    this.getValidationMessages();
    this.onEditorCompEventRaised(event, key, languageCode);
  }

  onKeyPress(event) {
    if (this.control.params.hideRichTextFeatures && event.keyCode === 13) {
      event.preventDefault();
    }
  }

  setEditorConfig(showToolbar, hideRichTextFeatures){
    this.editorConfig = {
      editable: true,
        spellcheck: true,
        height: 'auto',
        minHeight: '0',
        maxHeight: 'auto',
        translate: 'yes',
        enableToolbar: true,
        showToolbar: showToolbar,
        defaultParagraphSeparator: '',
        defaultFontName: '',
        defaultFontSize: '',
        fonts: hideRichTextFeatures ? [] : [
          { class: 'arial', name: 'Arial' },
          { class: 'times-new-roman', name: 'Times New Roman' },
          { class: 'calibri', name: 'Calibri' },
          { class: 'comic-sans-ms', name: 'Comic Sans MS' }
        ],
        customClasses: hideRichTextFeatures ? [] : [
        {
          name: 'fontName',
          class: 'fontNameStyle',
        },
      ],
      sanitize: false,
      outline: false,
      toolbarPosition: 'top',
      toolbarHiddenButtons: hideRichTextFeatures ? [
        ['bold', 'italic', 'underline', 'strikeThrough',
        'subscript', 'superscript', 'justifyLeft', 'justifyCenter',
        'justifyRight', 'justifyFull', 'indent', 'outdent', 'insertUnorderedList',
        'insertOrderedList', 'heading', 'fontName', 'fontSize', 'textColor',
        'backgroundColor', 'customClasses', 'link', 'unlink', 'insertImage',
        'insertVideo', 'insertHorizontalRule', 'removeFormat', 'toggleEditorMode'
        ]
      ] : [
        ['strikeThrough',
        'subscript',
        'superscript',
        'indent',
        'outdent',
        'heading'
      ],
        [
          'fontSize',
          'textColor',
          'backgroundColor',
          'customClasses',
          'link',
          'unlink',
          'insertImage',
          'insertVideo',
          'insertHorizontalRule',
          'removeFormat',
          'toggleEditorMode'
        ]
      ]
  };
  }

  insertNodeValue(displayedValue,id,fieldType) {
    const range= this.savedSelection;
    if(range !== undefined){
      range.deleteContents();
      range.collapse(true);
    }
    const host = document.createElement ("span");
    const space1 = document.createTextNode( '\u00A0' );
    const space2 = document.createTextNode( '\u00A0' );
    //range.insertNode(space);
    const input = document.createElement("input");
    input.id = id;
    input.type = "button";
    input.disabled = true;
    input.className = "editor-product-field";
    input.value = displayedValue;
    input.setAttribute("field-type",fieldType);
    host.appendChild(space1);
    host.appendChild(input);
    host.appendChild(space2);
    if(range !== undefined){
      range.insertNode(host);
      //range.insertNode(space);
      range.setStartAfter(host);
      range.collapse(true);
    }
    this.editor.onContentChange(this.editor.textArea.nativeElement);
  }
  
    saveTextAreaSelectionRange = (): void => {
      //this.editor.textArea.nativeElement.focus();
      if (document.getSelection) {
        const sel = document.getSelection();
        if((sel.focusNode && (sel.focusNode === this.editor.textArea.nativeElement
          || this.editor.textArea.nativeElement.contains(sel.focusNode)))
          || (sel.focusNode && sel.focusNode.parentNode && (sel.focusNode.parentNode === this.editor.textArea.nativeElement
          || this.editor.textArea.nativeElement.contains(sel.focusNode.parentNode)))){
        if (sel.getRangeAt && sel.rangeCount) {
          this.savedSelection = sel.getRangeAt(0);
          this.selectedText = sel.toString();
        }
      }
      // eslint-disable-next-line no-dupe-else-if
      } else if (document.createRange) {
        this.savedSelection = document.createRange();
      } else {
        this.savedSelection = null;
      }
      this.getValidationMessages();
    };

  getValidationMessages(){
    if(this.control.params.required){
      if(this.control.params.required && (this.isEmptyValue(this.control.value))){
        this.control.setErrors({ required : true });
      }
      if(this.control.errors){
        this.editorError = "Error: "+this.control.getValidationMessages();
      }
      this.commonService.alertControlsData.next([this.control.key,this.control.value]);
    }
  }

  isEmptyValue(fieldValue: any) {
    return (fieldValue === undefined || fieldValue === null || fieldValue === '');
  }
}
