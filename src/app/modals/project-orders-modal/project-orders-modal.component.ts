import { Component, Input, OnInit, OnDestroy, ViewChild }                              from '@angular/core';
import { CommonModule }                                                                from '@angular/common';
import { IonContent, IonInfiniteScroll, IonRefresher, IonIcon }                        from '@ionic/angular/standalone';
import { IonInfiniteScrollContent, IonRefresherContent }                               from '@ionic/angular/standalone';
import { InfiniteScrollCustomEvent, RefresherCustomEvent }                             from '@ionic/angular';
import { Subject, takeUntil }                                                          from 'rxjs';

import { HeaderComponent }                                                             from 'src/app/components/header/header.component';
import { TokenCardComponent }                                                          from '../view-project-trade/components/token-card/token-card.component';

import { Project }                                                                     from 'src/app/interfaces/projects/project';
import { Trade, TokenPercentageResponse }                                              from 'src/app/interfaces/exchange/exchange';
import { ExchangeService }                                                             from 'src/app/services/exchange.service';
import { ToastrService }                                                               from 'ngx-toastr';
import { FormattNumberPipe }                                                           from 'src/app/pipes/formatt-number.pipe';

interface Transaction {
  id: string;
  date: string;
  time: string;
  type: 'buy' | 'sell';
  amount: number;
  price: number;
  totalValue: number;
  tokenName: string;
  tokenSymbol: string;
  projectLogo?: string;
  walletFrom: string;
  walletTo: string;
}

@Component({
  selector: 'app-project-orders-modal',
  standalone: true,
  imports: [
    FormattNumberPipe,
    CommonModule,
    HeaderComponent,
    TokenCardComponent,
    IonContent,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonRefresher,
    IonRefresherContent,
  ],
  templateUrl: './project-orders-modal.component.html',
  styleUrls: ['./project-orders-modal.component.scss'],
})
export class ProjectOrdersModalComponent implements OnInit, OnDestroy {
  @Input() project: Project = {} as Project;
  @ViewChild(IonInfiniteScroll) infiniteScroll!: IonInfiniteScroll;

  // Trade / token data
  trade: Trade = {} as Trade;
  tokenPercentageData: TokenPercentageResponse = {
    percentage: 0,
    currentPrice: 0,
    previousPrice: 0
  };

  // Transactions state
  transactions: Transaction[] = [];
  isLoading = false;
  hasMoreData = true;

  private readonly ITEMS_PER_PAGE = 20;
  private currentOffset = 0;
  private totalTransactions = 0;
  private destroy$ = new Subject<void>();

  constructor(
    private exchangeService: ExchangeService,
    private toastr: ToastrService,
  ) {}

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  ngOnInit(): void {
    this.loadProjectData();
    this.subscribeToTradeData();
    this.subscribeToTokenPercentage();
    this.loadTransactions(true);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.exchangeService.resetTradeData();
  }

  // ─── Token card data ──────────────────────────────────────────────────────

  private loadProjectData(showSpinner: boolean = true): void {
    if (!this.project?.id) return;

    this.exchangeService.loadCompleteTradeData(this.project.id, showSpinner).subscribe({
      error: () => this.toastr.error('Error loading project data', 'Error')
    });

    this.exchangeService.loadTokenPercentage(this.project.id, 'day', showSpinner);
  }

