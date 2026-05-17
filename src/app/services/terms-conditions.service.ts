
import { Injectable }                                                          from '@angular/core';
import { environment }                                                         from 'src/environments/environment';
import { API_TOKEN }                                                           from '../core/interceptors/http.interceptor.service';
import { BehaviorSubject, catchError, map, Observable, switchMap, throwError } from 'rxjs';
import { HttpClient, HttpContext, HttpErrorResponse }                          from '@angular/common/http';
import { Apps }                                                                from '../interfaces/apps/apps';
import { Wallet }                                                              from '../interfaces/wallet/wallet';

@Injectable({
  providedIn: 'root'
})
export class TermsConditionsService {

  private createWalletUnika$ = new BehaviorSubject<boolean>(false);

  constructor(private http: HttpClient) {}

  getCreateWalletUnika(): Observable<boolean> {
    return this.createWalletUnika$.asObservable();
  }
  setCreateWalletUnika(data: boolean) {
    this.createWalletUnika$.next(data);
  }

  getAppsIds() {
    return this.http.get<Apps[]>(`${environment.apiKrathemis}/application`, {
      context: new HttpContext().set(API_TOKEN, { krathemis: true }),
    }).pipe(
      map((apps: Apps[]) => {
        const unikaApp = apps.find(app => app.name === 'unika');
        if (!unikaApp) {
          throw new Error('No se encontró la app "Unika".');
        }
        return unikaApp.id;
      }),
      switchMap((unikaAppId: string) => {
        return this.aceptTermsConditions(unikaAppId);
      }),
      catchError((error: HttpErrorResponse | Error) => {
        console.error('Error al aceptar términos para Unika:', error);
        return throwError(() => error);
      })
    );
  }

  aceptTermsConditions(appId: string) {
    return this.http.post(`${environment.apiKrathemis}/application/accept-terms/${appId}`, {}, {
      context: new HttpContext().set(API_TOKEN, { krathemis: true }),
    }).pipe( map((response: any) => {}))
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

}
