import {
  Component,
  EventEmitter, Input, OnInit, Output, ViewChild
} from '@angular/core';
import { MatAccordion } from '@angular/material/expansion';
import { TranslateService } from '@ngx-translate/core';
import { FCCBase } from '../../../../../base/model/fcc-base';
import {
  FCCFormGroup, FCCMVFormControl
} from '../../../../../base/model/fcc-control.model';
import { CommonService } from '../../../../../common/services/common.service';
import { ProductStateService } from '../../../../../corporate/trade/lc/common/services/product-state.service';
import { CurrencyConverterPipe } from '../../../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';
import {
  IDataEmittterModel,
  IUpdateFccBase
} from '../../form-control-resolver/form-control-resolver.model';

@Component({
  selector: 'fcc-multi-language-alert-view-preview',
  templateUrl: './multi-language-alert-view-preview.component.html',
  styleUrls: ['./multi-language-alert-view-preview.component.scss']
})
export class MultiLanguageAlertViewPreviewComponent extends FCCBase
  implements OnInit, IUpdateFccBase {

  @ViewChild(MatAccordion) accordion: MatAccordion;
  control: FCCMVFormControl;
  @Input()
  set setControl(control: FCCMVFormControl) {
    this.control = control;
  }

  @Input() viewData: any[] = [];
  @Input() form!: FCCFormGroup;
  @Input() mode!: string;
  @Input() params: any;
  languageLabel = 'languageLabel';
  LogoImageLandingpage = 'LogoImageLandingpage';
  languages: any[] = [];
  alertTemplateValueMap = new Map<string, string>();
  showLogo: boolean;
  logoFileName: any;
  @Output() controlDataEmitter: EventEmitter<IDataEmittterModel> =
    new EventEmitter<IDataEmittterModel>();

  constructor(protected currencyConverterPipe: CurrencyConverterPipe,
    protected translateService: TranslateService,
    protected stateService: ProductStateService,
    protected commonService: CommonService) {
    super();
  }

  ngOnInit(): void {
    this.extractLanguagesAndChannels(this.viewData);
  }

  extractLanguagesAndChannels(responseLanguageDetails) {
    const languageCodes = [];
    const channelCodes = [];
    let fileName = '';
    const values = new Map<string, string>();
    if (this.params?.isEmail) {
      responseLanguageDetails.forEach(LanguageDetails => {
        Object.keys(LanguageDetails).forEach(function(langCode) {
          const isLangCodeExist = languageCodes.find(x => x === langCode);
          if (!isLangCodeExist) {
            languageCodes.push(langCode);
          }
          Object.keys(LanguageDetails[langCode]).forEach(function(channelCode) {
            const isChannelCodeExist = channelCodes.find(x => x === channelCode);
            if (!isChannelCodeExist) {
              channelCodes.push(channelCode);
            }
            const langCodeData = LanguageDetails[langCode][channelCode];
            const langTemplateData: any = {};
            langTemplateData.subject = langCodeData.subject;
            langTemplateData.body = langCodeData.body;
            langTemplateData.signature = langCodeData.signature;
            if (channelCode === '01') {
              values.set(langCode + 'subjectOfEmail', langTemplateData.subject);
              values.set(langCode + 'bodyOfEmail', langTemplateData.body);
              values.set(langCode + 'signatureOfEmail', langTemplateData.signature);
              fileName = langCodeData.file_name;
            }
          });
        });
      });
      if(!this.commonService.isEmptyValue(fileName)){
        this.showLogo = true;
        this.logoFileName = fileName;
      }
    }
    else if (this.params?.isSMS) {
      responseLanguageDetails.forEach(LanguageDetails => {
        Object.keys(LanguageDetails).forEach(function(langCode) {
          const isLangCodeExist = languageCodes.find(x => x === langCode);
          if (!isLangCodeExist) {
            languageCodes.push(langCode);
          }
          Object.keys(LanguageDetails[langCode]).forEach(function(channelCode) {
            const isChannelCodeExist = channelCodes.find(x => x === channelCode);
            if (!isChannelCodeExist) {
              channelCodes.push(channelCode);
            }
            const langCodeData = LanguageDetails[langCode][channelCode];
            if (channelCode === '02') {
              values.set(langCode + 'bodyOfSMS', langCodeData.body);
            }
          });
        });
      });
    }
    this.languages = languageCodes;
    this.alertTemplateValueMap = values;
  }

  getEditorControlValue(value: any): any {
    let val;
    if (value) {
      val = this.replaceInputTagsWithValues(value);
      const contentType = 'text/html';
      const doc = new DOMParser().parseFromString(val, contentType);
      return (doc && doc.documentElement) ? doc.documentElement.innerHTML : '';
    }
    return val;
  }

  replaceInputTagsWithValues(body: string): string {
    const inputRegex = /<input[^>]*value="([^"]*)"[^>]*>/g;
    return body.replace(inputRegex, '[ $1 ]');
  }

  getLanguageLabel(langCode) {
    return this.commonService.checKlanguage(langCode);
  }
  returnZero() {
    return 0;
  }

  show(key, language) {
    const langCode = key.substring(0, 2);
    if (language === langCode) {
      return true;
    }
    return false;
  }
}
