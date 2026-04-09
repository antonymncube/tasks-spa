import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import {
  Task,
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskListParams,
  TaskListResponse,
  TaskResponse,
  TASK_STATUS_LABELS,
  TASK_PRIORITY_LABELS,
  ApiError,
  ProblemDetails,
} from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/Tasks`;
  private readonly headers = new HttpHeaders({
    'accept': 'application/json',
    'x-api-key': environment.apiKey,
  });

  getTasks(): Observable<TaskListResponse> {
    return this.http
      .get<{ tasks: TaskResponse[] }>(this.base, { headers: this.headers })
      .pipe(
        map(response => ({
          tasks: response.tasks.map(task => ({
            ...task,
            status: this.mapStatusToNumber(task.status),
            priority: this.mapPriorityToNumber(task.priority),
          })) as Task[],
        })),
        catchError(this.handleError)
      );
  }

  getTask(id: string): Observable<Task> {
    return this.http
      .get<Task>(`${this.base}/${id}`, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  createTask(body: CreateTaskRequest): Observable<Task> {
    const normalized = this.normalizePayload(body);
    return this.http
      .post<Task>(this.base, normalized, { headers: this.headers })
      .pipe(
        catchError(err => {
          console.error('Create task error response:', err);
          return this.handleError(err);
        })
      );
  }

  updateTask(id: string, body: UpdateTaskRequest): Observable<Task> {
    const normalized = this.normalizePayload(body);
    return this.http
      .put<Task>(`${this.base}/${id}`, normalized, { headers: this.headers })
      .pipe(
        catchError(err => {
          console.error('Update task error response:', err);
          return this.handleError(err);
        })
      );
  }

  deleteTask(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.base}/${id}`, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  private mapStatusToNumber(status: string): 0 | 1 | 2 {
    switch (status) {
      case 'New': return 0;
      case 'InProgress': return 1;
      case 'Done': return 2;
      default: return 0;
    }
  }

  private mapPriorityToNumber(priority: string): 0 | 1 | 2 {
    switch (priority) {
      case 'Low': return 0;
      case 'Medium': return 1;
      case 'High': return 2;
      default: return 1;
    }
  }

  private convertStatusToString(status: number): string {
    const result = (() => {
      switch (status) {
        case 0: return 'New';
        case 1: return 'InProgress';
        case 2: return 'Done';
        default: return 'New';
      }
    })();
    return result;
  }

  private convertPriorityToString(priority: number): string {
    const result = (() => {
      switch (priority) {
        case 0: return 'Low';
        case 1: return 'Medium';
        case 2: return 'High';
        default: return 'Medium';
      }
    })();
    return result;
  }

  private normalizePayload(body: any): any {
    let status = body.status;
    let priority = body.priority;

    if (typeof status === 'string') {
      status = this.mapStatusToNumber(status);
    }
    if (typeof priority === 'string') {
      priority = this.mapPriorityToNumber(priority);
    }

    return {
      ...body,
      status,
      priority,
    };
  }

  private convertEnumsToStrings(body: any): any {
    return body;
  }

  private handleError(err: HttpErrorResponse): Observable<never> {
    let problem: ProblemDetails = {
      title: 'An unexpected error occurred.',
      detail: err.message,
      status: err.status,
    };

    if (err.error && typeof err.error === 'object') {
      problem = { ...problem, ...err.error };
    } else if (typeof err.error === 'string' && err.error.length > 0) {
      problem.detail = err.error;
    }

    const apiError: ApiError = { status: err.status, problem };
    return throwError(() => apiError);
  }
}
