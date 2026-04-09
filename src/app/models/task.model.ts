export type TaskStatus = 0 | 1 | 2;
export type TaskPriority = 0 | 1 | 2;
export type SortDirection = 'asc' | 'desc';

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  0: 'New',
  1: 'InProgress',
  2: 'Done',
};

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  0: 'Low',
  1: 'Medium',
  2: 'High',
};

export interface Task {
  id: number;
  title: string;
  description: string;
  dueDate: string | null; // ISO date string
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: string;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  dueDate?: string;
  status: TaskStatus;
  priority: TaskPriority;
}

export interface UpdateTaskRequest {
  title: string;
  description?: string;
  dueDate?: string;
  status: TaskStatus;
  priority: TaskPriority;
}

export interface TaskListParams {
  q?: string;
  sortBy?: 'dueDate';
  sortDir?: SortDirection;
  page?: number;
  pageSize?: number;
}

export interface TaskListResponse {
  tasks: Task[];
}

export interface TaskResponse {
  id: number;
  title: string;
  description: string;
  dueDate: string | null;
  status: string;
  priority: string;
  createdAt: string;
}


export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
  [key: string]: any; // Allow additional properties from server errors
}

export interface ApiError {
  status: number;
  problem: ProblemDetails;
}
