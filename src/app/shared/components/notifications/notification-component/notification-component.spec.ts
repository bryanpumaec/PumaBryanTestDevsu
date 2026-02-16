import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationComponent } from './notification-component';


describe('NotificationComponent', () => {
  let component: NotificationComponent;
  let fixture: ComponentFixture<NotificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationComponent]
    }).compileComponents();
    fixture = TestBed.createComponent(NotificationComponent);
    component = fixture.componentInstance;
    component.config = {
      type: 'success'
    } as any;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return correct default icon based on type', () => {
    component.config = { type: 'error' } as any;
    expect(component.getIcon()).toBe('error');
  });

  it('should return custom icon if provided', () => {
    component.config = { type: 'success', icon: 'custom_icon' } as any;
    expect(component.getIcon()).toBe('custom_icon');
  });

  it('should emit closed when close is called', (done) => {
    const spy = jest.spyOn(component.closed, 'emit');
    component.close();
    setTimeout(() => {
      expect(spy).toHaveBeenCalled();
      done();
    }, 350);
  });
});
