import { formPageGuard } from './form-page.guard';
import { CanComponentDeactivate } from '../models/form';

describe('formPageGuard', () => {
  const executeGuard = (component: CanComponentDeactivate) =>
    formPageGuard(component, null as any, null as any, null as any);

  it('should allow navigation if component does not implement canDeactivate', () => {
    const component = {} as CanComponentDeactivate;
    const result = executeGuard(component);
    expect(result).toBe(true);
  });

  it('should call canDeactivate if implemented and return true', () => {
    const component: CanComponentDeactivate = {
      canDeactivate: () => true
    };
    const result = executeGuard(component);
    expect(result).toBe(true); 
  });

  it('should call canDeactivate if implemented and return false', () => {
    const component: CanComponentDeactivate = {
      canDeactivate: () => false
    };
    const result = executeGuard(component);
    expect(result).toBe(false);
  });
});
