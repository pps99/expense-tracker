import { Injectable } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

@Injectable({
    providedIn: 'root'
})
export class ChartService {
    constructor() {
        Chart.register(...registerables);
    }

    createCategoryChart(canvas: HTMLCanvasElement, labels: string[], data: number[], colors: string[]): Chart {
        return new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels,
                datasets: [{
                    data,
                    backgroundColor: colors,
                    borderColor: '#1a1f2e',
                    borderWidth: 3,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#0766c4ff',
                            font: {
                                family: 'Outfit',
                                size: 12
                            },
                            padding: 15,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: '#0a0e17',
                        titleColor: '#f0f4f8',
                        bodyColor: '#8b95a5',
                        borderColor: '#00d9ff',
                        borderWidth: 1,
                        padding: 12,
                        displayColors: true,
                        callbacks: {
                            label: (context) => {
                                const label = context.label || '';
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0) as number;
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                            }
                        }
                    }
                },
                animation: {
                    animateRotate: true,
                    animateScale: true,
                    duration: 1000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }

    createMonthlyChart(canvas: HTMLCanvasElement, labels: string[], data: number[]): Chart {
        return new Chart(canvas, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Monthly Expenses',
                    data,
                    backgroundColor: 'rgba(0, 217, 255, 0.8)',
                    borderColor: '#00d9ff',
                    borderWidth: 2,
                    borderRadius: 8,
                    hoverBackgroundColor: 'rgba(123, 47, 247, 0.8)',
                    hoverBorderColor: '#7b2ff7'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        border: {
                            display: false
                        },
                        grid: {
                            color: '#2a3144'
                        },
                        ticks: {
                            color: '#8b95a5',
                            font: {
                                family: 'JetBrains Mono',
                                size: 11
                            },
                            callback: (value) => '$' + value
                        }
                    },
                    x: {
                        border: {
                            display: false
                        },
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#8b95a5',
                            font: {
                                family: 'Outfit',
                                size: 12
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: '#0a0e17',
                        titleColor: '#f0f4f8',
                        bodyColor: '#8b95a5',
                        borderColor: '#00d9ff',
                        borderWidth: 1,
                        padding: 12,
                        callbacks: {
                            label: (context) => `Total: $${(context.parsed.y ?? 0).toFixed(2)}`
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }

    getCategoryColors(): string[] {
        return [
            '#00d9ff', // Cyan
            '#7b2ff7', // Purple
            '#00ff94', // Green
            '#ffb800', // Orange
            '#ff3366', // Pink
            '#00c9ff', // Light Blue
            '#a855f7', // Violet
            '#10b981', // Emerald
            '#f59e0b'  // Amber
        ];
    }

    destroyChart(chart: Chart | null): void {
        if (chart) {
            chart.destroy();
        }
    }
}
