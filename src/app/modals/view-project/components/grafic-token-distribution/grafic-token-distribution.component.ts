import { Component, Input, OnInit } from '@angular/core';
import { CommonModule }             from '@angular/common';
import { FormattNumberPipe }        from 'src/app/pipes/formatt-number.pipe';

interface TokenDistribution {
  label: string;
  percentage: number;
  amount: number;
  color: string;
}

interface ChartSegment {
  color: string;
  dashArray: string;
  dashOffset: number;
}

@Component({
  selector: 'app-grafic-token-distribution',
  templateUrl: './grafic-token-distribution.component.html',
  styleUrls: ['./grafic-token-distribution.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormattNumberPipe
  ]
})
export class GraficTokenDistributionComponent implements OnInit {
  @Input() tokenDistribution: any;

  total = 0;
  distributions: TokenDistribution[] = [];
  segments: ChartSegment[] = [];

  ngOnInit() {
    this.initializeDistributions();
    this.calculateSegments();
  }

  initializeDistributions() {
    if (!this.tokenDistribution) {
      console.warn('tokenDistribution data not provided');
      return;
    }

    // Calcular el total
    this.total =
      (this.tokenDistribution.for_sale || 0) +
      (this.tokenDistribution.refund_fund || 0) +
      (this.tokenDistribution.team_founder || 0) +
      (this.tokenDistribution.advisory_board || 0) +
      (this.tokenDistribution.humanitarian_aid || 0);

    // Mapear los datos al formato esperado con el orden correcto
    this.distributions = [
      {
        label: 'Team&founder',
        percentage: this.tokenDistribution.team_founder_percentage || 0,
        amount: this.tokenDistribution.team_founder || 0,
        color: '#fbbf24'
      },
      {
        label: 'Advisory board',
        percentage: this.tokenDistribution.advisory_board_percentage || 0,
        amount: this.tokenDistribution.advisory_board || 0,
        color: '#10b981'
      },
      {
        label: 'Refund fund',
        percentage: this.tokenDistribution.refund_fund_percentage || 0,
        amount: this.tokenDistribution.refund_fund || 0,
        color: '#f87171'
      },
      {
        label: 'For sale',
        percentage: this.tokenDistribution.for_sale_percentage || 0,
        amount: this.tokenDistribution.for_sale || 0,
        color: '#3b82f6'
      },
      {
        label: 'Humanitarian Aid',
        percentage: this.tokenDistribution.humanitarian_aid_percentage || 0,
        amount: this.tokenDistribution.humanitarian_aid || 0,
        color: '#cbd5e1'
      }
    ];
  }

  calculateSegments() {
    const circumference = 2 * Math.PI * 80;
    let currentOffset = 0;

    this.segments = this.distributions.map(dist => {
      const dashLength = (dist.percentage / 100) * circumference;
      const segment = {
        color: dist.color,
        dashArray: `${dashLength} ${circumference}`,
        dashOffset: -currentOffset
      };
      currentOffset += dashLength;
      return segment;
    });
  }
}
