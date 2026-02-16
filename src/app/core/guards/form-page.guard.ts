import { CanDeactivateFn } from '@angular/router';
import { CanComponentDeactivate } from '../models/form';


export const formPageGuard: CanDeactivateFn<CanComponentDeactivate> = (component) => {
  if (component.canDeactivate) {
    return component.canDeactivate();
  }
  return true;
};