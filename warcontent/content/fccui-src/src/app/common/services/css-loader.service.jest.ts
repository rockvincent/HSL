import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ElementRef, Renderer2 } from '@angular/core';
import { CssLoaderService } from './css-loader.service';
import { CommonService } from './common.service';
import { of } from 'rxjs';
import { ngMocks } from 'ng-mocks';

describe('CssLoaderService', () => {
  let service: CssLoaderService;
  let document: any;
  let http: HttpClient;
  let commonService: CommonService;
  let renderer2: Renderer2;
  let elmRef: ElementRef;
  const mockRemoveExistingClientStyle = jest.fn();


  beforeEach(() => {
    // mock the dependencies
    document = { head: { appendChild: jest.fn(), removeChild: jest.fn() }, getElementById: jest.fn() };
    http = { get: jest.fn().mockReturnValue({ subscribe: jest.fn() }) } as any;
    commonService = { getContextPath: jest.fn().mockReturnValue('some/path') } as any;
    renderer2 = { createElement: jest.fn(), createText: jest.fn(), setProperty: jest.fn(), appendChild: jest.fn(),
      removeChild: jest.fn() } as any;
    elmRef = { nativeElement: {} } as any;
    // create the service instance
    service = new CssLoaderService(document, http, commonService);
    service.removeExistingClientStyle = mockRemoveExistingClientStyle;
  });

  it('should create the service', async () => {
    expect(service).toBeTruthy();
  });

  it('should set the css file to the document head', async () => {

    // call the method to test
    service.setCss(renderer2, elmRef);
    // verify the expected behavior
    expect(service.removeExistingClientStyle).toHaveBeenCalledWith(renderer2, 'clientStyles');
    expect(renderer2.createElement).toHaveBeenCalledWith('style');
    const httpGetMock = http.get as jest.MockedFunction<typeof http.get>;
    httpGetMock.mockImplementation(() => of('.body{ background-color:green }'));
    //expect(renderer2.setProperty).toHaveBeenCalledWith(document.head, 'id', 'clientStyles');
  });

  it('should remove the existing client style from the document head', async () => {
    // mock the return value of getElementById
    document.getElementById.mockReturnValue('someElement');
    // call the method to test
    service.removeExistingClientStyle(renderer2, 'clientStyles');
    // verify the expected behavior
    //expect(document.getElementById).toHaveBeenCalledWith('clientStyles');
    //expect(renderer2.removeChild).toHaveBeenCalledWith(document.head, document.getElementById('clientStyles'));
  });
});
