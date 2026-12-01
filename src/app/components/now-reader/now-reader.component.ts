import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, Subscription, switchMap, tap } from 'rxjs';
import { Category } from '@app/models/category.model';
import { CategoryService } from '@app/services/category.service';
import { EntryService } from '@app/services/entry.service';
import { Entry } from '@app/models/entry.model';
import { excerpt, hostname } from '@app/utils/html';

const EXCERPT_LENGTH = 220;

interface EntryView {
  entry: Entry;
  excerpt: string;
  hostname: string;
}

interface EntryGroup {
  label: string;
  items: EntryView[];
}

@Component({
  selector: 'app-now-reader',
  imports: [CommonModule],
  templateUrl: './now-reader.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'block h-[calc(100vh-64px)]' },
  styleUrl: './now-reader.component.scss'
})
export class NowReaderComponent implements OnInit, OnDestroy {

  public categories: Category[] = [];
  public selectedCategory: Category | null = null;
  public entries: Entry[] = [];
  public selectedEntry: Entry | null = null;
  public loading = false;
  public unreadOnly = false;
  public groups: EntryGroup[] = [];
  public markingAll = false;
  /** Number of unread entries per category id. */
  public unreads: Record<string, number> = {};

  private categorySelected = new Subject<Category>();
  private subscription?: Subscription;

  constructor(
    private categoryService: CategoryService,
    private entryService: EntryService
  ) { }

  ngOnInit(): void {
    this.categoryService.getAll().subscribe(categories => {
      this.categories = categories;
      categories.forEach(category => this.refreshUnreads(category.id!));
    });

    this.subscription = this.categorySelected.pipe(
      tap(() => this.loading = true),
      switchMap(category => this.entryService.getEntriesByCategory(category.id!))
    ).subscribe({
      next: entries => {
        this.entries = entries;
        this.loading = false;
        this.buildGroups();
      },
      error: () => this.loading = false
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  public get unreadCount(): number {
    return this.entries.filter(e => !e.readed).length;
  }

  onCategorySelect(category: Category): void {
    this.selectedCategory = category;
    this.categorySelected.next(category);
  }

  toggleUnreadOnly(): void {
    this.unreadOnly = !this.unreadOnly;
    this.buildGroups();
  }

  onEntrySelect(entry: Entry): void {
    entry.readed = true;
    this.selectedEntry = entry;
    const categoryId = this.selectedCategory?.id;
    this.entryService.read(entry).subscribe(() => {
      if (categoryId) {
        this.refreshUnreads(categoryId);
      }
    });
    window.open(entry.permalink, '_blank', 'noopener');
  }

  private refreshUnreads(categoryId: string): void {
    this.categoryService.getUnreads(categoryId).subscribe(count => {
      this.unreads[categoryId] = count;
    });
  }

  /** Unread entries of the selected category (server count, falls back to loaded entries). */
  public get selectedUnreads(): number {
    const id = this.selectedCategory?.id;
    return (id ? this.unreads[id] : undefined) ?? this.unreadCount;
  }

  markCategoryAsRead(): void {
    const category = this.selectedCategory;
    if (!category?.id || this.markingAll) {
      return;
    }
    this.markingAll = true;
    this.categoryService.readMany([category]).subscribe({
      next: () => {
        // Only update local entries if the user is still on the same category
        if (this.selectedCategory?.id === category.id) {
          this.entries.forEach(entry => entry.readed = true);
        }
        this.refreshUnreads(category.id!);
        this.markingAll = false;
        this.buildGroups();
      },
      error: () => this.markingAll = false
    });
  }

  /** Groups entries by day, newest first. */
  private buildGroups(): void {
    const visible = this.entries
      .filter(e => !this.unreadOnly || !e.readed)
      .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));

    const groups = new Map<string, EntryGroup>();
    for (const entry of visible) {
      const label = this.dayLabel(entry.date);
      if (!groups.has(label)) {
        groups.set(label, { label, items: [] });
      }
      groups.get(label)!.items.push({
        entry,
        excerpt: excerpt(entry.content, EXCERPT_LENGTH),
        hostname: hostname(entry.permalink)
      });
    }
    this.groups = [...groups.values()];
  }

  private dayLabel(date?: Date): string {
    if (!date) {
      return 'Sans date';
    }
    const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const diffDays = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86_400_000);
    if (diffDays === 0) {
      return "Aujourd'hui";
    }
    if (diffDays === 1) {
      return 'Hier';
    }
    return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }
}
