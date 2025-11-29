import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { DataService } from '../../services/data.service';
import { Category, ItemCreate } from '../../models/item.model';

@Component({
  selector: 'app-create-item',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="container">
      <a routerLink="/" class="back-link">← Back to Catalog</a>
      
      <div class="card form-card">
        <h1>Add New Item</h1>
        
        <form [formGroup]="itemForm" (ngSubmit)="onSubmit()">
          <!-- Title -->
          <div class="form-group">
            <label for="title">Title *</label>
            <input
              type="text"
              id="title"
              formControlName="title"
              class="input"
            />
            @if (itemForm.controls.title.touched && itemForm.controls.title.errors?.['required']) {
              <div class="error-msg">
                Title is required.
              </div>
            }
            @if (itemForm.controls.title.touched && itemForm.controls.title.errors?.['minlength']) {
              <div class="error-msg">
                Title must be at least 3 characters.
              </div>
            }
            @if (itemForm.controls.title.touched && itemForm.controls.title.errors?.['pattern']) {
              <div class="error-msg">
                Special characters &lt; &gt; {{ '{' }} {{ '}' }} [ ] are not allowed.
              </div>
            }
          </div>

          <!-- Description -->
          <div class="form-group">
            <label for="description">Description *</label>
            <textarea
              id="description"
              formControlName="description"
              class="input"
              rows="4"
            ></textarea>
            @if (itemForm.controls.description.touched && itemForm.controls.description.errors?.['required']) {
              <div class="error-msg">
                Description is required.
              </div>
            }
            @if (itemForm.controls.description.touched && itemForm.controls.description.errors?.['minlength']) {
              <div class="error-msg">
                Description must be at least 10 characters.
              </div>
            }
            @if (itemForm.controls.description.touched && itemForm.controls.description.errors?.['pattern']) {
              <div class="error-msg">
                Special characters &lt; &gt; {{ '{' }} {{ '}' }} [ ] are not allowed.
              </div>
            }
          </div>

          <!-- Category -->
          <div class="form-group">
            <label for="category">Category *</label>
            <select
              id="category"
              formControlName="category"
              class="input"
            >
              <option [ngValue]="null" disabled>Select a category</option>
              @for (cat of categories; track cat) {
                <option [ngValue]="cat">{{ cat }}</option>
              }
            </select>
            @if (itemForm.controls.category.touched && itemForm.controls.category.errors?.['required']) {
              <div class="error-msg">
                Category is required.
              </div>
            }
          </div>

          <!-- Tags -->
          <div class="form-group">
            <label for="tags">Tags (comma separated)</label>
            <input
              type="text"
              id="tags"
              formControlName="tags"
              class="input"
              placeholder="e.g. gaming, wireless, sale"
            />
            <p class="hint">Tags will be trimmed and duplicates removed.</p>
          </div>

          <div class="actions">
            <button type="button" routerLink="/" class="btn secondary">Cancel</button>
            <button type="submit" class="btn" [disabled]="itemForm.invalid">Create Item</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .back-link {
      display: inline-block;
      margin-bottom: var(--space-lg);
      color: var(--color-text-muted);
      text-decoration: none;
    }
    .back-link:hover { color: var(--color-primary); }

    .form-card {
      max-width: 600px;
      margin: 0 auto;
    }

    h1 { margin-top: 0; margin-bottom: var(--space-xl); }

    .form-group {
      margin-bottom: var(--space-lg);
    }

    label {
      display: block;
      margin-bottom: var(--space-sm);
      font-weight: 500;
    }

    .input {
      width: 100%;
    }

    textarea.input {
      resize: vertical;
    }

    .hint {
      color: var(--color-text-muted);
      font-size: 0.875rem;
      margin-top: var(--space-xs);
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--space-md);
      margin-top: var(--space-xl);
    }

    .btn.secondary {
      background: transparent;
      border: 1px solid var(--color-border);
    }
    .btn.secondary:hover {
      background: var(--color-surface-hover);
    }
  `]
})
export class CreateItemComponent {
  private dataService = inject(DataService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  categories = Object.values(Category);

  itemForm = this.fb.group({
    title: ['', [
      Validators.required,
      Validators.minLength(3),
      Validators.pattern(/^[^<>{}[\]]*$/)
    ]],
    description: ['', [
      Validators.required,
      Validators.minLength(10),
      Validators.pattern(/^[^<>{}[\]]*$/)
    ]],
    category: [null as Category | null, Validators.required],
    tags: ['']
  });

  onSubmit() {
    if (this.itemForm.invalid) return;

    const formValue = this.itemForm.value;

    // Process tags: split by comma, trim, remove empty, remove duplicates
    const tags = (formValue.tags || '')
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const uniqueTags = [...new Set(tags)];

    const newItem: ItemCreate = {
      title: formValue.title!,
      description: formValue.description!,
      category: formValue.category!,
      tags: uniqueTags
    };

    this.dataService.addItem(newItem);
    this.router.navigate(['/']);
  }
}
