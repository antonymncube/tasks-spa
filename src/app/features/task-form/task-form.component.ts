import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { ApiErrorComponent } from '../../shared/api-error/api-error.component';
import { Task, TaskStatus, TaskPriority, ApiError, TASK_STATUS_LABELS, TASK_PRIORITY_LABELS } from '../../models/task.model';

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 0, label: 'New' },
  { value: 1, label: 'In Progress' },
  { value: 2, label: 'Done' },
];

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 0, label: 'Low' },
  { value: 1, label: 'Medium' },
  { value: 2, label: 'High' },
];

// Custom validator to check for non-blank strings
function notBlankValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value) return null; // Let required validator handle null/undefined
  if (typeof value !== 'string') return null;
  return value.trim().length === 0 ? { notBlank: true } : null;
}

// Custom validator to check if date is in the future
function futureDateValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null; // Allow empty dates
  const date = new Date(control.value);
  const now = new Date();
  return date > now ? null : { pastDate: true };
}

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, ApiErrorComponent],
  templateUrl: './task-form.component.html',
})
export class TaskFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly statusOptions = STATUS_OPTIONS;
  readonly priorityOptions = PRIORITY_OPTIONS;

  form!: FormGroup;
  taskId: number | null = null;
  isEdit = false;
  loadingTask = false;
  saving = false;
  loadError: ApiError | null = null;
  saveError: ApiError | null = null;

  ngOnInit(): void {
    this.buildForm();
    const idParam = this.route.snapshot.paramMap.get('id');
    this.taskId = idParam ? +idParam : null;
    this.isEdit = !!this.taskId;

    if (this.isEdit && this.taskId) {
      this.loadTask(this.taskId);
    }
  }

  private buildForm(): void {
    this.form = this.fb.group({
      title: [
        '',
        [Validators.required, Validators.minLength(1), Validators.maxLength(200), notBlankValidator],
      ],
      description: [
        '',
        [Validators.required, Validators.maxLength(1000), notBlankValidator],
      ],
      dueDate: [null as string | null, [futureDateValidator]],
      status: [0 as TaskStatus, [Validators.required]],
      priority: [1 as TaskPriority, [Validators.required]],
    });
  }

  private loadTask(id: number): void {
    this.loadingTask = true;
    this.loadError = null;
    this.taskService.getTask(id.toString()).subscribe({
      next: (task: Task) => {
        this.form.patchValue({
          title: task.title,
          description: task.description ?? '',
          dueDate: task.dueDate ? task.dueDate.substring(0, 10) : null,
          status: task.status,
          priority: task.priority,
        });
        this.loadingTask = false;
      },
      error: (err: ApiError) => {
        this.loadError = err;
        this.loadingTask = false;
      },
    });
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const raw = this.form.getRawValue();
    
    const payload = {
      title: (raw.title ?? '').trim(),
      description: (raw.description ?? '').trim(),
      dueDate: raw.dueDate || null,
      status: raw.status as TaskStatus,
      priority: raw.priority as TaskPriority,
    };

    this.saving = true;
    this.saveError = null;

    const call$ = this.isEdit && this.taskId
      ? this.taskService.updateTask(this.taskId.toString(), payload)
      : this.taskService.createTask(payload);

    call$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/tasks']);
      },
      error: (err: ApiError) => {
        this.saving = false;
        this.saveError = err;
        // Set server validation errors on form controls
        if (err.problem['Title']) {
          this.form.get('title')?.setErrors({ server: err.problem['Title'] });
        }
        if (err.problem['Description']) {
          this.form.get('description')?.setErrors({ server: err.problem['Description'] });
        }
        if (err.problem['Status']) {
          this.form.get('status')?.setErrors({ server: err.problem['Status'] });
        }
        if (err.problem['Priority']) {
          this.form.get('priority')?.setErrors({ server: err.problem['Priority'] });
        }
        if (err.problem['DueDate']) {
          this.form.get('dueDate')?.setErrors({ server: err.problem['DueDate'] });
        }
      },
    });
  }

  field(name: string): AbstractControl {
    return this.form.get(name)!;
  }

  isInvalid(name: string): boolean {
    const c = this.field(name);
    return c.invalid && (c.dirty || c.touched);
  }

  get title(): string {
    return this.isEdit ? 'Edit Task' : 'New Task';
  }
}
