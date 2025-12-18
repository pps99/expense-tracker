import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExpenseService } from './services/expense.service';
import { Expense } from './models/expense.model';
import { Observable } from 'rxjs';
import { ExpenseFormComponent } from './expense-form/expense-form.component';
import { ExpenseListComponent } from './expense-list/expense-list.component';
import { DashboardComponent } from './dashboard/dashboard.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ExpenseFormComponent, ExpenseListComponent, DashboardComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  expenses$!: Observable<Expense[]>;
  currentView: 'dashboard' | 'form' = 'dashboard';

  constructor(private expenseService: ExpenseService) { }

  ngOnInit(): void {
    this.expenses$ = this.expenseService.getExpenses();
  }

  toggleView(): void {
    this.currentView = this.currentView === 'dashboard' ? 'form' : 'dashboard';
  }

  onExpenseAdded(expense: Omit<Expense, 'id'>): void {
    this.expenseService.addExpense(expense);
  }

  onDeleteExpense(id: string): void {
    this.expenseService.deleteExpense(id);
  }

  clearAllData(): void {
    if (confirm('Are you sure you want to reset all data? This will restore the demo expenses.')) {
      this.expenseService.clearAllData();
    }
  }
}
