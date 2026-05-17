import { Injectable }                 from '@angular/core';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  map,
  Observable,
  throwError,
} from 'rxjs';
import { API_TOKEN }                  from '../core/interceptors/http.interceptor.service';
import { environment }                from 'src/environments/environment';
import {
  HttpClient,
  HttpContext,
  HttpErrorResponse,
} from '@angular/common/http';
import { Wallet }                     from '../interfaces/wallet/wallet';
import { WorldRewardPoints }          from '../interfaces/community/world-reward-points.interface';
import { TransferRecharge }           from '../interfaces/wallet/transfer-recharge.interface';
import { TransferATMResponse }        from '../interfaces/wallet/response/transfer-atm-response.interface';
import { TransferATMRequets }         from '../interfaces/wallet/requets/transfer-atm-requets.interface';
import { WithdrawTransfer }           from '../interfaces/wallet/withdraw-transfer';
import { WalletTransactionsResponse } from '../interfaces/wallet/wallet-transaction-response.interface';
import { WalletTransaction }          from '../interfaces/wallet/wallet-transaction.interface';
import { MainWallets }                from '../interfaces/wallet/main-wallets.interface';

@Injectable({
  providedIn: 'root',
})
export class WalletService {
  private myWallet: BehaviorSubject<any>;
  private myWalletAtm$ = new BehaviorSubject<Wallet>({} as Wallet);
  private myWalletNik$ = new BehaviorSubject<Wallet>({} as Wallet);

  private showSaldoAtm$ = new BehaviorSubject<boolean>(false);
  private showSaldoNik$ = new BehaviorSubject<boolean>(false);

  constructor(private http: HttpClient) {
    this.myWallet = new BehaviorSubject(false);
  }

  loadDataWallets() {
    const user = JSON.parse(localStorage.getItem('appUnika_user')!);
    this.findDefaultWallet(user.userID!);
    this.findDefaultWalletNik(user.userID!);
  }
  getMyWalletAtm(): Observable<Wallet> {
    return this.myWalletAtm$.asObservable();
  }
  getMyWalletNik(): Observable<Wallet> {
    return this.myWalletNik$.asObservable();
  }
  getShowSaldo(): Observable<{
    showSaldoAtm: boolean;
    showSaldoToken: boolean;
  }> {
    return combineLatest([
      this.showSaldoAtm$.asObservable(),
      this.showSaldoNik$.asObservable(),
    ]).pipe(
      map(([showSaldoAtm, showSaldoToken]) => ({
        showSaldoAtm,
        showSaldoToken,
      }))
    );
  }
  setShowSaldoOptions(options: {
    showSaldoAtm: boolean;
    showSaldoToken: boolean;
  }): void {
    this.showSaldoAtm$.next(options.showSaldoAtm);
    this.showSaldoNik$.next(options.showSaldoToken);
  }
  findDefaultWallet(userId: string, showSpinner: boolean = true): void {
    this.http
      .get<Wallet>(
        `${environment.apiUnika}/wallet/find-default-wallet/${userId}`,
        {
          context: new HttpContext().set(API_TOKEN, { krathemis: true, showSpinner }),
        }
      )
      .subscribe({
        next: (wallet: Wallet) => this.myWalletAtm$.next(wallet),
      });
  }

