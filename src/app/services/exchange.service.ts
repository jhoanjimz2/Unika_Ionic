import { Injectable }                                                                                                          from '@angular/core';
import { BehaviorSubject, Observable, forkJoin, throwError }                                                                   from 'rxjs';
import { Project, ResponseProject }                                                                                            from '../interfaces/projects/project';
import { environment }                                                                                                         from 'src/environments/environment';
import { HttpClient, HttpContext }                                                                                             from '@angular/common/http';
import { API_TOKEN }                                                                                                           from '../core/interceptors/http.interceptor.service';
import { BalanceTokensProject, TokenTradingSummary, Trade, TokenPercentageResponse, CreateOrderRequest, CreateOrderResponse }  from '../interfaces/exchange/exchange';
import { tap, catchError, map }                                                                                                from 'rxjs/operators';

export interface OrdersMetadata {
  page: string;
  total: number;
  lastPage: number;
}

export interface UserOrdersResponse {
  data: any[];
  metadata?: OrdersMetadata;
  total?: number;
  limit?: number;
  offset?: number;
}

export interface BuyFromSellOrderRequest {
  sellOrderId: string;
  walletIdBuyerATM: string;
  amount: number;
}

export interface SellToBuyOrderRequest {
  buyOrderId: string;
  walletIdSellerInvestment: string;
  amount: number;
}

export interface ExecuteOrderResponse {
  success: boolean;
  message: string;
  data?: any;
}

@Injectable({
  providedIn: 'root'
})
export class ExchangeService {

  private readonly _allProjects$ = new BehaviorSubject<Project[]>([]);
  private readonly _tradeData$ = new BehaviorSubject<Trade>({} as Trade);
  private readonly _tokenPercentageData$ = new BehaviorSubject<TokenPercentageResponse>({
    percentage: 0,
    currentPrice: 0,
    previousPrice: 0
  });

  constructor(private http: HttpClient) {}

  get allProjects$(): Observable<Project[]> {
    return this._allProjects$.asObservable();
  }

  get tradeData$(): Observable<Trade> {
    return this._tradeData$.asObservable();
  }

  get tokenPercentageData$(): Observable<TokenPercentageResponse> {
    return this._tokenPercentageData$.asObservable();
  }

  loadAllProjects(): void {
    this.http.get<ResponseProject>(
      `${environment.apiKrathemis}/project/findAll-public/active?limit=100000&offset=1`,
      { context: new HttpContext().set(API_TOKEN, { krathemis: true }) }
    ).pipe(
      tap((response) => {
        this._allProjects$.next(response.data);
      }),
      catchError((error) => {
        this._allProjects$.next([]);
        return throwError(() => error);
      })
    ).subscribe();
  }

  loadTokenPercentage(projectId: string, filter: 'day' | 'week' | 'month' | 'year' | 'all' = 'day', showSpinner: boolean = true): void {
    this.http.get<TokenPercentageResponse>(
      `${environment.apiKrathemis}/project/token-trading/${projectId}/percentage?filter=${filter}`,
      { context: new HttpContext().set(API_TOKEN, { krathemis: true, showSpinner }) }
    ).pipe(
      tap((data) => {
        this._tokenPercentageData$.next(data);
      }),
      catchError((error) => {
        console.error('Error loading token percentage:', error);
        this._tokenPercentageData$.next({
          percentage: 0,
          currentPrice: 0,
          previousPrice: 0
        });
        return throwError(() => error);
      })
    ).subscribe();
  }

  loadCompleteTradeData(projectId: string, showSpinner: boolean = true): Observable<Trade> {
    const userId = this.getUserId();
    if (!userId) {
      return throwError(() => new Error('User ID not found'));
    }

    return forkJoin({
      balanceTokensProject: this.http.get<BalanceTokensProject>(
        `${environment.apiKrathemis}/project/balance-tokens-project/${userId}/${projectId}`,
        { context: new HttpContext().set(API_TOKEN, { krathemis: true, showSpinner }) }
      ),
      tokenTradingSummary: this.http.get<TokenTradingSummary>(
        `${environment.apiKrathemis}/project/token-trading/summary/${projectId}`,
        { context: new HttpContext().set(API_TOKEN, { krathemis: true, showSpinner }) }
      )
    }).pipe(tap((tradeData) => {this._tradeData$.next(tradeData)}));
  }

