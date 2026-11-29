import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgClass } from '@angular/common';
import { Subscription } from 'rxjs';
import { ListEntriesComponent } from '../list-entries/list-entries.component';
import { ShowEntryComponent } from '../show-entry/show-entry.component';
import { ListFeedsComponent } from '../list-feeds/list-feeds.component';
import { NewsreaderService } from '@app/services/newsreader.service';

type ViewType = 'feeds' | 'entries' | 'reader';

@Component({
  selector: 'app-layout-newsreader',
  templateUrl: './layout-newsreader.component.html',
  styleUrls: ['./layout-newsreader.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass, ListFeedsComponent, ListEntriesComponent, ShowEntryComponent]
})
export class LayoutNewsreaderComponent implements OnInit, OnDestroy {
  public currentView: ViewType = 'feeds';
  private subscription?: Subscription;

  constructor(
    private newsreaderService: NewsreaderService
  ) { }

  ngOnInit(): void {
    this.subscription = this.newsreaderService.currentView$.subscribe(view => {
      this.currentView = view;
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  public showFeeds(): void {
    this.currentView = 'feeds';
  }

  public showEntries(): void {
    this.currentView = 'entries';
  }

  public showReader(): void {
    this.currentView = 'reader';
  }
}
