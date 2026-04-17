import { TranslateService } from "@ngx-translate/core";
import { AmountMaskPipe } from "../amount-mask.pipe";
import { TestBed } from '@angular/core/testing';

const translateServiceMock = {
    instant: jest.fn().mockImplementation((key) => key)
};

describe('Amount Mask Pipe', () =>{

beforeEach(() => {
    TestBed.configureTestingModule({
        providers: [
            { provide: TranslateService, useValue: translateServiceMock }
          ]
        });

        translateServiceMock.instant.mockImplementation((key) => {
            if (key === 'maskedValue') {
              return 'XXXXXXXXXXXXXXX';
            }
            return key;
          });
 });
  it('Should Mask an amount with a Masked value', ()=>{
    const maskedValue = 'XXXXXXXXXXXXXXX';
    const amount: any = 300;
    const pipe = new AmountMaskPipe(TestBed.inject(TranslateService));
    expect(pipe.transform(300)).toEqual(maskedValue);
  });
  it('If a null value or undefined is passed return Masked value', ()=>{
    const maskedValue = 'XXXXXXXXXXXXXXX';
    const pipe = new AmountMaskPipe(TestBed.inject(TranslateService));
    expect(pipe.transform(undefined)).toEqual(maskedValue);

  });
});
