import { CommonModule } from '@angular/common';
import { Component, input, computed, signal, output, HostListener } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FOREGROUND_COLOR, PRIMARY_COLOR } from '../../constants/app.constants';
import { Button } from "../button/button";

export interface IColumn {
  key: string;
  label: string;
  _style?: { width?: string; textAlign?: string; alignItems?: string };
  _classes?: string;
  filter?: boolean;
  sorter?: boolean;
  tooltip?: string;
  type?: 'text' | 'image' | 'date' | 'badge';
  imageConfig?: {
    shape?: 'circle' | 'square' | 'rounded';
    size?: 'small' | 'medium' | 'large';
    fallbackIcon?: string;
  };
  template?: (row: any) => string;
}

export interface IAction {
  key: string;
  label: string;
  icon?: string;
  class?: string;
}

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, FormsModule, Button],
  templateUrl: './table.html',
  styleUrls: ['./table.scss', './dropdown.scss', './avatar.scss'],
})
export class Table {
  columns = input<IColumn[]>([]);
  data = input<any[]>([]);
  loading = input<boolean>(false);
  showVerticalLines = input<boolean>(false);
  actions = input<IAction[]>([]);
  showAddButton = input<boolean>(false);
  addButtonLabel = input<string>('Agregar');
  addButtonIcon = input<string>('add');
  searchTerm = signal('');
  sortColumn = signal<string>('');
  sortDirection = signal<'asc' | 'desc' | null>(null);
  pageSize = signal(5);
  currentPage = signal(1);
  pageSizeOptions = [5, 10, 20];
  tooltipEl: HTMLElement | null = null;
  dropdownEl: HTMLElement | null = null;
  activeDropdownRow: any = null;
  action = output<{ action: string; row: any }>();
  addClicked = output<void>();

  columnsCount = computed(() => {
    const cols = this.columns();
    const count = cols?.length ?? 0;
    return count > 0 ? count : 1;
  });

  onAddClick() {
    this.addClicked.emit();
  }

  handleAction(actionKey: string, row: any) {
    this.action.emit({ action: actionKey, row });
  }

  private sortedData = computed(() => {
    const source = this.data();
    if (!source || source.length === 0) return [];

    const column = this.sortColumn();
    const direction = this.sortDirection();

    if (!column || column === '') return [...source];
    return [...source].sort((a, b) => {
      const valA = a[column];
      const valB = b[column];
      if (valA === valB) return 0;
      const result = valA > valB ? 1 : -1;
      return direction === 'asc' ? result : -result;
    });
  });

  filteredData = computed(() => {
    const source = this.sortedData();
    const term = this.searchTerm().toLowerCase().trim();

    if (!term) return source;

    return source.filter((row) =>
      Object.values(row).some((val) =>
        String(val).toLowerCase().includes(term)
      )
    );
  });

