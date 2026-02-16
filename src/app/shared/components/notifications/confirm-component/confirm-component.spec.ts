import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmModalComponent } from './confirm-component';

describe('ConfirmModalComponent', () => {
  let component: ConfirmModalComponent;
  let fixture: ComponentFixture<ConfirmModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmModalComponent]
    }).compileComponents();
    fixture = TestBed.createComponent(ConfirmModalComponent);
    component = fixture.componentInstance;
    component.config = {
      title: 'Confirm',
      message: 'Are you sure?',
      type: 'warning'
    };

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit confirmed when confirm is called', (done) => {
    const spy = jest.spyOn(component.confirmed, 'emit');
    component.confirm();
    setTimeout(() => {
      expect(spy).toHaveBeenCalled();
      done();
    }, 350);
  });

  it('should emit cancelled when cancel is called', (done) => {
    const spy = jest.spyOn(component.cancelled, 'emit');
    component.cancel();
    setTimeout(() => {
      expect(spy).toHaveBeenCalled();
      done();
    }, 350);
  });
});
