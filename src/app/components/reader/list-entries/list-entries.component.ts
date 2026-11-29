import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription, switchMap, tap } from 'rxjs';
import { Entry } from '@app/models/entry.model';
import { Feed } from '@app/models/feed.model';
import { EntryService } from '@services/entry.service';
import { NewsreaderService } from '@services/newsreader.service';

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
    let excerpt = this.excerpts.get(entry);
    if (excerpt === undefined) {
      // DOMParser produces an inert document: no scripts run, no images load
      const text = new DOMParser().parseFromString(entry.content ?? '', 'text/html').body.textContent ?? '';
      const clean = text.replace(/\s+/g, ' ').trim();
      excerpt = clean.length > EXCERPT_LENGTH ? clean.slice(0, EXCERPT_LENGTH).trimEnd() + '…' : clean;
      this.excerpts.set(entry, excerpt);
    }
    return excerpt;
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
