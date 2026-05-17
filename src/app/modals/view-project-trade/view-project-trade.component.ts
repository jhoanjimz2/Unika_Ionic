import { Component, Input, OnInit, OnDestroy, ViewChild }                      from '@angular/core';
import { CommonModule }                                                        from '@angular/common';
import { IonContent, IonFooter, IonInfiniteScroll, IonInfiniteScrollContent }  from '@ionic/angular/standalone';
import { IonRefresher, IonRefresherContent }                                   from '@ionic/angular/standalone';
import { RefresherCustomEvent, ModalController }                               from '@ionic/angular';
import { OrderItemComponent }                                                  from './components/order-item/order-item.component';
import { HeaderComponent }                                                     from 'src/app/components/header/header.component';
import { TabsComponent }                                                       from './components/tabs/tabs.component';
import { TokenCardComponent }                                                  from './components/token-card/token-card.component';
import { TabsOrdersComponent }                                                 from './components/tabs-orders/tabs-orders.component';
import { OpenOrderItemComponent, OrderAction }                                 from './components/open-order-item/open-order-item.component';
import { Project }                                                             from 'src/app/interfaces/projects/project';
import { ExchangeService, UserOrdersResponse }                                 from 'src/app/services/exchange.service';
import { Subject, takeUntil }                                                  from 'rxjs';
import { Trade, TokenPercentageResponse }                                      from 'src/app/interfaces/exchange/exchange';
import { ToastrService }                                                       from 'ngx-toastr';
import { ExchangeComponent }                                                   from '../exchange/exchange.component';
import { WalletService }                                                       from 'src/app/services/wallet.service';

type TabType = 'price' | 'info' | 'open-orders' | 'closed-orders';
type TabTypeOrder = 'open-orders' | 'closed-orders';
type TypeOrder = 'buy' | 'sell';

// Interfaz que coincide con la respuesta real del backend
interface UserProfile {
  id: string;
  name: string;
  lastName: string;
  username: string;
  profilePictureUrlFile: string;
}

interface User {
  id: string;
  email: string;
  profile: UserProfile;
}

interface ProjectData {
  id: string;
  name: string;
  logo: string;
  initial: string;
  price: number;
}

interface UserOrderItem {
  id: string;
  walletId: string;
  maxPrice: string;
  amount: string;
  price: string;
  available: string;
  type: 'buy' | 'sell';
  status: 'active' | 'closed' | 'cancelled';
  availableATM: string;
  createdAt: string;
  updatedAt: string;
  user: User;
  project: ProjectData;
}

export interface Order {
  id: string;
  quantity: number;
  price: number;
  priceChange: number;
  totalValue: number;
  avatarUrl: string;
  username?: string;
  userId?: string;
  projectId?: string;
  projectName?: string;
  type?: 'buy' | 'sell';
  status?: 'active' | 'closed' | 'cancelled';
  createdAt?: string;
  updatedAt?: string;
}

// Cache para mantener las órdenes por status
interface OrdersCache {
  open: {
    buy: Order[];
    sell: Order[];
    buyPage: number;
    sellPage: number;
    totalBuy: number;
    totalSell: number;
    lastBuyPage: number;
    lastSellPage: number;
  };
  closed: {
    buy: Order[];
    sell: Order[];
    buyPage: number;
    sellPage: number;
    totalBuy: number;
    totalSell: number;
    lastBuyPage: number;
    lastSellPage: number;
  };
}

@Component({
  selector: 'app-view-project-trade',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    IonContent,
    TabsComponent,
    TokenCardComponent,
    TabsOrdersComponent,
    OrderItemComponent,
    OpenOrderItemComponent,
    IonFooter,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonRefresher,
    IonRefresherContent
  ],
  templateUrl: './view-project-trade.component.html',
  styleUrls: ['./view-project-trade.component.scss'],
})
export class ViewProjectTradeComponent implements OnInit, OnDestroy {
  @Input() project: Project = {} as Project;
  @ViewChild(IonInfiniteScroll) infiniteScroll!: IonInfiniteScroll;

