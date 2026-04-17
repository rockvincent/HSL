import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetrolinePrimaryComponent } from './metroline-primary.component';

describe('MetrolinePrimaryComponent', () => {
  let component: MetrolinePrimaryComponent;
  let fixture: ComponentFixture<MetrolinePrimaryComponent>;

  // beforeEach(async(() => {
  //   TestBed.configureTestingModule({
  //     declarations: [ CarouselComponent ]
  //   })
  //   .compileComponents();
  // }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MetrolinePrimaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