  paginatedData = computed(() => {
    const filtered = this.filteredData();
    const start = (this.currentPage() - 1) * this.pageSize();
    return filtered.slice(start, start + this.pageSize());
  });

  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredData().length / this.pageSize()))
  );

  resultCountText = computed(() => {
    const total = this.filteredData().length;
    const start = (this.currentPage() - 1) * this.pageSize() + 1;
    const end = Math.min(this.currentPage() * this.pageSize(), total);

    if (total === 0) return '0 resultados';
    return `${start}-${end} de ${total} resultados`;
  });

  onSort(column: string) {
    if (this.sortColumn() === column) {
      this.sortDirection.update(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortColumn.set(column);
      this.sortDirection.set('asc');
    }
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  changePageSize(size: number) {
    this.pageSize.set(size);
    this.currentPage.set(1);
  }

  updateSearch(value: string) {
    this.searchTerm.set(value);
    this.currentPage.set(1);
  }

  clearFilter() {
    this.searchTerm.set('');
    this.currentPage.set(1);
  }

  toggleDropdown(event: MouseEvent, row: any) {
    event.stopPropagation();

    if (this.activeDropdownRow === row) {
      this.closeDropdown();
      return;
    }

    this.closeDropdown();

    const button = event.currentTarget as HTMLElement;
    const rect = button.getBoundingClientRect();
    const availableActions = this.actions();

    if (!availableActions || availableActions.length === 0) return;

    const dropdown = document.createElement('div');
    dropdown.className = 'dropdown-menu';

    Object.assign(dropdown.style, {
      position: 'fixed',
      zIndex: '99999',
      background: 'white',
      borderRadius: '6px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
      minWidth: '160px',
      opacity: '0',
      transform: 'translateY(-8px)',
      transition: 'opacity 0.15s ease, transform 0.15s ease',
      overflow: 'hidden'
    });

    availableActions.forEach((action, index) => {
      const option = document.createElement('div');
      option.className = `dropdown-item ${action.class || ''}`;

      Object.assign(option.style, {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.65rem 1rem',
        cursor: 'pointer',
        transition: 'background-color 0.15s ease',
        fontSize: '0.9rem',
        color: '#333'
      });

      if (index < availableActions.length - 1) {
        option.style.borderBottom = '1px solid #f0f0f0';
      }

      let iconColor = '#666';
      let hoverBg = '#f5f9ff';
      let hoverIconColor = PRIMARY_COLOR;

      if (action.class === 'danger') {
        option.style.color = '#d32f2f';
        iconColor = '#d32f2f';
        hoverBg = '#ffebee';
        hoverIconColor = '#d32f2f';
      } else if (action.class === 'warning') {
        option.style.color = '#f57c00';
        iconColor = '#f57c00';
        hoverBg = '#fff3e0';
        hoverIconColor = '#f57c00';
      } else if (action.class === 'success') {
        option.style.color = '#388e3c';
        iconColor = '#388e3c';
        hoverBg = '#e8f5e9';
        hoverIconColor = '#388e3c';
      }

      if (action.icon) {
        const icon = document.createElement('span');
        icon.className = 'material-symbols-outlined';
        icon.textContent = action.icon;
        icon.style.fontSize = '1.1rem';
        icon.style.color = iconColor;
        option.appendChild(icon);
      }

      const label = document.createElement('span');
      label.textContent = action.label;
      option.appendChild(label);

      option.addEventListener('mouseenter', () => {
        option.style.backgroundColor = hoverBg;
        if (action.icon) {
          const icon = option.querySelector('.material-symbols-outlined') as HTMLElement;
          if (icon) icon.style.color = hoverIconColor;
        }
      });

      option.addEventListener('mouseleave', () => {
        option.style.backgroundColor = 'transparent';
        if (action.icon) {
          const icon = option.querySelector('.material-symbols-outlined') as HTMLElement;
          if (icon) icon.style.color = iconColor;
        }
      });

      option.addEventListener('click', (e) => {
        e.stopPropagation();
        this.handleAction(action.key, row);
        this.closeDropdown();
      });

      dropdown.appendChild(option);
    });

    document.body.appendChild(dropdown);
    this.dropdownEl = dropdown;
    this.activeDropdownRow = row;

    const dropdownHeight = dropdown.offsetHeight;
    const dropdownWidth = dropdown.offsetWidth;
    const viewportHeight = window.innerHeight;

    let top = rect.bottom + 4;
    if (top + dropdownHeight > viewportHeight) {
      top = rect.top - dropdownHeight - 4;
    }

    let left = rect.right - dropdownWidth;
    if (left < 0) {
      left = rect.left;
    }

    dropdown.style.top = `${top}px`;
    dropdown.style.left = `${left}px`;

    setTimeout(() => {
      dropdown.style.opacity = '1';
      dropdown.style.transform = 'translateY(0)';
    }, 10);
  }

  closeDropdown() {
    if (this.dropdownEl) {
      this.dropdownEl.style.opacity = '0';
      this.dropdownEl.style.transform = 'translateY(-8px)';

      setTimeout(() => {
        if (this.dropdownEl) {
          document.body.removeChild(this.dropdownEl);
          this.dropdownEl = null;
          this.activeDropdownRow = null;
        }
      }, 150);
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (this.dropdownEl && !this.dropdownEl.contains(event.target as Node)) {
      this.closeDropdown();
    }
  }

  showTooltip(event: MouseEvent, text: string) {
    this.hideTooltip();

    const tooltip = document.createElement('div');
    tooltip.className = 'floating-tooltip';
    tooltip.innerText = text;
    tooltip.style.position = 'fixed';
    tooltip.style.zIndex = '99999';
    tooltip.style.backgroundColor = FOREGROUND_COLOR;
    tooltip.style.color = 'black';
    tooltip.style.padding = '0.5rem 0.75rem';
    tooltip.style.borderRadius = '4px';
    tooltip.style.fontSize = '0.75rem';
    tooltip.style.maxWidth = '300px';
    tooltip.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.2)';
    tooltip.style.whiteSpace = 'normal';
    tooltip.style.wordWrap = 'break-word';

    document.body.appendChild(tooltip);
    this.tooltipEl = tooltip;

    const rect = (event.target as HTMLElement).getBoundingClientRect();
    tooltip.style.top = `${rect.top - tooltip.offsetHeight - 8}px`;
    tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
  }

  hideTooltip() {
    if (this.tooltipEl) {
      document.body.removeChild(this.tooltipEl);
      this.tooltipEl = null;
    }
  }

  onImageError(event: Event, fallbackIcon?: string): void {
    const img = event.target as HTMLImageElement;
    const iconName = fallbackIcon || 'hide_image';
    const iconWrapper = document.createElement('div');
    iconWrapper.className = img.className + ' avatar-fallback';
    const icon = document.createElement('span');
    icon.className = 'material-symbols-outlined';
    icon.textContent = iconName;
    iconWrapper.appendChild(icon);
    if (img.parentElement) {
      img.style.display = 'none';
      img.parentElement.appendChild(iconWrapper);
    }
  }


}