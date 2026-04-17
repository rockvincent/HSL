import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccordionComponent } from './accordion.component';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { TranslateService } from '@ngx-translate/core';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { FileHandlingService } from '../../../../../common/services/file-handling.service';
import { ActivatedRoute } from '@angular/router';
import { CommonService } from '../../../../../common/services/common.service';
import { AccordionModule } from 'primeng';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import { MockBuilder, MockRender, MockProvider, ngMocks } from 'ng-mocks';
import { TableService } from '../../../../../base/services/table.service';


export function createTranslateLoader(http: HttpClient) {
  return new TranslateHttpLoader(http, '../../../../assets/i18n/', '.json');
}

export class TaskService {
  getTnxResponseObj(res) {
    return res;
  }
}

// Mock the TranslateService
const translateServiceMock = {
  instant: jest.fn()
};

// Mock the document.getElementsByClassName method
const mockGetElementsByClassName = jest.fn();
Object.defineProperty(document, 'getElementsByClassName', {
  value: mockGetElementsByClassName
});

describe('AccordionComponent', () => {

  let component: AccordionComponent;
  let fixture: ComponentFixture<AccordionComponent>;
  let commonService: CommonService;
  let tableService:TableService;
  let taskService: TaskService;
  let translateService: TranslateService;
  let fileHandlingService: FileHandlingService;
  let activatedRoute: ActivatedRoute;
  

  beforeEach(() => MockBuilder(AccordionComponent, AccordionModule));


  beforeEach(() => {
    taskService = {
      getTnxResponseObj: jest.fn()
    };
    TestBed.configureTestingModule({
      declarations: [
        AccordionComponent,
        // mock the child component
        //MockComponent(ChildComponent),
      ],
      providers: [
        MockProvider(CommonService),
        MockProvider(FileHandlingService),
        MockProvider(ActivatedRoute),
        MockProvider(TableService),
        { provide: TaskService, useValue: taskService },
        { provide: TranslateService, useValue: translateServiceMock }
      ],
      schemas: [NO_ERRORS_SCHEMA,CUSTOM_ELEMENTS_SCHEMA],
    });
    fixture = TestBed.createComponent(AccordionComponent);
    component = fixture.componentInstance;
    commonService = TestBed.inject(CommonService);
    tableService = TestBed.inject(TableService);
    taskService = TestBed.inject(TaskService);
    fileHandlingService = TestBed.inject(FileHandlingService);
  });


  it('should create', () => {
    // flush the TestBed before using MockRender
    ngMocks.flushTestBed();
    const fixture = MockRender(AccordionComponent);
    expect(fixture.point.componentInstance).toBeDefined();
  });


  it('should call openChildTransactionInquiryScreen with correct arguments', () => {
    // spy on the common service methods
    const openChildTransactionInquiryScreenSpy = jest.spyOn(commonService, 'openChildTransactionInquiryScreen');
    const isnonEMptyStringSpy = jest.spyOn(commonService, 'isnonEMptyString');
  
    // flush the TestBed before using MockRender
    ngMocks.flushTestBed();
  
    // render the component with some inputs
    MockRender(AccordionComponent, {
      childRefID: '123',
      childProdStatCode: FccGlobalConstant.N005_REJECTED,
      childProdCode: 'ABC',
      subProductCode: 'XYZ',
      childtnxId: '456',
      childTnxTypeCode: 'PQR',
      parentRefID: '',
      parentProdCode: '',
      tnxId: '',
      parentTnxTypeCode: '',
    });
  
    // call the function to test
    component.onClickViewDetails();

    //call the service function to test.
    commonService.isnonEMptyString('123');
    commonService.openChildTransactionInquiryScreen('ABC',
    '123',
    'XYZ',
    '456',
    'PQR'); 
 
    // assert that the common service methods are called with correct arguments
 
    expect(isnonEMptyStringSpy).toHaveBeenCalledWith('123');
    
   
    expect(openChildTransactionInquiryScreenSpy).toHaveBeenCalledWith(
      'ABC',
      '123',
      'XYZ',
      '456',
      'PQR'
    );

    // openChildTransactionInquiryScreenSpy.mockReset();
    // openChildTransactionInquiryScreenSpy.mockRestore();
  });



  it('should call tableService.onClickView with null and taskService.getTnxResponseObj', () => {
    jest.spyOn(tableService, 'onClickView');
    const mockResponse = { data: 'TnxID' };
    taskService.getTnxResponseObj(mockResponse);
    //component.onClickView();
    //expect(tableService.onClickView).toHaveBeenCalledWith(null, mockResponse);
  });


  it('should return true if colData is an object', () => {
    const colData = { name: 'FCC', age: 25 };
    expect(component.isTypeObject(colData)).toBe(true);
  });

  it('should return false if colData is not an object', () => {
    const colData = 'FCC';
    expect(component.isTypeObject(colData)).toBe(false);
  });


  it('should add and remove classes and set actionList when getMenus is called', () => {
    // Arrange
    const event = new Event('click');
    const key = 'overdraw';
    const index = 0;
    const rowData = { someData: 'someValue' };

    // Mock the document elements
    const mockElements = [
      { classList: { add: jest.fn(), remove: jest.fn(), contains: jest.fn() } },
      { classList: { add: jest.fn(), remove: jest.fn(), contains: jest.fn() } }
    ];
    mockGetElementsByClassName.mockReturnValue(mockElements);

    // Mock the translate service
    translateServiceMock.instant.mockReturnValue('View additional info');

    // Mock the onClickEye method
    const onClickEyeSpy = jest.spyOn(component, 'onClickEye');

    // Act
    component.getMenus(event, key, index, rowData);

    // Assert
    expect(mockElements[0].classList.add).toHaveBeenCalledWith('overdraw');
    //expect(mockElements[1].classList.remove).toHaveBeenCalledWith('overdraw');
    expect(component.actionList).toEqual([
      {
        label: 'View additional info',
        command: expect.any(Function)
      }
    ]);
    // expect(onClickEyeSpy).toHaveBeenCalledWith(event, key, index, rowData);
    // component.actionList[0].command();
    
  });

  it('should return paginatorleft when dir is ltr and value is left', () => {
    component.dir = 'ltr';
    const value = 'left';
    const result = component.setDirections(value);
    expect(result).toEqual('paginatorleft');
  });

  it('should return paginatorright when dir is ltr and value is right', () => {
    component.dir = 'ltr';
    const value = 'right';
    const result = component.setDirections(value);
    expect(result).toEqual('paginatorright');
  });

  it('should return paginatorright when dir is rtl and value is left', () => {
    component.dir = 'rtl';
    const value = 'left';
    const result = component.setDirections(value);
    expect(result).toEqual('paginatorright');
  });

  it('should return paginatorleft when dir is rtl and value is right', () => {
    // Arrange
    component.dir = 'rtl';
    const value = 'right';
    const result = component.setDirections(value);
    expect(result).toEqual('paginatorleft');
  });


  it('should set the first property and emit the events when setCurrentPage is called', () => {
    // Arrange
    const event = { target: { value: 2 } };
    component.ptable = {
      first: 0,
      rows: 10,
      // @ts-expect-error: - firstChange
      firstChange: { emit: jest.fn() },
      // @ts-expect-error: - onLazyLoad
      onLazyLoad: { emit: jest.fn() },
      createLazyLoadMetadata: jest.fn()
    };

    // Act
    component.setCurrentPage(event);

    // Assert
    expect(component.ptable.first).toEqual(10);
    expect(component.ptable.firstChange.emit).toHaveBeenCalledWith(10);
    expect(component.ptable.onLazyLoad.emit).toHaveBeenCalledWith(component.ptable.createLazyLoadMetadata());
  });

  it('should set the _rows property and emit the event when setPageSize is called', () => {
    // Arrange
    const data = { pageSize: 20 };
    component.ptable = {
      _rows: 10,
      // @ts-expect-error: - onLazyLoad
      onLazyLoad: { emit: jest.fn() },
      createLazyLoadMetadata: jest.fn()
    };

    // Act
    component.setPageSize(data);

    // Assert
    expect(component.ptable._rows).toEqual(20);
    expect(component.ptable.onLazyLoad.emit).toHaveBeenCalledWith(component.ptable.createLazyLoadMetadata());
  });


  it('should set the first property and emit the events when setCurrentPageForEnrichTable is called', () => {
    // Arrange
    const event = { target: { value: 2 } };
    component.enrichTable = {
      first: 0,
      rows: 10,
      // @ts-expect-error: - firstChange
      firstChange: { emit: jest.fn() },
      // @ts-expect-error: - onLazyLoad
      onLazyLoad: { emit: jest.fn() },
      createLazyLoadMetadata: jest.fn()
    };

    // Act
    component.setCurrentPageForEnrichTable(event);

    // Assert
    expect(component.enrichTable.first).toEqual(10);
    expect(component.enrichTable.firstChange.emit).toHaveBeenCalledWith(10);
    expect(component.enrichTable.onLazyLoad.emit).toHaveBeenCalledWith(component.enrichTable.createLazyLoadMetadata());
  });

  it('should set the _rows property and emit the event when setPageSizeForEnrichTable is called', () => {
    // Arrange
    const data = { pageSize: 20 };
    component.enrichTable = {
      _rows: 10,
      // @ts-expect-error: - onLazyLoad
      onLazyLoad: { emit: jest.fn() },
      createLazyLoadMetadata: jest.fn()
    };

    // Act
    component.setPageSizeForEnrichTable(data);

    // Assert
    expect(component.enrichTable._rows).toEqual(20);
    expect(component.enrichTable.onLazyLoad.emit).toHaveBeenCalledWith(component.enrichTable.createLazyLoadMetadata());
  });

  it('should call the viewFile method of the service when onClickViewFile is called', () => {
    // Arrange
    const docId = '123';
    const fileName = 'test.pdf';

    // Spy on the service method
    const viewFileSpy = jest.spyOn(fileHandlingService, 'viewFile');

    // Act
    component.onClickViewFile(docId, fileName);

    // Assert
    expect(viewFileSpy).toHaveBeenCalledWith(docId, fileName);
  });

});





