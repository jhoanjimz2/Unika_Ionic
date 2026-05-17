// trade.component.ts
import {
  Component,
  OnInit,
  OnDestroy,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { AlertOrderComponent } from '../alert-order/alert-order.component';
import { ModalController } from '@ionic/angular';
import { Project } from 'src/app/interfaces/projects/project';
import { ExchangeService } from 'src/app/services/exchange.service';
import { Observable, Subscription } from 'rxjs';
import {
  Trade,
  TokenPercentageResponse,
  CreateOrderRequest,
  Buy,
} from 'src/app/interfaces/exchange/exchange';
import { FormattNumberPipe } from 'src/app/pipes/formatt-number.pipe';
import { ToastrService } from 'ngx-toastr';
import { Wallet } from 'src/app/interfaces/wallet/wallet';
import { WalletService } from 'src/app/services/wallet.service';
import { DecimalValidatorDirective } from 'src/app/directives/decimal-validator.directive';
import { TokenTradingWebsocketService } from 'src/app/services/websocket.service';
import {
  trigger,
  state,
  style,
  transition,
  animate,
} from '@angular/animations';

type TimeRangeType = '1d' | '1w' | '1m' | '1y' | 'all';
type TypeOrder = 'buy' | 'sell';
type FilterType = 'day' | 'week' | 'month' | 'year' | 'all';
type TabType = 'trade' | 'analytics' | 'info' | 'orders';

interface OrderDisplay extends Partial<Buy> {
  isEmpty?: boolean;
  level: number;
  animationState?: 'stable' | 'new' | 'updated';
  orderKey?: string;
}

@Component({
  selector: 'app-trade',
  templateUrl: './trade.component.html',
  styleUrls: ['./trade.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormattNumberPipe,
    DecimalValidatorDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('orderAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.95)' }),
        animate(
          '300ms cubic-bezier(0.4, 0.0, 0.2, 1)',
          style({ opacity: 1, transform: 'scale(1)' }),
        ),
      ]),
      transition(':leave', [
        animate(
          '200ms cubic-bezier(0.4, 0.0, 0.6, 1)',
          style({ opacity: 0, transform: 'scale(0.95)' }),
        ),
      ]),
    ]),

    trigger('orderHighlight', [
      state('stable', style({ backgroundColor: 'transparent' })),
      state('new', style({ backgroundColor: 'rgba(59, 130, 246, 0.25)' })),
      state('updated', style({ backgroundColor: 'rgba(245, 158, 11, 0.25)' })),
      transition('new => stable', [
        animate('600ms 300ms cubic-bezier(0.4, 0.0, 0.2, 1)'),
      ]),
      transition('updated => stable', [
        animate('600ms 300ms cubic-bezier(0.4, 0.0, 0.2, 1)'),
      ]),
    ]),
  ],
})
export class TradeComponent implements OnInit, OnDestroy {
  @Output() action: EventEmitter<TabType> = new EventEmitter<TabType>();

  selectedTimeRange: TimeRangeType = '1d';
  selectedTypeOrder: TypeOrder = 'buy';
  selectedPercentage: number = 0;
  activeBuyField: 'amount' | 'totalAmount' | null = null;

  subscriptions: Subscription[] = [];
  allProjects: Project[] = [];
  trade: Trade = {} as Trade;
  tokenPercentageData: TokenPercentageResponse = {
    percentage: 0,
    currentPrice: 0,
    previousPrice: 0,
  };

  tradeForm: FormGroup;
  percentageSteps: number[] = [0, 25, 50, 75, 100];

  walletAtm: Wallet = {} as Wallet;

  private updateSource: 'websocket' | 'user' | 'initial' = 'initial';

  private _sellOrdersCache: OrderDisplay[] = [];
  private _buyOrdersCache: OrderDisplay[] = [];

  private _previousSellOrders: Map<string, OrderDisplay> = new Map();
  private _previousBuyOrders: Map<string, OrderDisplay> = new Map();

  private animationTimers: number[] = [];