  activeTab: TabType = 'price';
  activeTabOrder: TabTypeOrder = 'closed-orders';

  buyOrders: Order[] = [];
  sellOrders: Order[] = [];

  // Datos del proyecto
  trade: Trade = {} as Trade;
  tokenPercentageData: TokenPercentageResponse = {
    percentage: 0,
    currentPrice: 0,
    previousPrice: 0
  };

  private readonly PAGE_SIZE = 10;

  // Cache para mantener las órdenes separadas por status
  private ordersCache: OrdersCache = {
    open: {
      buy: [],
      sell: [],
      buyPage: 0,
      sellPage: 0,
      totalBuy: 0,
      totalSell: 0,
      lastBuyPage: 0,
      lastSellPage: 0
    },
    closed: {
      buy: [],
      sell: [],
      buyPage: 0,
      sellPage: 0,
      totalBuy: 0,
      totalSell: 0,
      lastBuyPage: 0,
      lastSellPage: 0
    }
  };

  isLoading = false;

  private destroy$ = new Subject<void>();

  constructor(
    private exchangeService: ExchangeService,
    private toastr: ToastrService,
    private modalCtrl: ModalController,
    private walletService: WalletService
  ) { }

  ngOnInit() {
    // Cargar datos completos del proyecto
    this.loadProjectData();

    // Suscribirse a los observables del servicio
    this.subscribeToTradeData();
    this.subscribeToTokenPercentage();

    // Cargar órdenes cerradas por defecto
    this.loadOrders('closed', true);

    this.getWallets();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();

    // Limpiar datos del servicio al salir
    this.exchangeService.resetTradeData();
  }

  getWallets() {
    const user = JSON.parse(localStorage.getItem('appUnika_user')!);
    this.walletService.findWalletsByUserId(user.userID!).subscribe({
      next: (wallets) => {
        const defaultWallet = wallets.find((wallet) => wallet.default);
        const wallet = defaultWallet ? defaultWallet : wallets[0];
        localStorage.setItem('walletSelected', JSON.stringify(wallet));
      },
    });
  }

  /**
   * Abre el modal de exchange con el tipo de orden seleccionado
   */
  async openExchange(type: TypeOrder): Promise<void> {
    // Cerrar el modal actual
    await this.modalCtrl.dismiss();

    // Abrir el modal de exchange
    const modal = await this.modalCtrl.create({
      component: ExchangeComponent,
      cssClass: ['modal-fullscreen'],
      componentProps: {
        initialProjectId: this.project.id,
        initialOrderType: type,
        initialTab: 'trade'
      }
    });

    await modal.present();
  }

  /**
   * Maneja el clic en el botón BUY
   */
  onBuyClick(): void {
    this.openExchange('buy');
  }

  /**
   * Maneja el clic en el botón SELL
   */
  onSellClick(): void {
    this.openExchange('sell');
  }

  /**
   * Carga los datos completos del proyecto (balance + trading summary + percentage)
   */
  private loadProjectData(showSpinner: boolean = true): void {
    if (!this.project.id) return;

    // Cargar datos completos del proyecto (balance + trading summary)
    this.exchangeService.loadCompleteTradeData(this.project.id, showSpinner).subscribe({
      next: (data) => {
        // Los datos se actualizan automáticamente vía observable
      },
      error: (error) => {
        this.toastr.error('Error loading project data', 'Error');
      }
    });

    // Cargar porcentaje de cambio (siempre en 'day')
    this.exchangeService.loadTokenPercentage(this.project.id, 'day', showSpinner);
  }