  createOrder(orderData: CreateOrderRequest): Observable<CreateOrderResponse> {
    return this.http.post<CreateOrderResponse>(
      `${environment.apiKrathemis}/project/token-trading`,
      orderData,
      { context: new HttpContext().set(API_TOKEN, { krathemis: true }) }
    ).pipe(
      catchError((error) => {
        console.error('Error creating order:', error);
        return throwError(() => error);
      })
    );
  }

  getUserOrders(type: string, status: string, limit: number, offset: number): Observable<UserOrdersResponse> {
    return this.http.get<any>(
      `${environment.apiKrathemis}/project/tradings/findAll-by-user?type=${type}&status=${status}&limit=${limit}&offset=${offset}`,
      { context: new HttpContext().set(API_TOKEN, { krathemis: true }) }
    ).pipe(
      map((response) => {
        if (response.metadata) {
          return {
            data: response.data,
            metadata: response.metadata,
            total: response.metadata.total,
            limit: limit,
            offset: offset
          };
        }
        return response;
      }),
      catchError((error) => {
        console.error('Error loading user orders:', error);
        return throwError(() => error);
      })
    );
  }

  getUserOrdersAndProyect(proyect: string, type: string, limit: number, offset: number): Observable<UserOrdersResponse> {
    return this.http.get<any>(
      `${environment.apiKrathemis}/project/trading-transactions/findAll-by-user-and-project/${proyect}?type=${type}&limit=${limit}&offset=${offset}`,
      { context: new HttpContext().set(API_TOKEN, { krathemis: true }) }
    ).pipe(
      map((response) => {
        if (response.metadata) {
          return {
            data: response.data,
            metadata: response.metadata,
            total: response.metadata.total,
            limit: limit,
            offset: offset
          };
        }
        return response;
      }),
      catchError((error) => {
        console.error('Error loading user orders:', error);
        return throwError(() => error);
      })
    );
  }

  cancelOrder(orderId: string): Observable<any> {
    return this.http.patch(
      `${environment.apiKrathemis}/project/tradings/${orderId}/cancel`,
      {},
      { context: new HttpContext().set(API_TOKEN, { krathemis: true }) }
    ).pipe(
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }

  resetTradeData(): void {
    this._tradeData$.next({} as Trade);
    this._tokenPercentageData$.next({
      percentage: 0,
      currentPrice: 0,
      previousPrice: 0
    });
  }

  getProjectOrders(projectId: string, type: string, status: string, limit: number, page: number): Observable<UserOrdersResponse> {
    return this.http.get<any>(
      `${environment.apiKrathemis}/project/tradings/findAll-by-project/${projectId}?type=${type}&status=${status}&limit=${limit}&offset=${page}`,
      { context: new HttpContext().set(API_TOKEN, { krathemis: true }) }
    ).pipe(
      map((response) => {
        if (response.metadata) {
          return {
            data: response.data,
            metadata: response.metadata,
            total: response.metadata.total,
            limit: limit,
            offset: page
          };
        }
        return response;
      }),
      catchError((error) => {
        console.error('Error loading project orders:', error);
        return throwError(() => error);
      })
    );
  }

  buyFromSellOrder(sellOrderId: string, walletIdBuyerATM: string, amount: number): Observable<ExecuteOrderResponse> {
    const body: BuyFromSellOrderRequest = {
      sellOrderId,
      walletIdBuyerATM,
      amount
    };

    return this.http.post<ExecuteOrderResponse>(
      `${environment.apiKrathemis}/project/token-trading/buy-from-sell-order`,
      body,
      { context: new HttpContext().set(API_TOKEN, { krathemis: true }) }
    ).pipe(
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }

  sellToBuyOrder(buyOrderId: string, walletIdSellerInvestment: string, amount: number): Observable<ExecuteOrderResponse> {
    const body: SellToBuyOrderRequest = {
      buyOrderId,
      walletIdSellerInvestment,
      amount
    };

    return this.http.post<ExecuteOrderResponse>(
      `${environment.apiKrathemis}/project/token-trading/sell-to-buy-order`,
      body,
      { context: new HttpContext().set(API_TOKEN, { krathemis: true }) }
    ).pipe(
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }

  private getUserId(): string | null {
    try {
      const user = localStorage.getItem('appUnika_user');
      if (!user) return null;
      const parsedUser = JSON.parse(user);
      return parsedUser?.userID || null;
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  }

  clearAllData(): void {
    this._allProjects$.next([]);
    this._tradeData$.next({} as Trade);
    this._tokenPercentageData$.next({
      percentage: 0,
      currentPrice: 0,
      previousPrice: 0
    });
  }
}
