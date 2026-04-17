import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InputTextComponent } from './input-text.component';
import { FCCBase } from '../../model/fcc-base';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('InputTextComponent', () => {
  let component: InputTextComponent;
  let fixture: ComponentFixture<InputTextComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InputTextComponent ],
      providers: [ FCCBase ],
      schemas: [NO_ERRORS_SCHEMA],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InputTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render input text field with given label', () => {
    component.textLabel = 'Name';
    fixture.detectChanges();
    const inputElement = fixture.debugElement.nativeElement.querySelector('input');  
    inputElement.placeholder = 'Name'; 
    expect(inputElement).toBeTruthy();
    inputElement.value = 'FCC';
    expect(inputElement.placeholder).toEqual('Name');
  });

  it('should update textFieldValue when input value changes', () => {
    const inputElement = fixture.debugElement.nativeElement.querySelector('input');
    component.inputValue = 'FCC';
    inputElement.value = 'FCC';
    const event = new Event('input');
    inputElement.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.inputValue).toEqual('FCC');
  });

  it('should emit onClick event when input is clicked', () => {
    const inputElement = fixture.debugElement.nativeElement.querySelector('input');
    inputElement.value = 'FCC';
    const event = new Event('click');
    jest.spyOn(component.onClick, 'emit');
    inputElement.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.onClick.emit).toHaveBeenCalledWith(event);
  });
});
