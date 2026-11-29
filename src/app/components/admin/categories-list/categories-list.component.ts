import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Category } from '@app/models/category.model';
import { Feed } from '@app/models/feed.model';
import { CategoryService } from '@app/services/category.service';
import { FeedService } from '@app/services/feed.service';
import { ConfirmDialogModule } from '@openng/optimus-ui/confirmdialog';
import { ConfirmationService, MessageService } from '@openng/optimus-ui/api';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastModule } from '@openng/optimus-ui/toast';
import { AdminNavComponent } from '../admin-nav/admin-nav.component';

@Component({
  selector: 'app-categories-list',
  imports: [ConfirmDialogModule, ReactiveFormsModule, ToastModule, AdminNavComponent],
  providers: [ConfirmationService, MessageService],
  templateUrl: './categories-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'block h-[calc(100vh-64px)] overflow-y-auto bg-slate-50' },
  styleUrls: ['./categories-list.component.scss']
})
export class CategoriesListComponent implements OnInit {
  public categories: Category[] = [];
  public feeds: Feed[] = [];
  public categoryForm: FormGroup;
  public isLoading: boolean = false;
  public loading = true;

  constructor(
    private categoryService: CategoryService,
    private feedService: FeedService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private formBuilder: FormBuilder
  ) {
    this.categoryForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  ngOnInit(): void {
    this.loadCategories();
    this.feedService.getAll().subscribe(feeds => {
      this.feeds = feeds;
    });
  }

  public feedCount(category: Category): number {
    return this.feeds.filter(f => f.category?.id === category.id).length;
  }

  private loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: categories => {
        this.categories = categories;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  public addCategory(): void {
    if (this.categoryForm.valid) {
      this.isLoading = true;
      const newCategory = new Category();
      newCategory.name = this.categoryForm.get('name')?.value.trim();

      this.categoryService.create(newCategory).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Catégorie ajoutée',
            detail: newCategory.name
          });
          this.loadCategories();
          this.categoryForm.reset();
          this.isLoading = false;
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: "Impossible d'ajouter la catégorie."
          });
          this.isLoading = false;
        }
      });
    }
  }

  public deleteCategory(category: Category): void {
    const count = this.feedCount(category);
    this.confirmationService.confirm({
      message: count
        ? `La catégorie « ${category.name} » contient ${count} flux.`
        : `La catégorie « ${category.name} » sera supprimée.`,
      header: 'Supprimer cette catégorie ?',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Supprimer',
      rejectLabel: 'Annuler',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-secondary p-button-text',
      accept: () => {
        this.categoryService.delete(category).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Catégorie supprimée',
              detail: category.name
            });
            this.loadCategories();
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erreur',
              detail: 'Impossible de supprimer la catégorie.'
            });
          }
        });
      }
    });
  }
}
