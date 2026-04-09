import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'tasks', pathMatch: 'full' },
  {
    path: 'tasks',
    loadComponent: () =>
      import('./features/task-list/task-list.component').then(m => m.TaskListComponent),
  },
  {
    path: 'tasks/new',
    loadComponent: () =>
      import('./features/task-form/task-form.component').then(m => m.TaskFormComponent),
  },
  {
    path: 'tasks/:id/edit',
    loadComponent: () =>
      import('./features/task-form/task-form.component').then(m => m.TaskFormComponent),
  },
  { path: '**', redirectTo: 'tasks' },
];
