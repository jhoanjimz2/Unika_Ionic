import { Injectable }                                               from '@angular/core';
import { BehaviorSubject, catchError, map, Observable, throwError } from 'rxjs';
import { Project }                                                  from '../interfaces/projects/project';
import { HttpClient, HttpContext, HttpErrorResponse }               from '@angular/common/http';
import { RequestBuy }                                               from '../interfaces/buy/request';
import { environment }                                              from 'src/environments/environment';
import { API_TOKEN }                                                from '../core/interceptors/http.interceptor.service';

@Injectable({
  providedIn: 'root'
})
export class BuyTokenService {

  private projectSelect$ = new BehaviorSubject<Project | null>(null);
  private quantity$ = new BehaviorSubject<string>('')

  constructor(private http: HttpClient) {}

  get getProjectSelect(): Observable<Project | null> {
    return this.projectSelect$.asObservable();
  }
  set getProjectSelect(value: Project | null) {
    this.projectSelect$.next(value);
  }

  get quantity(): Observable<string> {
    return this.quantity$.asObservable();
  }
  set quantity(value: string) {
    this.quantity$.next(value);
  }

  buyToken(requestBuy: RequestBuy) {
    return this.http.post(`${environment.apiKrathemis}/project/tokens/buy`, requestBuy, {
      context: new HttpContext().set(API_TOKEN, { krathemis: true })
    }).pipe( map((response: any) => {}))
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

}
