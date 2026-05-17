import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable }                    from '@angular/core';
import { MenuNav }                       from '../interfaces/menu/menu';
import { catchError, map, throwError }   from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MenuService {

  constructor(private http: HttpClient) {}

  gerMenuUser() {
    return this.http
      .get<MenuNav[]>('../../../assets/data-json/menu-user.json', {})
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
