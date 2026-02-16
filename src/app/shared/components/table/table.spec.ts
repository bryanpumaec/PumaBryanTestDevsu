import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Table, IColumn, IAction } from './table';
import { signal } from '@angular/core';

describe('Table', () => {
  let component: Table;
  let fixture: ComponentFixture<Table>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Table]
    }).compileComponents();
    fixture = TestBed.createComponent(Table);
    component = fixture.componentInstance;
    (component as any).columns = signal<IColumn[]>([
      { key: 'id', label: 'ID' }
    ]);
    (component as any).data = signal<any[]>([
      { id: 1, name: 'A' },
      { id: 2, name: 'B' },
      { id: 3, name: 'C' },
      { id: 4, name: 'D' },
      { id: 5, name: 'E' },
      { id: 6, name: 'F' }
    ]);
    (component as any).actions = signal<IAction[]>([
      { key: 'edit', label: 'Edit' }
    ]);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should handle columnsCount computed', () => {
    expect(component.columnsCount()).toBe(1);
  });

  it('should change page correctly', () => {
    component.currentPage.set(1);
    component.changePage(2);
    expect(component.currentPage()).toBe(2);
  });

  it('should filter data', () => {
    component.searchTerm.set('A');
    expect(component.filteredData().length).toBe(1);
  });

  it('should paginate data', () => {
    component.pageSize.set(5);
    component.currentPage.set(1);
    expect(component.paginatedData().length).toBe(5);
  });

  it('should open dropdown', () => {
    const event = {
      stopPropagation: jest.fn(),
      currentTarget: document.createElement('button')
    } as any as MouseEvent;
    const row = { id: 1 };
    component.toggleDropdown(event, row);
    expect(component.activeDropdownRow).toEqual(row);
  });
  it('should reposition dropdown above when not enough space below', () => {
    const button = document.createElement('button');
    document.body.appendChild(button);
    jest.spyOn(button, 'getBoundingClientRect').mockReturnValue({
      top: window.innerHeight - 10,
      bottom: window.innerHeight - 5,
      left: 100,
      right: 200,
      width: 100,
      height: 30,
      x: 0,
      y: 0,
      toJSON: () => { }
    } as any);
    const event = {
      stopPropagation: jest.fn(),
      currentTarget: button
    } as any as MouseEvent;
    component.toggleDropdown(event, { id: 1 });
    expect(component.dropdownEl).toBeTruthy();
  });

  it('should adjust left when negative', () => {
    const button = document.createElement('button');
    document.body.appendChild(button);
    jest.spyOn(button, 'getBoundingClientRect').mockReturnValue({
      top: 100,
      bottom: 130,
      left: -50,
      right: 10,
      width: 100,
      height: 30,
      x: 0,
      y: 0,
      toJSON: () => { }
    } as any);
    const event = {
      stopPropagation: jest.fn(),
      currentTarget: button
    } as any as MouseEvent;
    component.toggleDropdown(event, { id: 1 });
    expect(component.dropdownEl).toBeTruthy();
  });
  it('should animate dropdown appearance', () => {
    jest.useFakeTimers();
    const event = {
      stopPropagation: jest.fn(),
      currentTarget: document.createElement('button')
    } as any as MouseEvent;
    component.toggleDropdown(event, { id: 1 });
    jest.advanceTimersByTime(20);
    expect(component.dropdownEl?.style.opacity).toBe('1');
    jest.useRealTimers();
  });

  it('should close dropdown and remove element', () => {
    jest.useFakeTimers();
    const event = {
      stopPropagation: jest.fn(),
      currentTarget: document.createElement('button')
    } as any as MouseEvent;
    component.toggleDropdown(event, { id: 1 });
    component.closeDropdown();
    jest.advanceTimersByTime(200);
    expect(component.dropdownEl).toBeNull();
    expect(component.activeDropdownRow).toBeNull();
    jest.useRealTimers();
  });

  it('should show and hide tooltip', () => {
    const target = document.createElement('div');
    document.body.appendChild(target);
    const event = {
      target
    } as any as MouseEvent;
    component.showTooltip(event, 'Test tooltip');
    expect(component.tooltipEl).toBeTruthy();
    component.hideTooltip();
    expect(component.tooltipEl).toBeNull();
  });

  it('should replace image with fallback icon', () => {
    const img = document.createElement('img');
    const wrapper = document.createElement('div');
    wrapper.appendChild(img);
    document.body.appendChild(wrapper);
    const event = { target: img } as any as Event;
    component.onImageError(event);
    expect(wrapper.querySelector('.avatar-fallback')).toBeTruthy();
  });

  it('should apply hover styles on mouseenter and reset on mouseleave', () => {
    (component as any).actions.set([
      {
        key: 'edit',
        label: 'Editar',
        icon: 'edit'
      }
    ]);
    const button = document.createElement('button');
    document.body.appendChild(button);
    jest.spyOn(button, 'getBoundingClientRect').mockReturnValue({
      top: 100,
      bottom: 130,
      left: 100,
      right: 200,
      width: 100,
      height: 30,
      x: 0,
      y: 0,
      toJSON: () => { }
    } as any);
    const event = {
      stopPropagation: jest.fn(),
      currentTarget: button
    } as any as MouseEvent;
    component.toggleDropdown(event, { id: 1 });
    const dropdown = component.dropdownEl as HTMLElement;
    expect(dropdown).toBeTruthy();
    const option = dropdown.querySelector('.dropdown-item') as HTMLElement;
    expect(option).toBeTruthy();
    const icon = dropdown.querySelector('.material-symbols-outlined') as HTMLElement;
    expect(icon).toBeTruthy();
    option.dispatchEvent(new Event('mouseenter'));
    expect(option.style.backgroundColor).not.toBe('transparent');
    option.dispatchEvent(new Event('mouseleave'));
    expect(option.style.backgroundColor).toBe('transparent');
  });


  it('should close dropdown when clicking outside', () => {
    const dropdown = document.createElement('div');
    document.body.appendChild(dropdown);
    component.dropdownEl = dropdown;
    const closeSpy = jest.spyOn(component, 'closeDropdown');
    const outsideElement = document.createElement('div');
    document.body.appendChild(outsideElement);
    const event = {
      target: outsideElement
    } as unknown as MouseEvent;
    component.onDocumentClick(event);
    expect(closeSpy).toHaveBeenCalled();
  });
});
