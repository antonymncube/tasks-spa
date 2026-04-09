import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiError } from '../../models/task.model';

@Component({
  selector: 'app-api-error',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="error" class="alert alert-danger" role="alert">
      <div class="d-flex align-items-start gap-2">
        <i class="bi bi-exclamation-triangle-fill flex-shrink-0 mt-1"></i>
        <div>
          <strong>{{ title }}</strong>
          <div *ngIf="detail" class="mt-1 small">{{ detail }}</div>
          <ul *ngIf="fieldErrors.length" class="mb-0 mt-1 small ps-3">
            <li *ngFor="let fe of fieldErrors">
              <strong>{{ fe.field }}:</strong> {{ fe.messages.join(', ') }}
            </li>
          </ul>
        </div>
      </div>
    </div>
  `,
})
export class ApiErrorComponent {
  @Input() error: ApiError | null = null;

  get title(): string {
    return this.error?.problem?.title ?? `Error ${this.error?.status ?? ''}`;
  }

  get detail(): string | null {
    const d = this.error?.problem?.detail ?? null;
    // Avoid repeating the title
    return d === this.title ? null : d;
  }

  get fieldErrors(): { field: string; messages: string[] }[] {
    const errors = this.error?.problem?.errors;
    if (!errors) return [];
    return Object.entries(errors).map(([field, messages]) => ({ field, messages }));
  }
}
