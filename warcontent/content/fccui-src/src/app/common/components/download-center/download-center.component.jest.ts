import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadCenterComponent } from './download-center.component';
import { CommonService } from '../../services/common.service';
import { TranslateCompiler, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { TranslateModule, TranslateFakeCompiler } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs/internal/observable/of';
import { By } from '@angular/platform-browser';
import { TranslateTestingModule } from 'ngx-translate-testing';

// create a function that returns a new instance of the TranslateHttpLoader class
export function createTranslateLoader(http: HttpClient) {
  return new TranslateHttpLoader(http, '../../../../assets/i18n/', '.json');
}

describe('DownloadCenterComponent', () => {
  let component: DownloadCenterComponent;
  let fixture: ComponentFixture<DownloadCenterComponent>;
  let fakeCommonService: any;
  const mockRouter = {
    url: '/path',
    navigateByUrl: jest.fn()
  };

  const setUpData = async () => {
    const expObject = {
      accountStatementDeleteFrequency: 15
    }; 
    fakeCommonService.loadDefaultConfiguration.mockImplementation(() => of(expObject));
  };

  beforeEach(async () => { 
    fakeCommonService = {
      loadDefaultConfiguration: jest.fn(),
      getContextPath: jest.fn()
    };
    // Create a mock function for the formatSize method
    // const mockFormatSize = jest.fn();
    // // Assigning the mock function to the FileUpload prototype
    // FileUpload.prototype.formatSize = mockFormatSize;
    // // Returning a mock value
    // mockFormatSize.mockReturnValue('mock value');

    await TestBed.configureTestingModule({
      declarations: [ DownloadCenterComponent],
      schemas: [NO_ERRORS_SCHEMA],
      imports: [
        HttpClientModule,
        TranslateTestingModule.withTranslations('en', {
      downloadCenter: 'Download Center',
      // Add more translations here
    }),
        RouterTestingModule,
        // import and configure the TranslateModule using the forRoot() method
        TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useFactory: createTranslateLoader,
            deps: [HttpClient]
          },
          compiler: {
            provide: TranslateCompiler,
            useClass: TranslateFakeCompiler
          }
        })
      ],
      providers: [
        {
          provide: CommonService, useValue: fakeCommonService
        },
        {
          provide: Router, useValue: mockRouter
        },
        TranslateService
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadCenterComponent);
    component = fixture.componentInstance;
  });

  it('should create', async () => {

    await setUpData();
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should navigate to account summary on click', () => {
    component.onClickAccountSummaryNavigate();
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/dashboard/accSummary?option=ACCOUNTS');
  });

  it('should navigate to Account Statement on click', () => {
    component.onClickAccountStatementNavigate();
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith(
      '/accountDetails?operation=ACCOUNT_STATEMENT&productCode=accountStatement&option=ACCOUNTS');
  });


  it('Load default configuration should be trigerred only once', async () => {
    await setUpData();
    // create a spy on the method you want to test
    const myMethodSpy = jest.spyOn(fakeCommonService, 'loadDefaultConfiguration');
    fixture.detectChanges();
    // verify that the method was called only once
    expect(myMethodSpy).toHaveBeenCalledTimes(1);
  });

  it('Load default configuration should should set the value of Note message', async () => {
    await setUpData();
    // create a spy on the method you want to test
   // const myMethodSpy = jest.spyOn(fakeCommonService, 'loadDefaultConfiguration');
    fixture.detectChanges();
    // verify that the method was called only once
    expect(component.noteMessage).toBe(15);
  });

  it('Should have header name set correctly', async () => {
    await setUpData();
   
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.pageTitleStyle')).nativeElement.textContent).toContain('downloadCenter');
  }); 

  xit('Check if Table Properties are set', () => {
    setUpData();
    fixture.detectChanges();
    // const transactionListComponent = fixture.debugElement.query(By.directive(TransactionsListdefComponent));
   //  expect(transactionListComponent.componentInstance.inputParams).not.toBeUndefined();
  });

});