  /**
   * Suscribirse a los datos del trade
   */
  private subscribeToTradeData(): void {
    this.exchangeService.tradeData$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.trade = data;
        }
      });
  }

  /**
   * Suscribirse al porcentaje de cambio del token
   */
  private subscribeToTokenPercentage(): void {
    this.exchangeService.tokenPercentageData$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.tokenPercentageData = data;
        }
      });
  }

  /**
   * Maneja el cambio del tab principal
   */
  onTabChange(tab: TabType): void {
    this.activeTab = tab;

    // Solo actualizar la vista con los datos del cache, NO recargar
    switch(tab) {
      case 'price':
        const status = this.activeTabOrder === 'open-orders' ? 'open' : 'closed';
        this.loadOrdersFromCache(status);
        break;

      case 'info':
        // No hacer nada, solo cambiar de vista
        break;

      case 'open-orders':
        this.loadOrdersFromCache('open');
        // Si no hay datos cargados previamente, cargar
        if (this.ordersCache.open.buy.length === 0 && this.ordersCache.open.sell.length === 0) {
          this.loadOrders('open', true);
        }
        break;

      case 'closed-orders':
        this.loadOrdersFromCache('closed');
        // Si no hay datos cargados previamente, cargar
        if (this.ordersCache.closed.buy.length === 0 && this.ordersCache.closed.sell.length === 0) {
          this.loadOrders('closed', true);
        }
        break;
    }
  }

  /**
   * Maneja el cambio del sub-tab de órdenes (dentro del tab price)
   */
  onTabChangeOrder(tab: TabTypeOrder): void {
    this.activeTabOrder = tab;

    const status = tab === 'open-orders' ? 'open' : 'closed';

    // Solo cargar del cache
    this.loadOrdersFromCache(status);

    // Si no hay datos en el cache, entonces sí cargar del servidor
    const cache = this.ordersCache[status];
    if (cache.buy.length === 0 && cache.sell.length === 0) {
      this.loadOrders(status, true);
    }
  }

  /**
   * Carga las órdenes desde el cache
   */
  private loadOrdersFromCache(status: 'open' | 'closed'): void {
    const cache = this.ordersCache[status];
    this.buyOrders = cache.buy;
    this.sellOrders = cache.sell;
  }

  /**
   * Guarda las órdenes en el cache
   */
  private saveOrdersToCache(status: 'open' | 'closed', buyOrders: Order[], sellOrders: Order[]): void {
    this.ordersCache[status].buy = buyOrders;
    this.ordersCache[status].sell = sellOrders;
  }

  /**
   * Carga las órdenes (buy y sell) según el status
   * @param status El estado de las órdenes ('open' o 'closed')
   * @param resetCache Si es true, limpia el cache antes de cargar
   */
  loadOrders(status: 'open' | 'closed', resetCache: boolean = false): void {
    if (this.isLoading || !this.project.id) return;

    // Si se debe resetear el cache, limpiar todo
    if (resetCache) {
      this.ordersCache[status] = {
        buy: [],
        sell: [],
        buyPage: 0,
        sellPage: 0,
        totalBuy: 0,
        totalSell: 0,
        lastBuyPage: 0,
        lastSellPage: 0
      };
    }

    this.isLoading = true;

    Promise.all([
      this.loadOrdersByType('buy', status),
      this.loadOrdersByType('sell', status)
    ]).finally(() => {
      this.isLoading = false;
    });
  }

  /**
   * Carga las órdenes de un tipo específico (buy o sell)
   */
  private loadOrdersByType(type: 'buy' | 'sell', status: string): Promise<void> {
    const cache = this.ordersCache[status as 'open' | 'closed'];
    const currentPage = type === 'buy' ? cache.buyPage : cache.sellPage;

    return new Promise((resolve) => {
      this.exchangeService.getProjectOrders(
        this.project.id,
        type,
        status,
        this.PAGE_SIZE,
        currentPage
      ).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: (response: UserOrdersResponse) => {
          const orders = this.mapResponseToOrders(response.data);

          if (type === 'buy') {
            cache.buy = currentPage === 0 ? orders : [...cache.buy, ...orders];
            cache.totalBuy = response.metadata?.total ?? response.total ?? 0;
            cache.lastBuyPage = response.metadata?.lastPage ?? 0;
            this.buyOrders = cache.buy;
          } else if (type === 'sell') {
            cache.sell = currentPage === 0 ? orders : [...cache.sell, ...orders];
            cache.totalSell = response.metadata?.total ?? response.total ?? 0;
            cache.lastSellPage = response.metadata?.lastPage ?? 0;
            this.sellOrders = cache.sell;
          }

          resolve();
        },
        error: (error) => {
          if (type === 'buy') {
            cache.buy = [];
            cache.totalBuy = 0;
            cache.lastBuyPage = 0;
            this.buyOrders = [];
          } else if (type === 'sell') {
            cache.sell = [];
            cache.totalSell = 0;
            cache.lastSellPage = 0;
            this.sellOrders = [];
          }

          resolve();
        }
      });
    });
  }

  /**
   * Mapea la respuesta del backend a nuestro formato Order
   */
  private mapResponseToOrders(data: UserOrderItem[]): Order[] {
    if (!data || data.length === 0) return [];

    return data.map((item) => {
      const amount = parseFloat(item.amount);
      const maxPrice = parseFloat(item.maxPrice);
      const totalValue = amount * maxPrice;

      let status: 'active' | 'closed' | 'cancelled' = item.status;

      return {
        id: item.id,
        quantity: amount,
        price: maxPrice,
        priceChange: 0,
        totalValue: totalValue,
        avatarUrl: item.project?.logo ||
                   `https://placehold.co/40x40?text=${item.project?.initial || 'N/A'}`,
        username: item.user?.profile?.username || 'Unknown',
        userId: item.user?.id,
        projectId: item.project?.id,
        projectName: item.project?.name,
        type: item.type,
        status: status,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt
      };
    });
  }

  /**
   * Maneja el evento de infinite scroll
   */
  async onIonInfinite(event: any): Promise<void> {
    let status: 'open' | 'closed' = 'closed';

    // Determinar el status según el tab activo
    if (this.activeTab === 'price') {
      status = this.activeTabOrder === 'open-orders' ? 'open' : 'closed';
    } else if (this.activeTab === 'open-orders') {
      status = 'open';
    } else if (this.activeTab === 'closed-orders') {
      status = 'closed';
    }

    const cache = this.ordersCache[status];
    const hasMoreBuy = cache.buyPage < cache.lastBuyPage;
    const hasMoreSell = cache.sellPage < cache.lastSellPage;

    if (!hasMoreBuy && !hasMoreSell) {
      event.target.complete();
      return;
    }

    // Incrementar las páginas que tienen más datos
    if (hasMoreBuy) cache.buyPage++;
    if (hasMoreSell) cache.sellPage++;

    await this.loadOrders(status, false);

    event.target.complete();
  }

  /**
   * Maneja el evento de pull-to-refresh
   */
  handleRefresh(event: RefresherCustomEvent): void {
    // Determinar el status según el tab activo
    let status: 'open' | 'closed' = 'closed';

    if (this.activeTab === 'price') {
      status = this.activeTabOrder === 'open-orders' ? 'open' : 'closed';
    } else if (this.activeTab === 'open-orders') {
      status = 'open';
    } else if (this.activeTab === 'closed-orders') {
      status = 'closed';
    }

    // Recargar datos del proyecto (sin spinner ya que el refresher muestra su propio loading)
    this.loadProjectData(false);

    // Recargar órdenes solo si no estamos en el tab info
    if (this.activeTab !== 'info') {
      // Resetear el cache del status actual
      this.loadOrders(status, true);

      setTimeout(() => {
        event.target.complete();
        this.toastr.success('Data refreshed successfully', 'Success');
      }, 500);
    } else {
      // Si estamos en info, solo completar el refresh
      setTimeout(() => {
        event.target.complete();
        this.toastr.success('Data refreshed successfully', 'Success');
      }, 500);
    }
  }

  /**
   * Verifica si hay más órdenes para cargar
   */
  get hasMoreOrders(): boolean {
    let status: 'open' | 'closed' = 'closed';

    if (this.activeTab === 'price') {
      status = this.activeTabOrder === 'open-orders' ? 'open' : 'closed';
    } else if (this.activeTab === 'open-orders') {
      status = 'open';
    } else if (this.activeTab === 'closed-orders') {
      status = 'closed';
    }

    const cache = this.ordersCache[status];
    return cache.buyPage < cache.lastBuyPage || cache.sellPage < cache.lastSellPage;
  }

  /**
   * Verifica si hay órdenes visibles
   */
  get hasOrders(): boolean {
    return this.buyOrders.length > 0 || this.sellOrders.length > 0;
  }

  /**
   * Actualiza los arrays de órdenes después de ejecutar una orden
   */
  private updateOrdersAfterExecution(action: OrderAction, response?: any): void {
    // Determinar en qué array buscar (invertido: si compro, busco en sell orders)
    const targetOrders = action.type === 'buy' ? this.sellOrders : this.buyOrders;
    const orderIndex = targetOrders.findIndex(o => o.id === action.orderId);

    if (orderIndex === -1) return;

    const order = targetOrders[orderIndex];
    const remainingQuantity = order.quantity - action.quantity;

    if (remainingQuantity <= 0.00001) {
      // Se ejecutó completamente, eliminar del array
      if (action.type === 'buy') {
        this.sellOrders = this.sellOrders.filter(o => o.id !== action.orderId);
        // Actualizar también el cache
        this.ordersCache.open.sell = this.sellOrders;
      } else {
        this.buyOrders = this.buyOrders.filter(o => o.id !== action.orderId);
        // Actualizar también el cache
        this.ordersCache.open.buy = this.buyOrders;
      }

      this.toastr.success('Order executed completely', 'Success');
    } else {
      // Se ejecutó parcialmente, actualizar cantidad
      if (action.type === 'buy') {
        this.sellOrders[orderIndex] = {
          ...this.sellOrders[orderIndex],
          quantity: remainingQuantity,
          totalValue: remainingQuantity * order.price
        };
        // Actualizar también el cache
        this.ordersCache.open.sell = this.sellOrders;
      } else {
        this.buyOrders[orderIndex] = {
          ...this.buyOrders[orderIndex],
          quantity: remainingQuantity,
          totalValue: remainingQuantity * order.price
        };
        // Actualizar también el cache
        this.ordersCache.open.buy = this.buyOrders;
      }

      this.toastr.success('Order partially executed', 'Success');
    }
  }

  /**
   * Maneja la ejecución de una orden
   */
  onExecuteOrder(action: OrderAction): void {
    const walletId = this.getWalletId();

    if (!walletId) {
      this.toastr.error('Wallet ID not found', 'Error');
      return;
    }

    // Determinar qué método del servicio usar según el tipo de acción
    if (action.type === 'buy') {
      // Comprar desde una orden de venta
      this.exchangeService.buyFromSellOrder(action.orderId, walletId, action.quantity).subscribe({
        next: (response) => {
          this.handleExecuteOrderSuccess(action);
        },
        error: (error) => {
          this.toastr.error(error.error?.message || 'Error executing buy order', 'Error');
        }
      });
    } else {
      // Vender a una orden de compra
      this.exchangeService.sellToBuyOrder(action.orderId, walletId, action.quantity).subscribe({
        next: (response) => {
          this.handleExecuteOrderSuccess(action);
        },
        error: (error) => {
          this.toastr.error(error.error?.message || 'Error executing sell order', 'Error');
        }
      });
    }
  }

  /**
   * Maneja el éxito de la ejecución de una orden
   */
  private handleExecuteOrderSuccess(action: OrderAction): void {
    // Actualizar arrays de órdenes y cache
    this.updateOrdersAfterExecution(action);

    // Recargar datos del proyecto sin spinner
    this.loadProjectData(false);
  }

  /**
   * Obtiene el Wallet ID del usuario
   */
  private getWalletId(): string | null {
    try {
      const user = localStorage.getItem('walletSelected');
      if (!user) return null;
      const parsedUser = JSON.parse(user);
      return parsedUser?.id || null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Obtiene el porcentaje de cambio formateado
   */
  get percentageDisplay(): string {
    const percentage = this.tokenPercentageData.percentage;
    const sign = percentage >= 0 ? '+' : '';
    return `${sign}${percentage.toFixed(1)}%`;
  }

  /**
   * Obtiene la clase CSS según el cambio de porcentaje
   */
  get percentageClass(): string {
    return this.tokenPercentageData.percentage >= 0
      ? 'positive'
      : 'negative';
  }
}
