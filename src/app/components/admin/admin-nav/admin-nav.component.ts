import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** Tabs shared by the admin pages. */
@Component({
  selector: 'app-admin-nav',
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <nav class="-mx-4 flex gap-1 overflow-x-auto border-b border-slate-200 px-4 sm:mx-0 sm:px-0">
      @for (tab of tabs; track tab.link) {
        <a [routerLink]="tab.link"
           routerLinkActive="!border-indigo-600 !text-indigo-700"
           class="-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 border-transparent px-3 py-2.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900">
          <i class="pi text-xs" [class]="tab.icon"></i>
          {{ tab.label }}
        </a>
      }
    </nav>
  `
})
export class AdminNavComponent {
  public tabs = [
    { label: 'Flux', icon: 'pi-list', link: '/admin/feeds' },
    { label: 'Catégories', icon: 'pi-tags', link: '/admin/categories' },
    { label: 'Import / Export', icon: 'pi-sync', link: '/admin/import-export' },
  ];
}