  constructor(
    private modalCtrl: ModalController,
    private exchangeService: ExchangeService,
    private tokenTradingWs: TokenTradingWebsocketService,
    private fb: FormBuilder,
    private toastr: ToastrService,
    private walletService: WalletService,
    private cdr: ChangeDetectorRef,
  ) {
    this.tradeForm = this.fb.group({
      projectId: ['', Validators.required],
      maxMinPrice: ['', [Validators.required, Validators.min(0)]],
      amount: ['', [Validators.required, Validators.min(0)]],
      totalAmount: ['', [Validators.required, Validators.min(0)]],
      volume: [{ value: '', disabled: true }],
    });

    this.autoSubscribe(this.exchangeService.allProjects$, (v) => {
      this.allProjects = v;
      if (v.length > 0 && !this.tradeForm.get('projectId')?.value) {
        this.selectFirstProject();
      }
      this.cdr.markForCheck();
    });

    this.autoSubscribe(this.exchangeService.tradeData$, (v) => {
      this.trade = v;
      this.updateOrdersCache();
      this.cdr.markForCheck();
    });

    this.autoSubscribe(this.exchangeService.tokenPercentageData$, (v) => {
      this.tokenPercentageData = v;
      this.cdr.markForCheck();
    });

    this.autoSubscribe(this.walletService.getMyWalletAtm(), (v) => {
      this.walletAtm = v;
      this.cdr.markForCheck();
    });

    this.autoSubscribe(
      this.tokenTradingWs.socketTokenTradingWatch(),
      (data) => {
        if (data) {
          this.handleWebSocketUpdate(data);
        }
      },
    );

    this.walletService.loadDataWallets();
  }

  ngOnInit(): void {
    this.exchangeService.loadAllProjects();
    this.setupFormListeners();
    this.connectWebSocket();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.clearAnimationTimers();
    this.tokenTradingWs.disconnect();
  }

  public setInitialProject(projectId: string, orderType: TypeOrder): void {
    this.tradeForm.patchValue({ projectId: projectId });
    this.selectedTypeOrder = orderType;
    this.activeBuyField = null;
    this.updateSource = 'initial';
    this.loadTradeData(projectId, true);
    this.cdr.markForCheck();
  }

  private connectWebSocket(): void {
    try {
      const user = localStorage.getItem('appUnika_user');
      if (user) {
        const parsedUser = JSON.parse(user);
        const token = parsedUser?.token || localStorage.getItem('token');
        if (token) {
          this.tokenTradingWs.conectToServer(token);
        }
      }
    } catch (error) {
      console.error('Error connecting WebSocket:', error);
    }
  }

