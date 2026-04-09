import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-sm navbar-dark bg-dark">
      <div class="container-lg">
        <a class="navbar-brand fw-semibold" routerLink="/tasks">
          <i class="bi bi-check2-square me-2"></i>Task Manager
        </a>
        <ul class="navbar-nav ms-auto">
          <li class="nav-item">
            <a class="nav-link" routerLink="/tasks" routerLinkActive="active"
               [routerLinkActiveOptions]="{exact:true}">Tasks</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" routerLink="/tasks/new">New Task</a>
          </li>
        </ul>
      </div>
    </nav>
    <main>
      <router-outlet />
    </main>
  `,
})
export class App {
  title = 'tasks-spa';
}