  private subscribeToTradeData(): void {
    this.exchangeService.tradeData$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => this.trade = data);
  }

  private subscribeToTokenPercentage(): void {
    this.exchangeService.tokenPercentageData$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => this.tokenPercentageData = data);
  }

  // ─── Transactions logic ───────────────────────────────────────────────────

  loadTransactions(reset: boolean = false): void {
    if (this.isLoading) return;

    if (reset) {
      this.transactions = [];
      this.currentOffset = 0;
      this.hasMoreData = true;
    }

    this.isLoading = true;

    this.exchangeService.getUserOrdersAndProyect(
      this.project.id,
      'all',
      this.ITEMS_PER_PAGE,
      this.currentOffset
    ).subscribe({
      next: (response) => {
        const newTransactions = this.mapApiToTransactions(response.data);
        this.transactions = reset ? newTransactions : [...this.transactions, ...newTransactions];
        this.totalTransactions = response.metadata?.total ?? response.total ?? 0;
        this.hasMoreData = this.transactions.length < this.totalTransactions;
        this.isLoading = false;
      },
      error: () => {
        this.toastr.error('Error loading transactions', 'Error');
        this.isLoading = false;
        this.hasMoreData = false;
      }
    });
  }

  onIonInfinite(event: InfiniteScrollCustomEvent): void {
    if (!this.hasMoreData || this.isLoading) {
      event.target.complete();
      return;
    }

    this.currentOffset += 1;

    this.exchangeService.getUserOrdersAndProyect(
      this.project.id,
      'all',
      this.ITEMS_PER_PAGE,
      this.currentOffset
    ).subscribe({
      next: (response) => {
        const newTransactions = this.mapApiToTransactions(response.data);
        this.transactions = [...this.transactions, ...newTransactions];
        const total = response.metadata?.total ?? response.total ?? 0;
        this.hasMoreData = this.transactions.length < total;
        event.target.complete();
      },
      error: () => {
        this.toastr.error('Error loading more transactions', 'Error');
        event.target.complete();
      }
    });
  }

  handleRefresh(event: RefresherCustomEvent): void {
    this.currentOffset = 0;
    this.hasMoreData = true;

    this.loadProjectData(false);

    this.exchangeService.getUserOrdersAndProyect(
      this.project.id,
      'all',
      this.ITEMS_PER_PAGE,
      this.currentOffset
    ).subscribe({
      next: (response) => {
        this.transactions = this.mapApiToTransactions(response.data);
        this.totalTransactions = response.metadata?.total ?? response.total ?? 0;
        this.hasMoreData = this.transactions.length < this.totalTransactions;
        this.toastr.success('Transactions refreshed', 'Success');
        event.target.complete();
      },
      error: () => {
        this.toastr.error('Error refreshing transactions', 'Error');
        event.target.complete();
      }
    });
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────


  private mapApiToTransactions(apiItems: any[]): Transaction[] {
    const currentUserId = this.getCurrentUserId();

    return apiItems.map((item: any) => {
      const amount     = this.parseNumber(item.amount);
      const price      = this.parseNumber(item.price);
      const totalValue = amount * price;

      return {
        id:          item.id || '',
        date:        this.formatDate(item.createdAt),
        time:        this.formatTime(item.createdAt),
        type:        item.userIdFrom === currentUserId ? 'sell' : 'buy',
        amount,
        price,
        totalValue,
        tokenName:   this.project?.name || 'Unknown',
        tokenSymbol: this.project?.initial || 'N/A',
        projectLogo: this.project?.logo || this.project?.logoUrl || '',
        walletFrom:  item.walletFrom || '',
        walletTo:    item.walletTo || '',
      };
    });
  }

  private getCurrentUserId(): string | null {
    try {
      const user = localStorage.getItem('appUnika_user');
      if (!user) return null;
      return JSON.parse(user)?.userID || null;
    } catch {
      return null;
    }
  }

  private parseNumber(value: any): number {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const parsed = parseFloat(value);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  }

  private formatNumberWithDecimals(value: any, maxDecimals: number = 5): string {
    return this.parseNumber(value).toFixed(maxDecimals).replace('.', ',');
  }

  private formatDate(dateString: string): string {
    if (!dateString) return '';
    const d = new Date(dateString);
    return [
      String(d.getDate()).padStart(2, '0'),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getFullYear()).slice(-2)
    ].join('.');
  }

  private formatTime(dateString: string): string {
    if (!dateString) return '';
    const d = new Date(dateString);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  get percentageDisplay(): string {
    const p = this.tokenPercentageData.percentage;
    return `${p >= 0 ? '+' : ''}${p.toFixed(1)}%`;
  }

  get percentageClass(): string {
    return this.tokenPercentageData.percentage >= 0 ? 'positive' : 'negative';
  }
}
