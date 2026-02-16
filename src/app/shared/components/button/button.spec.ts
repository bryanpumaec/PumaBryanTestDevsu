import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Button } from './button';


describe('Button', () => {
  let component: Button;
  let fixture: ComponentFixture<Button>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Button]
    }).compileComponents();
    fixture = TestBed.createComponent(Button);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit clicked when not disabled or loading', () => {
    const spy = jest.spyOn(component.clicked, 'emit');
    component.handleClick();
    expect(spy).toHaveBeenCalled();
  });

  it('should NOT emit when disabled', () => {
    const spy = jest.spyOn(component.clicked, 'emit');
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    component.handleClick();
    expect(spy).not.toHaveBeenCalled();
  });

  it('should NOT emit when loading', () => {
    const spy = jest.spyOn(component.clicked, 'emit');
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    component.handleClick();
    expect(spy).not.toHaveBeenCalled();
  });
});
