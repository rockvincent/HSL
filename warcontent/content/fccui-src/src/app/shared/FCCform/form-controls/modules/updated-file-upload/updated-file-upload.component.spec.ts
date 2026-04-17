import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UpdatedFileUploadComponent } from './updated-file-upload.component';
describe('UpdatedFileUploadComponent', () => {
  let component: UpdatedFileUploadComponent;
  let fixture: ComponentFixture<UpdatedFileUploadComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UpdatedFileUploadComponent ]
    })
    .compileComponents();
  });
  beforeEach(() => {
    fixture = TestBed.createComponent(UpdatedFileUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

