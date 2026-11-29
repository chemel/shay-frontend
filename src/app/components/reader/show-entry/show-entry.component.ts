import { Component, ElementRef, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { NewsreaderService } from '@services/newsreader.service';
import { Entry } from '@app/models/entry.model';
import { SanitizeHtmlPipe } from '@app/pipes/sanitize-html.pipe';

const WORDS_PER_MINUTE = 220;

@Component({
  selector: 'app-show-entry',
  imports: [CommonModule, SanitizeHtmlPipe],
  templateUrl: './show-entry.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'block h-full' },
  styleUrls: ['./show-entry.component.css']
})
export class ShowEntryComponent implements OnInit, OnDestroy {

  @ViewChild('scroller') private scroller?: ElementRef<HTMLElement>;

  public entry?: Entry;
  public hostname = '';
  public readingTime = 0;
  private subscription?: Subscription;

  constructor(
    private newsreaderService: NewsreaderService,
  ) { }

  ngOnInit(): void {
    this.subscription = this.newsreaderService.currentEntry$.subscribe(entry => {
      this.entry = entry;
      this.hostname = this.getHostname(entry.permalink);
      this.readingTime = this.computeReadingTime(entry.content);
      this.scroller?.nativeElement.scrollTo({ top: 0 });
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  public backToEntries(): void {
    this.newsreaderService.currentView.next('entries');
  }

  private getHostname(url?: string): string {
    if (!url) {
      return '';
    }
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  }

  private computeReadingTime(html?: string): number {
    const text = new DOMParser().parseFromString(html ?? '', 'text/html').body.textContent ?? '';
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    return words ? Math.max(1, Math.round(words / WORDS_PER_MINUTE)) : 0;
  }
}
