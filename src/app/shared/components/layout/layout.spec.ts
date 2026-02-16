import { Layout } from './layout';

describe('Layout', () => {
  let component: Layout;
  const mockRouter = { navigate: jest.fn() } as any;

  beforeEach(() => {
    component = new Layout(mockRouter);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call router.navigate on redirectToHome', () => {
    component.redirectToHome();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['home']);
  });
});
