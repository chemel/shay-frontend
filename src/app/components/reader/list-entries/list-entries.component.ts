import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription, switchMap, tap } from 'rxjs';
import { Entry } from '@app/models/entry.model';
import { Feed } from '@app/models/feed.model';
import { EntryService } from '@services/entry.service';
import { NewsreaderService } from '@services/newsreader.service';
import { excerpt } from '@app/utils/html';

const EXCERPT_LENGTH = 180;

@Component({
  selector: 'app-list-entries',
  imports: [CommonModule],
  templateUrl: './list-entries.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'block h-full' },
  styleUrls: ['./list-entries.component.css']
})
export class ListEntriesComponent implements OnInit, OnDestroy {

  public subscriptions: Subscription[] = [];
  public entriesList: Entry[] = [];
  public selectedEntry?: Entry;
  public currentFeed?: Feed;
  public loading = false;
  private excerpts = new Map<Entry, string>();

  constructor(
    private newsreaderService: NewsreaderService,
    private entryService: EntryService
  ) { }

  public ngOnInit(): void {
    this.subscriptions.push(
      this.newsreaderService.currentFeed$.pipe(
        tap(feed => {
          this.currentFeed = feed;
          this.loading = true;
        }),
        switchMap(feed => this.entryService.getEntries(feed.id!))
      ).subscribe({
        next: entries => {
          this.entriesList = entries;
          this.excerpts.clear();
          this.loading = false;
        },
        error: () => this.loading = false
      })
    );
  }

  public ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  public get unreadCount(): number {
    return this.entriesList.filter(e => !e.readed).length;
  }

  public getExcerpt(entry: Entry): string {
    let value = this.excerpts.get(entry);
    if (value === undefined) {
      value = excerpt(entry.content, EXCERPT_LENGTH);
      this.excerpts.set(entry, value);
    }
    return value;
  }

  public backToFeeds(): void {
    this.newsreaderService.currentView.next('feeds');
  }

  public selectEntry(entry: Entry) {
    entry.readed = true;
    this.selectedEntry = entry;
    this.newsreaderService.currentEntry.next(entry);
    this.newsreaderService.currentView.next('reader');
    this.entryService.read(entry).subscribe();
  }
}
