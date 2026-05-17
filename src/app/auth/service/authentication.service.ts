import {
  HttpClient,
  HttpContext,
  HttpErrorResponse,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { BehaviorSubject, catchError, map, Observable, throwError } from 'rxjs';
import { LoginRequets } from 'src/app/interfaces/auth/login';
import { Company } from 'src/app/interfaces/roles/company';
import { User } from 'src/app/interfaces/roles/user';
import { environment } from 'src/environments/environment';
import { ModalController } from '@ionic/angular';
import { Router } from '@angular/router';
import { API_TOKEN } from 'src/app/core/interceptors/http.interceptor.service';

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  private user$ = new BehaviorSubject<User | Company | any>({});

  userToken: string = '';
  basicToken: string = '';

  constructor(
    private http: HttpClient,
    private spinner: NgxSpinnerService,
    private router: Router,
    private modalCtrl: ModalController
  ) {
    this.loadStorage();
  }

  getUser(): Observable<User | Company | any> {
    return this.user$.asObservable();
  }
  setUser(data: User | Company | any) {
    this.user$.next(data);
  }

  loadStorage() {
    const user = localStorage.getItem('appUnika_user');
    const userToken = localStorage.getItem('appUnika_userToken');
    this.user$.next(user ? JSON.parse(user) : ({} as User));
    this.userToken = userToken ? userToken : '';
  }

  basicAuth() {
    return this.http
      .post(`${environment.apiKrathemis}/auth/authentication`, {})
      .pipe(
        map((response: any) => {
          this.basicToken = response.token!;
          localStorage.setItem('appUnika_basicToken', this.basicToken);
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  login(data: LoginRequets): Observable<User> {
    return this.http
      .post<User>(`${environment.apiKrathemis}/auth/login`, data, {})
      .pipe(
        map((response) => {
          this.userToken = response.token!;
          this.user$.next(response);
          localStorage.setItem('appUnika_userToken', this.userToken);
          localStorage.setItem(
            'appUnika_user',
            JSON.stringify(this.user$.value)
          );
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  async logout() {
    this.spinner.show();
    try {
      const modalController = this.modalCtrl;
      let modal = await modalController.getTop();
      while (modal) {
        if (modal.id !== 'modalSplashScreen') {
          await modalController.dismiss();
        } else {
          break;
        }
        modal = await modalController.getTop();
      }
    } catch (error) {
      console.error('Error closing modals:', error);
    }
    localStorage.removeItem('appUnika_userToken');
    localStorage.removeItem('appUnika_walletToken');
    localStorage.removeItem('appUnika_loginSeat');
    localStorage.removeItem('appUnika_isLoginSeat');
    this.router.navigateByUrl('/login', { replaceUrl: true });
    this.spinner.hide();
  }

  checkLogin(data: LoginRequets) {
    return this.http
      .post<User>(`${environment.apiKrathemis}/auth/login`, data, {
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
}
