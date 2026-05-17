import {
  HttpClient,
  HttpContext,
  HttpErrorResponse,
} from '@angular/common/http';
import { Injectable }                  from '@angular/core';

import { BehaviorSubject, catchError, map, Observable, throwError } from 'rxjs';

import { environment }                                              from 'src/environments/environment';
import { API_TOKEN }                                                from 'src/app/core/interceptors/http.interceptor.service';
import { SmsSendCodeResponse }                                      from '../interfaces/sms-code/response/sms-send-code-response.interface';
import { SmsSendCodeRequest }                                       from '../interfaces/sms-code/request/sms-send-code-request.interface';

@Injectable({
  providedIn: 'root',
})
export class SmsCodeService {
  private smsCode: BehaviorSubject<string | null> = new BehaviorSubject<
    string | null
  >(null);

  constructor(private http: HttpClient) {}

  sendSms(smsSendCodeRequest: SmsSendCodeRequest) {
    return this.http
      .post<SmsSendCodeResponse>(
        `${environment.apiKrathemis}/sms-code`,
        smsSendCodeRequest,
        {
          context: new HttpContext().set(API_TOKEN, { krathemisBasic: true }),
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

  checkCode(code: string, idResponse: string) {
    return this.http
      .get<SmsSendCodeResponse>(
        `${environment.apiKrathemis}/sms-code/check/${code}/${idResponse}`,
        {
          context: new HttpContext().set(API_TOKEN, { krathemisBasic: true }),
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
  smsCodeSet(value: string | null) {
    this.smsCode.next(value);
  }
  smsCodeWatch(): Observable<string | null> {
    return this.smsCode.asObservable();
  }
}
