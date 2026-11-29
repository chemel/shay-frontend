import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgClass } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Category } from '@app/models/category.model';
import { Feed } from '@models/feed.model';
import { CategoryService } from '@services/category.service';
import { FeedService } from '@services/feed.service';
import { ToastModule } from '@openng/optimus-ui/toast';
import { MessageService } from '@openng/optimus-ui/api';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-new-feed',
  templateUrl: './new-feed.component.html',
  styleUrls: ['./new-feed.component.css'],
  imports: [NgClass, ReactiveFormsModule, RouterLink, ToastModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'block h-[calc(100vh-64px)] overflow-y-auto bg-slate-50' },
  providers: [MessageService]
})
export class NewFeedComponent implements OnInit {
  public form: FormGroup;
  public isLoading: boolean = false;
  public categories: Category[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private feedService: FeedService,
    private categoryService: CategoryService,
    private messageService: MessageService,
    private router: Router
  ) {
    this.form = this.formBuilder.group({
      url: ['', [Validators.required, Validators.pattern('^https?://[^\\s/$.?#].[^\\s]*$')]],
      category: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.categoryService.getAll().subscribe(categories => {
      this.categories = categories;
    });
  }

  public get urlInvalid(): boolean {
    const control = this.form.get('url');
    return !!control && control.invalid && control.touched && !!control.value;
  }

  public onSubmit() {
    if(this.form.valid) {
      this.isLoading = true;
      const formData = this.form.value as Feed;
      this.feedService.create(formData).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Flux ajouté',
            detail: 'Ses articles arriveront dans le lecteur.'
          });
          setTimeout(() => {
            this.router.navigate(['/reader']);
          }, 1500);
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: "Impossible d'ajouter ce flux. Vérifiez l'URL."
          });
          this.isLoading = false;
        }
      });
    }
  }
}
