import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from '../../services/common.service';

@ Component({
    selector: 'error-page',
    templateUrl: 'error-page.component.html',
    styleUrls: ['error-page.component.scss']
})
export class ErrorPageComponent {

    public errorMessage : string;
    constructor(protected activatedRoute: ActivatedRoute, protected translate: TranslateService,
        protected commonService: CommonService) {}

    ngOnInit() {
    this.activatedRoute.queryParams.subscribe((data) => {
        let language;
        this.commonService.getConfiguredValues('LANGUAGE').subscribe(response => {
            if (response) {
                language = response.LANGUAGE;
                const selectedLanguage = { name: this.commonService.checKlanguage(language), code: language };
                this.translate.use(selectedLanguage.code);
                localStorage.setItem('language' , selectedLanguage.code);
                if (data && data.option && data.option === 'PRE_LOGIN'){
                    this.errorMessage = `${this.translate.instant('preLoginErrorMsg')}`;
                    //this.errorMessageKey = `Sorry, the system is not available now. Please contact the Bank administrator.`;
                } else {
                    this.errorMessage = 'Due to technical reason Transaction is failed';
                }
            }
        });
      });
    }
}
