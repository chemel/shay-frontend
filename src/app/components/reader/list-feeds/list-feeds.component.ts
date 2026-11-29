
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgClass } from '@angular/common';
import { Category } from '@models/category.model';
import { Feed } from '@models/feed.model';
import { CategoryService } from '@services/category.service';
import { FeedService } from '@services/feed.service';
import { NewsreaderService } from '@services/newsreader.service';

@Component({
  selector: 'app-list-feeds',
  templateUrl: './list-feeds.component.html',
  styleUrls: ['./list-feeds.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'block h-full' },
  imports: [NgClass]
})
export class ListFeedsComponent implements OnInit {

  public feedsCategoriesList: Category[] = [];
  public feedsList: Feed[] = [];
  public selectedFeed?: Feed;
  public filter = '';
  private collapsedCategories = new Set<string | undefined>();

  constructor(
    private newsreaderService: NewsreaderService,
    private categoryService: CategoryService,
    private feedService: FeedService
  ) { }

  ngOnInit(): void {
    this.categoryService.getAll().subscribe(categories => {
      this.feedsCategoriesList = categories;
    });

    this.feedService.getAll().subscribe(data => {
      this.feedsList = data;
    });
  }

  public getFeedsForCategory(category: Category): Feed[] {
    const term = this.filter.trim().toLowerCase();
    return this.feedsList.filter(f =>
      f.category?.id === category.id &&
      (!term || (f.title ?? '').toLowerCase().includes(term))
    );
  }

  public hasFilteredResults(): boolean {
    return this.feedsCategoriesList.some(c => this.getFeedsForCategory(c).length > 0);
  }

  public isCollapsed(category: Category): boolean {
    // Always show matches while searching
    return !this.filter && this.collapsedCategories.has(category.id);
  }

  public toggleCategory(category: Category): void {
    if (this.collapsedCategories.has(category.id)) {
      this.collapsedCategories.delete(category.id);
    } else {
      this.collapsedCategories.add(category.id);
    }
  }

  public selectFeed(feed: Feed) {
    this.selectedFeed = feed;
    this.newsreaderService.currentFeed.next(feed);
    this.newsreaderService.currentView.next('entries');
  }
}