  private handleWebSocketUpdate(data: any): void {
    const currentProjectId = this.tradeForm.get('projectId')?.value;
    this.updateSource = 'websocket';
    this.loadTradeData(currentProjectId, false);
    const user = JSON.parse(localStorage.getItem('appUnika_user')!);
    this.walletService.findDefaultWallet(user.userID!, false);
    this.walletService.findDefaultWalletNik(user.userID!, false);
  }

  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void): void {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }

  private selectFirstProject(): void {
    if (this.allProjects.length > 0) {
      const firstProjectId = this.allProjects[0].id;
      this.tradeForm.patchValue({ projectId: firstProjectId });
      this.updateSource = 'initial';
      this.loadTradeData(firstProjectId, true);
    }
  }

  private setupFormListeners(): void {
    this.autoSubscribe(this.tradeForm.get('maxMinPrice')!.valueChanges, () =>
      this.onPriceOrAmountChange('price'),
    );

    this.autoSubscribe(this.tradeForm.get('amount')!.valueChanges, () =>
      this.onPriceOrAmountChange('amount'),
    );

    this.autoSubscribe(this.tradeForm.get('totalAmount')!.valueChanges, () =>
      this.onPriceOrAmountChange('totalAmount'),
    );
  }

  private onPriceOrAmountChange(
    changedField: 'price' | 'amount' | 'totalAmount',
  ): void {
    const priceStr = this.tradeForm.get('maxMinPrice')?.value || '0';
    const amountStr = this.tradeForm.get('amount')?.value || '0';
    const totalAmountStr = this.tradeForm.get('totalAmount')?.value || '0';

    const price = this.parseCommaNumber(priceStr);
    const amount = this.parseCommaNumber(amountStr);
    const totalAmount = this.parseCommaNumber(totalAmountStr);

    this.selectedPercentage = 0;

    if (changedField === 'price' || changedField === 'amount') {
      if (price > 0 && amount > 0) {
        const calculatedTotal = price * amount;
        this.tradeForm.patchValue(
          {
            totalAmount: this.formatNumberWithComma(
              this.roundToDecimals(calculatedTotal, 5),
            ),
          },
          { emitEvent: false },
        );
      }
    } else if (changedField === 'totalAmount') {
      if (price > 0 && totalAmount > 0) {
        const calculatedAmount = totalAmount / price;
        this.tradeForm.patchValue(
          {
            amount: this.formatNumberWithComma(
              this.roundToDecimals(calculatedAmount, 5),
            ),
          },
          { emitEvent: false },
        );
      }
    }

    this.calculateVolume();
  }

  private parseCommaNumber(value: string): number {
    if (!value || value === '') return 0;
    return parseFloat(value.replace(',', '.'));
  }

  private formatNumberWithComma(value: number): string {
    return value.toString().replace('.', ',');
  }

  selectTimeRange(range: TimeRangeType): void {
    this.selectedTimeRange = range;

    const filterMap: Record<TimeRangeType, FilterType> = {
      '1d': 'day',
      '1w': 'week',
      '1m': 'month',
      '1y': 'year',
      all: 'all',
    };

    const projectId = this.tradeForm.get('projectId')?.value;
    if (projectId) {
      this.exchangeService.loadTokenPercentage(
        projectId,
        filterMap[range],
        false,
      );
    }
  }

  selectTypeOrder(type: TypeOrder): void {
    this.selectedTypeOrder = type;
    this.activeBuyField = null;
    this.resetForm();
    this.selectedPercentage = 0;
  }

  selectPercentage(percentage: number): void {
    if (!this.canSelectPercentage) {
      if (this.selectedTypeOrder === 'buy') {
        this.toastr.warning(
          "You don't have available balance to buy",
          'Insufficient funds',
        );
      } else {
        this.toastr.warning(
          "You don't have available tokens to sell",
          'No tokens available',
        );
      }
      return;
    }

    this.selectedPercentage = percentage;
    this.applyPercentageToForm(percentage);
  }

  get canSelectPercentage(): boolean {
    if (this.selectedTypeOrder === 'buy') {
      const availableBalance = this.walletAtm.balance ?? 0;
      return availableBalance > 0;
    } else {
      const availableTokens =
        this.trade.balanceTokensProject?.tokensAmount ?? 0;
      return availableTokens > 0;
    }
  }

  get isOrderButtonDisabled(): boolean {
    const priceStr = this.tradeForm.get('maxMinPrice')?.value || '0';
    const amountStr = this.tradeForm.get('amount')?.value || '0';

    const price = this.parseCommaNumber(priceStr);
    const amount = this.parseCommaNumber(amountStr);

    return price <= 0 || amount <= 0;
  }

  get percentageDisplay(): string {
    const percentage = this.tokenPercentageData.percentage;
    const sign = percentage >= 0 ? '+' : '';
    return `${sign}${percentage.toFixed(1)}%`;
  }

  get percentageClass(): string {
    return this.tokenPercentageData.percentage >= 0
      ? 'trade__token-badge--positive'
      : 'trade__token-badge--negative';
  }

  private updateOrdersCache(): void {
    this._sellOrdersCache = this.calculateOrdersWithAnimation('sell');
    this._buyOrdersCache = this.calculateOrdersWithAnimation('buy');
  }

  private generateOrderKey(order: Partial<Buy>): string {
    return `${order.maxPrice}_${order.volumen}_${order.totalVolumen}`;
  }

  private clearAnimationTimers(): void {
    this.animationTimers.forEach((timer) => window.clearTimeout(timer));
    this.animationTimers = [];
  }

  private calculateOrdersWithAnimation(type: 'sell' | 'buy'): OrderDisplay[] {
    const orders =
      type === 'sell'
        ? this.trade.tokenTradingSummary?.tradings?.sell || []
        : this.trade.tokenTradingSummary?.tradings?.buy || [];

    const sortedOrders = [...orders].sort((a, b) => {
      return (b.maxPrice || 0) - (a.maxPrice || 0);
    });

    const displayOrders: OrderDisplay[] = [];
    const realOrdersCount = sortedOrders.length;
    const emptyOrdersCount = 7 - realOrdersCount;

    const previousOrders =
      type === 'sell' ? this._previousSellOrders : this._previousBuyOrders;
    const newOrdersMap = new Map<string, OrderDisplay>();

    const shouldAnimate = this.updateSource === 'websocket';

    if (type === 'sell') {
      for (let i = 0; i < emptyOrdersCount; i++) {
        displayOrders.push({
          isEmpty: true,
          level: 7 - i,
          maxPrice: 0,
          volumen: 0,
          totalVolumen: 0,
          orderKey: `empty-sell-${i}`,
          animationState: 'stable',
        });
      }

      for (let i = 0; i < realOrdersCount; i++) {
        const orderKey = this.generateOrderKey(sortedOrders[i]);
        const previousOrder = previousOrders.get(orderKey);

        let animationState: 'stable' | 'new' | 'updated' = 'stable';

        if (shouldAnimate) {
          if (!previousOrder) {
            animationState = 'new';
          } else if (this.hasOrderChanged(previousOrder, sortedOrders[i])) {
            animationState = 'updated';
          }
        }

        const order: OrderDisplay = {
          ...sortedOrders[i],
          isEmpty: false,
          level: 7 - emptyOrdersCount - i,
          orderKey: orderKey,
          animationState: animationState,
        };

        displayOrders.push(order);
        newOrdersMap.set(orderKey, order);

        if (animationState !== 'stable') {
          const timer = window.setTimeout(() => {
            order.animationState = 'stable';
            this.cdr.markForCheck();
          }, 1000);
          this.animationTimers.push(timer);
        }
      }
    } else {
      for (let i = 0; i < realOrdersCount; i++) {
        const orderKey = this.generateOrderKey(sortedOrders[i]);
        const previousOrder = previousOrders.get(orderKey);

        let animationState: 'stable' | 'new' | 'updated' = 'stable';

        if (shouldAnimate) {
          if (!previousOrder) {
            animationState = 'new';
          } else if (this.hasOrderChanged(previousOrder, sortedOrders[i])) {
            animationState = 'updated';
          }
        }

        const order: OrderDisplay = {
          ...sortedOrders[i],
          isEmpty: false,
          level: i + 1,
          orderKey: orderKey,
          animationState: animationState,
        };

        displayOrders.push(order);
        newOrdersMap.set(orderKey, order);

        if (animationState !== 'stable') {
          const timer = window.setTimeout(() => {
            order.animationState = 'stable';
            this.cdr.markForCheck();
          }, 1000);
          this.animationTimers.push(timer);
        }
      }

      for (let i = 0; i < emptyOrdersCount; i++) {
        displayOrders.push({
          isEmpty: true,
          level: realOrdersCount + i + 1,
          maxPrice: 0,
          volumen: 0,
          totalVolumen: 0,
          orderKey: `empty-buy-${i}`,
          animationState: 'stable',
        });
      }
    }

    if (type === 'sell') {
      this._previousSellOrders = newOrdersMap;
    } else {
      this._previousBuyOrders = newOrdersMap;
    }

    if (this.updateSource === 'websocket') {
      setTimeout(() => {
        this.updateSource = 'user';
      }, 100);
    }

    return displayOrders;
  }

  private hasOrderChanged(
    oldOrder: Partial<Buy>,
    newOrder: Partial<Buy>,
  ): boolean {
    return (
      oldOrder.maxPrice !== newOrder.maxPrice ||
      oldOrder.volumen !== newOrder.volumen ||
      oldOrder.totalVolumen !== newOrder.totalVolumen
    );
  }

  get sellOrders(): OrderDisplay[] {
    return this._sellOrdersCache;
  }

  get buyOrders(): OrderDisplay[] {
    return this._buyOrdersCache;
  }

  trackByOrderKey(index: number, order: OrderDisplay): string {
    return order.orderKey || `${index}`;
  }

  getOrderWidth(order: OrderDisplay, allOrders: OrderDisplay[]): number {
    if (!allOrders || allOrders.length === 0 || order.isEmpty) return 0;

    const activeOrders = allOrders.filter((o) => !o.isEmpty);
    if (activeOrders.length === 0) return 0;

    const maxVolumen = Math.max(
      ...activeOrders.map((o) => o.totalVolumen || 0),
    );
    if (maxVolumen === 0) return 0;

    return ((order.totalVolumen || 0) / maxVolumen) * 100;
  }

  private applyPercentageToForm(percentage: number): void {
    const priceStr = this.tradeForm.get('maxMinPrice')?.value || '0';
    const price = this.parseCommaNumber(priceStr);

    if (price <= 0) {
      this.toastr.warning(
        this.selectedTypeOrder === 'buy'
          ? 'Please enter a max price first'
          : 'Please enter a min price first',
        'Price required',
      );
      this.selectedPercentage = 0;
      return;
    }

    if (this.selectedTypeOrder === 'buy') {
      const availableBalance = this.walletAtm.balance ?? 0;

      if (availableBalance <= 0) {
        this.toastr.warning(
          "You don't have available balance to buy",
          'Insufficient funds',
        );
        return;
      }

      const amountToSpend = (availableBalance * percentage) / 100;
      const tokensAmount = amountToSpend / price;

      this.tradeForm.patchValue(
        {
          amount: this.formatNumberWithComma(
            this.roundToDecimals(tokensAmount, 5),
          ),
          totalAmount: this.formatNumberWithComma(
            this.roundToDecimals(amountToSpend, 5),
          ),
        },
        { emitEvent: false },
      );

      this.calculateVolume();
    } else {
      const availableTokens =
        this.trade.balanceTokensProject?.tokensAmount ?? 0;

      if (availableTokens <= 0) {
        this.toastr.warning(
          "You don't have available tokens to sell",
          'No tokens available',
        );
        return;
      }

      const tokensToSell = (availableTokens * percentage) / 100;
      const totalValue = tokensToSell * price;

      this.tradeForm.patchValue(
        {
          amount: this.formatNumberWithComma(
            this.roundToDecimals(tokensToSell, 5),
          ),
          totalAmount: this.formatNumberWithComma(
            this.roundToDecimals(totalValue, 5),
          ),
        },
        { emitEvent: false },
      );

      this.calculateVolume();
    }
  }

  private roundToDecimals(value: number, decimals: number): number {
    return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
  }

  private calculateVolume(): void {
    const totalAmountStr = this.tradeForm.get('totalAmount')?.value || '0';
    const totalAmount = this.parseCommaNumber(totalAmountStr);

    if (totalAmount > 0) {
      const volumeWithoutFee = totalAmount * 0.999;
      this.tradeForm.patchValue(
        {
          volume: this.formatNumberWithComma(
            this.roundToDecimals(volumeWithoutFee, 5),
          ),
        },
        { emitEvent: false },
      );
    } else {
      this.tradeForm.patchValue({ volume: '0' }, { emitEvent: false });
    }
  }

  onProjectChange(): void {
    const projectId = this.tradeForm.get('projectId')?.value;
    if (projectId) {
      this.updateSource = 'user';
      this.loadTradeData(projectId, true);
      this.resetForm();
    }
  }

  private loadTradeData(projectId: string, showSpinner: boolean = true): void {
    this.exchangeService
      .loadCompleteTradeData(projectId, showSpinner)
      .subscribe({
        next: (data) => {
          const filterMap: Record<TimeRangeType, FilterType> = {
            '1d': 'day',
            '1w': 'week',
            '1m': 'month',
            '1y': 'year',
            all: 'all',
          };
          this.exchangeService.loadTokenPercentage(
            projectId,
            filterMap[this.selectedTimeRange],
            showSpinner,
          );
        },
        error: (error) => {
          this.toastr.error('Error loading project data', 'Error');
        },
      });
  }

  private resetForm(): void {
    this.tradeForm.patchValue({
      maxMinPrice: '',
      amount: '',
      totalAmount: '',
      volume: '',
    });
    this.selectedPercentage = 0;
    this.activeBuyField = null;
  }

  async submitOrder(): Promise<void> {
    const formValues = this.tradeForm.getRawValue();

    const priceStr = formValues.maxMinPrice;
    const amountStr = formValues.amount;
    const price = this.parseCommaNumber(priceStr);
    const amount = this.parseCommaNumber(amountStr);
    const projectId = formValues.projectId;

    if (price <= 0) {
      this.toastr.error(
        this.selectedTypeOrder === 'buy'
          ? 'Max price must be greater than 0'
          : 'Min price must be greater than 0',
        'Invalid price',
      );
      return;
    }

    if (amount <= 0) {
      this.toastr.error('Amount must be greater than 0', 'Invalid amount');
      return;
    }

    if (!projectId) {
      this.toastr.error('Please select a project', 'Invalid project');
      return;
    }

    if (this.selectedTypeOrder === 'buy') {
      const availableBalance = this.walletAtm.balance ?? 0;
      const totalAmountStr = formValues.totalAmount;
      const totalAmount = this.parseCommaNumber(totalAmountStr);

      if (totalAmount > availableBalance) {
        this.toastr.error(
          `Insufficient balance. Available: ${availableBalance.toFixed(2)} €/ATM`,
          'Insufficient balance',
        );
        return;
      }

      if (totalAmount <= 0) {
        this.toastr.error(
          'Purchase amount must be greater than 0',
          'Invalid amount',
        );
        return;
      }
    } else {
      const availableTokens =
        this.trade.balanceTokensProject?.tokensAmount ?? 0;

      if (amount > availableTokens) {
        this.toastr.error(
          `Insufficient tokens. Available: ${availableTokens.toFixed(5)} ${this.trade.balanceTokensProject?.project?.initial}`,
          'Insufficient tokens',
        );
        return;
      }
    }

    const walletId = this.getWalletId();
    if (!walletId) {
      this.toastr.error('Wallet ID not found', 'Error');
      return;
    }

    const orderData: CreateOrderRequest = {
      walletId: walletId,
      maxPrice: price,
      amount: amount,
      type: this.selectedTypeOrder,
      project: {
        id: projectId,
      },
      investmentATM:
        this.selectedTypeOrder === 'buy'
          ? this.activeBuyField === 'totalAmount'
          : false,
    };

    this.exchangeService.createOrder(orderData).subscribe({
      next: async (response) => {
        this.resetForm();
        this.selectedPercentage = 0;
        // await this.showSuccessOrder();
      },
      error: (error) => {
        this.toastr.error('Error creating order', 'Error');
      },
    });
  }

  private getWalletId(): string | null {
    if (this.walletAtm?.id) {
      return this.walletAtm.id;
    }
    try {
      const user = localStorage.getItem('appUnika_user');
      if (!user) return null;
      const parsedUser = JSON.parse(user);
      return parsedUser?.walletId || parsedUser?.wallet?.id || null;
    } catch (error) {
      return null;
    }
  }

  async showSuccessOrder(): Promise<void> {
    const modal = await this.modalCtrl.create({
      component: AlertOrderComponent,
      cssClass: ['radius-modals', 'modal-60vh'],
      breakpoints: [0, 1],
      initialBreakpoint: 1,
      componentProps: {
        alertType: 'success',
      },
    });
    await modal.present();
    const data = await modal.onDidDismiss();
    if (data?.data?.action === 'orders') {
      this.action.emit('orders');
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  get buyPercentageWidth(): number {
    const buyPercentage =
      this.trade.tokenTradingSummary?.tradings?.buyPercentage ?? 0;
    return Math.min(Math.max(buyPercentage, 0), 100);
  }

  get sellPercentageWidth(): number {
    const sellPercentage =
      this.trade.tokenTradingSummary?.tradings?.sellPercentage ?? 0;
    return Math.min(Math.max(sellPercentage, 0), 100);
  }

  get hasTradings(): boolean {
    const buyPercentage =
      this.trade.tokenTradingSummary?.tradings?.buyPercentage ?? 0;
    const sellPercentage =
      this.trade.tokenTradingSummary?.tradings?.sellPercentage ?? 0;
    return buyPercentage > 0 || sellPercentage > 0;
  }

  get volumeInTokens(): number {
    const volumeStr = this.tradeForm.get('volume')?.value || '0';
    const priceStr = this.tradeForm.get('maxMinPrice')?.value || '0';

    const volume = this.parseCommaNumber(volumeStr);
    const price = this.parseCommaNumber(priceStr);

    return price > 0 ? volume / price : 0;
  }

  get transactionFee(): number {
    const totalAmountStr = this.tradeForm.get('totalAmount')?.value || '0';
    const totalAmount = this.parseCommaNumber(totalAmountStr);
    return totalAmount * 0.001;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.tradeForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  activateBuyField(field: 'amount' | 'totalAmount'): void {
    if (this.selectedTypeOrder !== 'buy') return;
    if (this.activeBuyField === field) return;

    if (this.activeBuyField !== null && this.activeBuyField !== field) {
      const fieldToReset = field === 'amount' ? 'totalAmount' : 'amount';
      this.tradeForm.patchValue({ [fieldToReset]: '' }, { emitEvent: false });
    }

    this.activeBuyField = field;
    this.cdr.markForCheck();
  }

  isBuyFieldLocked(field: 'amount' | 'totalAmount'): boolean {
    if (this.selectedTypeOrder !== 'buy') return false;
    if (this.activeBuyField === null) return true;
    return this.activeBuyField !== field;
  }
}
