import {
  Component,
  ElementRef,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ModalController } from '@ionic/angular';

import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

import { environment } from 'src/environments/environment';
import { NgxSpinnerService } from 'ngx-spinner';
import { IBankAccount } from 'src/app/interfaces/bank-account/bank-account.interface';
import { Wallet } from 'src/app/interfaces/wallet/wallet';
import { SmsSendCodeRequest } from 'src/app/interfaces/sms-code/request/sms-send-code-request.interface';
import { Country } from 'src/app/interfaces/country/country';
import { Company } from 'src/app/interfaces/roles/company';
import { User } from 'src/app/interfaces/roles/user';
import { SmsCodeService } from 'src/app/services/sms-code.service';
import { WalletService } from 'src/app/services/wallet.service';
import { PlatformService } from 'src/app/services/platform.service';
import { WithdrawTransfer } from 'src/app/interfaces/wallet/withdraw-transfer';
import { SuccessfullyWithdrawComponent } from '../successfully-withdraw/successfully-withdraw.component';
import { ErrorWithdrawComponent } from '../error-withdraw/error-withdraw.component';
import { HeaderComponent } from 'src/app/components/header/header.component';
import {
  IonContent,
  IonCard,
  IonCardHeader,
  IonText,
  IonCardContent,
  IonCol,
  IonRow,
  IonGrid,
  IonIcon,
  IonLabel,
  IonInput,
  IonButton,
} from '@ionic/angular/standalone';
import { FormattNumberPipe } from '../../../../../pipes/formatt-number.pipe';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-withdraw',
  templateUrl: './confirm-withdraw.component.html',
  styleUrls: ['./confirm-withdraw.component.scss'],
  imports: [
    ReactiveFormsModule,
    CommonModule,
    FormattNumberPipe,
    HeaderComponent,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardContent,
    IonText,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonLabel,
    IonInput,
    IonButton,
  ],
})
export class ConfirmWithdrawComponent implements OnInit, OnDestroy {
  @Input() bankAccount: IBankAccount = {} as IBankAccount;
  @Input() amount = 0;
  @Input() wallet: Wallet | undefined;
  formCode: FormGroup = {} as FormGroup;
  smsSendCodeRequest: SmsSendCodeRequest = {} as SmsSendCodeRequest;
  smsCodeId: string = '';
  countries: Country[] = [];
  user: User | Company | undefined;

  smsCodeSuscription: Subscription | undefined;
  smsCodeRead = false;

  constructor(
    private formBuild: FormBuilder,
    private translate: TranslateService,
    private smsCodeService: SmsCodeService,
    private walletService: WalletService,
    private modalController: ModalController,
    private spinner: NgxSpinnerService,
    private platformService: PlatformService
  ) {}

  ngOnInit() {
    const user: any = localStorage.getItem('appUnika_user');
    this.user = JSON.parse(user);
    this.buildForm();
    this.getCode();

    this.smsCodeService.smsCodeSet(null);
    this.smsCodeSuscription = this.smsCodeService.smsCodeWatch().subscribe({
      next: (smsCode) => {
        if (smsCode) {
          this.smsCodeRead = true;
          this.setCode(smsCode);
        }
      },
    });
  }

  ngOnDestroy() {
    this.smsCodeService.smsCodeSet(null);
    this.smsCodeSuscription?.unsubscribe();
  }

  buildForm() {
    this.formCode = this.formBuild.group({
      code: new FormControl(null, [
        Validators.required,
        Validators.min(1),
        Validators.minLength(6),
      ]),
    });
  }

  getLastFourDigits(value: string) {
    const digitsOnly = value.replace(/\D/g, '');
    return digitsOnly.slice(-4);
  }

  withdraw() {
    const date = new Date();
    const randomNum = Math.random() * 10000;
    const num = Math.round(randomNum).toString().padStart(5, '0');
    const transactionId = num + date.getTime().toString();

    const withdraw: WithdrawTransfer = {
      iban: this.bankAccount.accountNumber,
      transactionId,
      status: true,
      isExecuted: false,
      amount: Number(this.amount),
      userId: this.user?.userID!,
      walletFrom: this.wallet?.id!,
      countryCode: this.wallet?.countryCode!,
    };
    this.walletService.createWithdrawTransfer(withdraw).subscribe({
      next: async (response) => {
        this.getWalletById(response.walletFrom);
        this.modalController.dismiss();
        const modal = await this.modalController.create({
          component: SuccessfullyWithdrawComponent,
          backdropDismiss: true,
          componentProps: {
            bankAccount: this.bankAccount,
            amount: this.amount,
            idTransaction: response.transactionId,
          },
          cssClass: 'modal-full-screen',
        });
        await modal.present();
      },
      error: async () => {
        this.modalController.dismiss();
        const modal = await this.modalController.create({
          component: ErrorWithdrawComponent,
          backdropDismiss: true,
          componentProps: {
            bankAccount: this.bankAccount,
            amount: this.amount,
            idTransaction: transactionId,
            transferRequets: withdraw,
          },
          cssClass: 'modal-full-screen',
        });
        await modal.present();
      },
    });
  }

  getCode() {
    const user: any = localStorage.getItem('appUnika_user');
    const phonePrefix = JSON.parse(user).country.phonePrefix;
    const phone = JSON.parse(user).phoneNumber;
    this.smsSendCodeRequest = {
      from: environment.appName,
      to: `${phonePrefix}${phone}`,
      text: this.translate.instant('GENERAL.VERIFICATION_CODE'),
      languageCode: localStorage.getItem('language')
        ? localStorage.getItem('language')!
        : 'it',
    };
    this.smsCodeService.sendSms(this.smsSendCodeRequest).subscribe({
      next: (response) => {
        setTimeout(() => {
          this.spinner.show();
        }, 100);
        this.smsCodeId = response.entity.id;
        setTimeout(() => {
          this.spinner.hide();
        }, 2000);
      },
    });
  }

  checkCode() {
    const code = this.formCode.controls['code'].value;
    this.smsCodeService.checkCode(code, this.smsCodeId).subscribe({
      next: (response) => {
        if (response) {
          this.withdraw();
        }
      },
    });
  }

  getWalletById(walletId: string) {
    this.walletService.findWalletById(walletId).subscribe({
      next: (response) => {
        this.walletService.myWalletSet(response);
      },
    });
  }

  async setCode(code: string) {
    this.formCode.controls['code'].setValue(code);
    this.spinner.hide();
  }
}
