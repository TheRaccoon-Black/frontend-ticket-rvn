import { Component, Input, Output, EventEmitter } from '@angular/core';

export interface FilterTab {
  label: string;
  value: string | number | null;
  /** Optional count shown as a small badge next to the tab label */
  count?: number | null;
}

/**
 * Unified filter tabs component.
 *
 * CSS classes (unified, in styles.css):
 *   .filter-tabs (container), .filter-tab (button), .filter-tab--active
 *
 * Replaces: .ev-filter-tabs/.ev-filter-tab, .ticket-filter-tabs/.ticket-filter-tab,
 *           .admin-filter-tabs/.admin-filter-tab
 *
 * Usage:
 *   <app-filter-tabs [tabs]="filterTabs" [active]="activeFilter" (selected)="onFilter($event)" />
 */
@Component({
  standalone: true,
  selector: 'app-filter-tabs',
  template: `
    <div class="filter-tabs">
      @for (tab of tabs; track tab.value) {
        <button
          class="filter-tab"
          [class.filter-tab--active]="tab.value === active"
          (click)="selected.emit(tab.value)"
          type="button">
          {{ tab.label }}
          @if (tab.count != null) {
            <span class="filter-tab-count">{{ tab.count }}</span>
          }
        </button>
      }
    </div>
  `,
})
export class FilterTabsComponent {
  @Input() tabs: FilterTab[] = [];
  @Input() active: string | number | null = null;
  @Output() selected = new EventEmitter<string | number | null>();
}
