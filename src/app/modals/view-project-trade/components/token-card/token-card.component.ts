import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule }                        from '@angular/common';
import { IonicModule }                         from '@ionic/angular';
import { FormattNumberPipe }                   from 'src/app/pipes/formatt-number.pipe';
import { ExchangeService }                     from 'src/app/services/exchange.service';
import { Subject, takeUntil }                  from 'rxjs';
import { Trade, TokenPercentageResponse }      from 'src/app/interfaces/exchange/exchange';
import { Project }                             from 'src/app/interfaces/projects/project';

@Component({
  selector: 'app-token-card',
  standalone: true,
  imports: [
    CommonModule,
    IonicModule,
    FormattNumberPipe
  ],
  templateUrl: './token-card.component.html',
  styleUrls: ['./token-card.component.scss']
})
export class TokenCardComponent implements OnInit, OnDestroy {
  @Input() project: Project = {} as Project;

  trade: Trade = {} as Trade;
  tokenPercentageData: TokenPercentageResponse = {
    percentage: 0,
    currentPrice: 0,
    previousPrice: 0
  };

  private destroy$ = new Subject<void>();

  constructor(private exchangeService: ExchangeService) {}

  ngOnInit() {
    this.subscribeToTradeData();
    this.subscribeToTokenPercentage();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  private subscribeToTradeData(): void {
    this.exchangeService.tradeData$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.trade = data;
        }
      });
  }
  private subscribeToTokenPercentage(): void {
    this.exchangeService.tokenPercentageData$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.tokenPercentageData = data;
        }
      });
  }
  get tokenName(): string {
    const name = this.trade.balanceTokensProject?.project?.name || this.project.name || 'Unknown Token';
    const initial = this.trade.balanceTokensProject?.project?.initial || this.project.initial || 'N/A';
    return `${name} (${initial})`;
  }
  get tokenLogo(): string {
    return this.trade.balanceTokensProject?.project?.logo ||
           this.project.logo ||
           'https://placehold.co/40x40?text=?';
  }

  get userTokens(): number {
    return this.trade.balanceTokensProject?.tokensAmount ?? 0;
  }

  get userTokenValue(): number {
    const tokens = this.userTokens;
    const lastPrice = this.trade.tokenTradingSummary?.lastPrice ?? 0;
    return tokens * lastPrice;
  }

  get tokenSupply(): number {
    return this.trade.tokenTradingSummary?.circulatingSupply ?? 0;
  }

  get percentageDisplay(): string {
    const percentage = this.tokenPercentageData.percentage;
    const sign = percentage >= 0 ? '+' : '';
    return `${sign}${percentage.toFixed(1)}%`;
  }

  get isPositiveChange(): boolean {
    return this.tokenPercentageData.percentage >= 0;
  }

  get changeClass(): string {
    return this.isPositiveChange
      ? 'token-card__change-value--positive'
      : 'token-card__change-value--negative';
  }

  get changeIcon(): string {
    return this.isPositiveChange
      ? 'arrow-up-outline'
      : 'arrow-down-outline';
  }
}
