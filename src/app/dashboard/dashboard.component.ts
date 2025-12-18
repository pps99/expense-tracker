import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart } from 'chart.js';
import { Subscription } from 'rxjs';
import { ExpenseService } from '../services/expense.service';
import { ChartService } from '../services/chart.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})

export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('categoryChart') categoryChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('monthlyChart') monthlyChartRef!: ElementRef<HTMLCanvasElement>;

  totalExpenses = 0;
  categoriesCount = 0;
  transactionsCount = 0;
  avgPerDay = 0;
  categoryData: any[] = [];
  monthlyData: any[] = [];
  categoryColors: string[] = [];

  private categoryChart: Chart | null = null;
  private monthlyChart: Chart | null = null;
  private subscriptions = new Subscription();

  constructor(
    private expenseService: ExpenseService,
    private chartService: ChartService
  ) { }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initializeCharts();
    }, 100);
  }

  ngOnDestroy(): void {
    this.chartService.destroyChart(this.categoryChart);
    this.chartService.destroyChart(this.monthlyChart);
    this.subscriptions.unsubscribe();
  }

  private loadDashboardData(): void {
    this.subscriptions.add(
      this.expenseService.getTotalExpenses().subscribe(total => {
        this.totalExpenses = total;
      })
    );

    this.subscriptions.add(
      this.expenseService.getExpenses().subscribe(expenses => {
        this.transactionsCount = expenses.length;

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const recentExpenses = expenses.filter(e => new Date(e.date) >= thirtyDaysAgo);
        const recentTotal = recentExpenses.reduce((sum, e) => sum + e.amount, 0);
        this.avgPerDay = recentExpenses.length > 0 ? recentTotal / 30 : 0;
      })
    );

    this.subscriptions.add(
      this.expenseService.getCategorySummary().subscribe(summary => {
        this.categoryData = summary;
        this.categoriesCount = summary.length;
        this.updateCharts();
      })
    );

    this.subscriptions.add(
      this.expenseService.getMonthlyData().subscribe(data => {
        this.monthlyData = data.slice(0, 6).reverse();
        this.updateCharts();
      })
    );
  }

  private initializeCharts(): void {
    this.categoryColors = this.chartService.getCategoryColors();
    this.updateCharts();
  }

  private updateCharts(): void {
    if (!this.categoryChartRef || !this.monthlyChartRef) return;

    if (this.categoryData.length > 0) {
      this.chartService.destroyChart(this.categoryChart);

      const labels = this.categoryData.map(c => c.category);
      const data = this.categoryData.map(c => c.total);
      const colors = this.categoryColors.slice(0, this.categoryData.length);

      this.categoryChart = this.chartService.createCategoryChart(
        this.categoryChartRef.nativeElement,
        labels,
        data,
        colors
      );
    }

    if (this.monthlyData.length > 0) {
      this.chartService.destroyChart(this.monthlyChart);

      const labels = this.monthlyData.map(m => m.month);
      const data = this.monthlyData.map(m => m.total);

      this.monthlyChart = this.chartService.createMonthlyChart(
        this.monthlyChartRef.nativeElement,
        labels,
        data
      );
    }
  }
}