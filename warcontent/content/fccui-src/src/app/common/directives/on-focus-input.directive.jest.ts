
import { OnFocusInputDirective } from './on-focus-input.directive';
import { Component, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import '@testing-library/jest-dom';

@Component({
  template: `<input type="text" OnFocusInput [autofocus]="condition">`
})
class TestComponent {
  condition: boolean;
}
// Write the test suite
describe('OnFocusInputDirective', () => {
  let component: TestComponent;
  let fixture: ComponentFixture<TestComponent>;
  let inputEl: DebugElement;

  // Configure the test module with the directive and the test component
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OnFocusInputDirective, TestComponent]
    });
    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    // inputEl = fixture.debugElement.query(By.css('input'));
  });

  // Write a test case to check if the input element is focused when the condition is true
  it('should focus the input element when the condition is true', async () => {
    // Set the condition to true and detect changes
    component.condition = true;
    // Expect that the input element is focused
    inputEl = fixture.debugElement.query(By.css('input')).nativeElement;
    fixture.detectChanges();
     // Wait for all the asynchronous tasks to complete
    await fixture.whenStable();
     // Now that the async operation is complete, trigger change detection again
    fixture.detectChanges();
    
    expect(inputEl).toHaveFocus();
    // expect(document.activeElement).toBe((fixture.debugElement.query(By.css('input'))).);
  });

  // Write a test case to check if the input element is not focused when the condition is false
  it('should not focus the input element when the condition is false', async () => {
    // Set the condition to false and detect changes
    component.condition = false;
    // Expect that the input element is focused
    inputEl = fixture.debugElement.query(By.css('input')).nativeElement;
    fixture.detectChanges();
    // Wait for all the asynchronous tasks to complete
    await fixture.whenStable();
    // Now that the async operation is complete, trigger change detection again
    fixture.detectChanges();
   
   expect(inputEl).not.toHaveFocus();
   // expect(document.activeElement).toBe((fixture.debugElement.query(By.css('input'))).);
  });
});