  findMainWallets() {
    return this.http
      .get<MainWallets>(`${environment.apiUnika}/wallet/find/main-wallets`, {
        context: new HttpContext().set(API_TOKEN, { krathemis: true }),
      })
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  findDefaultWalletContacts(userId: string) {
    return this.http
      .get<Wallet>(
        `${environment.apiUnika}/wallet/find-default-wallet/${userId}`,
        {
          context: new HttpContext().set(API_TOKEN, { krathemis: true }),
        }
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }
  findDefaultWalletNik(userId: string, showSpinner: boolean = true): void {
    this.http
      .get<Wallet>(
        `${environment.apiUnika}/wallet/find-default-unika-wallet/${userId}`,
        {
          context: new HttpContext().set(API_TOKEN, { krathemis: true, showSpinner }),
        }
      )
      .subscribe({
        next: (wallet: Wallet) => this.myWalletNik$.next(wallet),
      });
  }
  createWalletUnika(wallet: Wallet) {
    return this.http
      .post(`${environment.apiUnika}/wallet`, wallet, {
        context: new HttpContext().set(API_TOKEN, { krathemis: true }),
      })
      .pipe(map((response: any) => {}))
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  findWorldRewardPointsByCountry(codeCountry: string) {
    return this.http
      .get<WorldRewardPoints[]>(
        `${environment.apiUnika}/wallet/find/world-reward-points-by-country/${codeCountry}`,
        {
          context: new HttpContext().set(API_TOKEN, { krathemis: true }),
        }
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  createTransferRecharge(transferRecharge: TransferRecharge) {
    return this.http
      .post<TransferRecharge>(
        `${environment.apiUnika}/wallet/transfer-recharge`,
        transferRecharge,
        {
          context: new HttpContext().set(API_TOKEN, { krathemis: true }),
        }
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  findWalletByUserIdAndProg(code: string) {
    return this.http
      .get<Wallet>(
        `${environment.apiUnika}/wallet/find-one-by-userId-and-prog/${code}`,
        {
          context: new HttpContext().set(API_TOKEN, { krathemis: true }),
        }
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }
  transferATM(transferRequets: TransferATMRequets) {
    return this.http
      .post<TransferATMResponse>(
        `${environment.apiUnika}/wallet/transfer-atm`,
        transferRequets,
        {
          context: new HttpContext().set(API_TOKEN, { krathemis: true }),
        }
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }
  findWalletById(id: string) {
    return this.http
      .get<Wallet>(`${environment.apiUnika}/wallet/${id}`, {
        context: new HttpContext().set(API_TOKEN, { krathemis: true }),
      })
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }
  myWalletSet(value: Wallet) {
    localStorage.setItem('walletSelected', JSON.stringify(value));
    this.myWallet.next(value);
  }

  findWalletsByUserId(userId: string) {
    return this.http
      .get<Wallet[]>(
        `${environment.apiUnika}/wallet/find-wallets-by-user-id/${userId}`,
        {
          context: new HttpContext().set(API_TOKEN, { krathemis: true }),
        }
      )
      .pipe(
        map((response) => {
          const wallets = response.filter(
            (wallet) => !wallet.isInvestment && !wallet.isNik
          );
          return wallets;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }
  createWithdrawTransfer(withdrawTransfer: WithdrawTransfer) {
    return this.http
      .post<WithdrawTransfer>(
        `${environment.apiUnika}/wallet/withdraw-transfer`,
        withdrawTransfer,
        {
          context: new HttpContext().set(API_TOKEN, { krathemis: true }),
        }
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  transactionsByWalletId(
    walletId: string,
    filter: 'all' | 'received' | 'paid' | 'standby',
    offset: number,
    limit: number,
    month: number,
    year: number
  ) {
    return this.http
      .get<WalletTransactionsResponse>(
        `${environment.apiUnika}/wallet/transactions-by-wallet-id/${walletId}/${filter}`,
        {
          context: new HttpContext().set(API_TOKEN, { krathemis: true }),
          params: {
            limit,
            offset,
            keyword: '',
            dateFrom: '',
            dateTo: '',
            month,
            year,
            languageCode: localStorage.getItem('language')
              ? localStorage.getItem('language')!
              : 'it',
          },
        }
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }
  acceptTranferATM(id: string) {
    return this.http
      .get<WalletTransaction>(
        `${environment.apiUnika}/wallet/accept-transaction/${id}`,
        {
          context: new HttpContext().set(API_TOKEN, { krathemis: true }),
        }
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  declineTranferATM(id: string) {
    return this.http
      .get<WalletTransaction>(
        `${environment.apiUnika}/wallet/decline-transaction/${id}`,
        {
          context: new HttpContext().set(API_TOKEN, { krathemis: true }),
        }
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  createWallet(wallet: Wallet) {
    return this.http
      .post<Wallet>(`${environment.apiUnika}/wallet`, wallet, {
        context: new HttpContext().set(API_TOKEN, { krathemisBasic: true }),
      })
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  findUserDefaultWallet(userId: string) {
    return this.http
      .get<Wallet>(
        `${environment.apiUnika}/wallet/find-default-wallet/${userId}`,
        {
          context: new HttpContext().set(API_TOKEN, { krathemis: true }),
        }
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }
}
