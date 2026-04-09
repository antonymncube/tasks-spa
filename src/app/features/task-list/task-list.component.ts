import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { TaskService } from '../../services/task.service';
import { ApiErrorComponent } from '../../shared/api-error/api-error.component';
import { Task, SortDirection, ApiError, TaskListResponse, TASK_STATUS_LABELS, TASK_PRIORITY_LABELS } from '../../models/task.model';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, ApiErrorComponent],
  templateUrl: './task-list.component.html',
})
export class TaskListComponent implements OnInit, OnDestroy {
  private readonly taskService = inject(TaskService);
  private readonly destroy$ = new Subject<void>();

  readonly TASK_STATUS_LABELS = TASK_STATUS_LABELS;
  readonly TASK_PRIORITY_LABELS = TASK_PRIORITY_LABELS;

  searchControl = new FormControl('', { nonNullable: true });
  sortDir$ = new BehaviorSubject<SortDirection>('asc');

  tasks: Task[] = [];
  loading = false;
  error: ApiError | null = null;
  deleteLoadingId: number | null = null;
  deleteError: ApiError | null = null;

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.error = null;
    this.taskService.getTasks().subscribe({
      next: (result: TaskListResponse) => {
        this.tasks = result.tasks;
        this.loading = false;
      },
      error: (err: ApiError) => {
        this.error = err;
        this.loading = false;
      },
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  deleteTask(id: number): void {
    if (!confirm('Delete this task?')) return;
    this.deleteLoadingId = id;
    this.deleteError = null;
    this.taskService.deleteTask(id.toString()).subscribe({
      next: () => {
        this.deleteLoadingId = null;
        this.tasks = this.tasks.filter(t => t.id !== id);
      },
      error: (err: ApiError) => {
        this.deleteLoadingId = null;
        this.deleteError = err;
      },
    });
  }

  trackById(_: number, task: Task): number {
    return task.id;
  }

  statusBadgeClass(status: number): string {
    switch (status) {
      case 2: return 'bg-success'; // Done
      case 1: return 'bg-primary'; // InProgress
      default: return 'bg-warning text-dark'; // New
    }
  }

  formatDate(iso: string | null): string {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  isOverdue(task: Task): boolean {
    if (!task.dueDate || task.status === 2) return false; // Done
    return new Date(task.dueDate) < new Date();
  }
}
