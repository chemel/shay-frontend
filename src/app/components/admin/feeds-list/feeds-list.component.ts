import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Feed } from '@app/models/feed.model';
import { Category } from '@app/models/category.model';
import { FeedService } from '@app/services/feed.service';
import { CategoryService } from '@app/services/category.service';
import { ConfirmDialogModule } from '@openng/optimus-ui/confirmdialog';
import { ConfirmationService, MessageService } from '@openng/optimus-ui/api';
import { ToastModule } from '@openng/optimus-ui/toast';
import { AdminNavComponent } from '../admin-nav/admin-nav.component';

@Component({
  selector: 'app-feeds-list',
  imports: [
    RouterLink,
    ConfirmDialogModule,
    ToastModule,
    AdminNavComponent
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './feeds-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'block h-[calc(100vh-64px)] overflow-y-auto bg-slate-50' },
  styleUrls: ['./feeds-list.component.scss']
})
export class FeedsListComponent implements OnInit {
  public feedsList: Feed[] = [];
  public categories: Category[] = [];
  public loading = true;
  public filter = '';
  public categoryFilter = '';

  constructor(
    private feedService: FeedService,
    private categoryService: CategoryService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
  ) {
  }

  ngOnInit(): void {
    this.loadFeeds();
    this.categoryService.getAll().subscribe(categories => {
      this.categories = categories;
    });
  }

  public get filteredFeeds(): Feed[] {
    const term = this.filter.trim().toLowerCase();
    return this.feedsList
      .filter(f => !this.categoryFilter || f.category?.id === this.categoryFilter)
      .filter(f => !term
        || (f.title ?? '').toLowerCase().includes(term)
        || (f.url ?? '').toLowerCase().includes(term))
      .sort((a, b) => (a.title ?? '').localeCompare(b.title ?? ''));
  }

  private loadFeeds(): void {
    this.feedService.getAll().subscribe({
      next: feeds => {
        this.feedsList = feeds;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  public deleteFeed(feed: Feed): void {
    this.confirmationService.confirm({
      message: `Le flux « ${feed.title} » et ses articles seront supprimés.`,
      header: 'Supprimer ce flux ?',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Supprimer',
      rejectLabel: 'Annuler',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-secondary p-button-text',
      accept: () => {
        this.feedService.delete(feed).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Flux supprimé', detail: feed.title });
            this.loadFeeds();
          },
          error: () => {
            this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Impossible de supprimer le flux.' });
          }
        });
      }
    });
  }
}
