import { Component, Input, OnInit }                                                                                           from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ModalController }                                                                                                    from '@ionic/angular';

import { TranslateService }                                                                                                   from '@ngx-translate/core';
import { ToastrService }                                                                                                      from 'ngx-toastr';
import { NgxSpinnerService }                                                                                                  from 'ngx-spinner';

import { loadStripe }                                                                                                         from '@stripe/stripe-js';


import { environment }                                                                                                        from 'src/environments/environment';
import { Wallet }                                                                                                             from 'src/app/interfaces/wallet/wallet';
import { PaymentMethod }                                                                                                      from 'src/app/interfaces/stripe/payment-method.interface';
import { MainWallets }                                                                                                        from 'src/app/interfaces/wallet/main-wallets.interface';
import { TransferATMRequets }                                                                                                 from 'src/app/interfaces/wallet/requets/transfer-atm-requets.interface';
import { StripeService }                                                                                                      from 'src/app/services/stripe.service';
import { WalletService }                                                                                                      from 'src/app/services/wallet.service';
import { BankCardService }                                                                                                    from 'src/app/services/bank-card.service';
import { CreatePaymentIntent }                                                                                                from 'src/app/interfaces/stripe/requets/create-payment-intent.interface';
import { Operations }                                                                                                         from 'src/app/interfaces/wallet/enum/operations.interfaces';
import { Reasons }                                                                                                            from 'src/app/interfaces/wallet/enum/reasons.interfaces';
import { IResponseBankCard }                                                                                                  from 'src/app/interfaces/bank-card/bank-card.interface';
import { GatewayService }                                                                                                     from 'src/app/services/gateway.service';
import { RechargeInGateway }                                                                                                  from 'src/app/interfaces/gateway/requets/recharge.interface';
import { HeaderComponent }                                                                                                    from 'src/app/components/header/header.component';
import { IonCard, IonCardContent, IonCardHeader, IonText, IonLabel, IonGrid, IonRow, IonCol, IonIcon, IonContent, IonButton } from '@ionic/angular/standalone';
import { CommonModule }                                                                                                       from '@angular/common';
import { FormattNumberPipe }                                                                                                  from 'src/app/pipes/formatt-number.pipe';
import { RechargeSuccesfullyComponent }                                                                                       from '../recharge-succesfully/recharge-succesfully.component';
import { AddPaymentMethodComponent }                                                                                          from 'src/app/modals/add-payment-method/add-payment-method.component';

interface Action {
  icon: string;
  title: string;
  index: number;
}

@Component({
  selector: 'app-recharge',
  templateUrl: './recharge.component.html',
  styleUrls: ['./recharge.component.scss'],
  imports: [
    FormattNumberPipe,
    CommonModule,
    ReactiveFormsModule,
    HeaderComponent,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonText,
    IonLabel,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonContent
  ]
})
export class RechargeComponent implements OnInit {
  stripe: any;
  @Input() wallet: Wallet = {} as Wallet;
  formWithdraw: FormGroup = {} as FormGroup;
  amounts: number[] = [100.0, 150.0, 250.0, 500.0];
  options: Action[] = [
    {
      icon: 'cash-outline',
      title: 'WALLET.MODAL_WITHDRAW.BACK_TRANSFER',
      index: 1,
    },
    {
      icon: 'cash-outline',
      title: 'WALLET.MODAL_WITHDRAW.ATM_PASSAPAROLA',
      index: 2,
    },
    {
      icon: 'cash-outline',
      title: 'WALLET.MODAL_WITHDRAW.PASSAPAROLA_CASH',
      index: 3,
    },
  ];
  optionActive = 0;
  paymentMethods: PaymentMethod[] = [];
  paymentMethod: PaymentMethod | undefined;
  loading = false;
  indexPayment = 0;
  mainWallets: MainWallets = {} as MainWallets;
  transferRequets: TransferATMRequets = {} as TransferATMRequets;

  constructor(
    private formBuild: FormBuilder,
    private stripeService: StripeService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private translate: TranslateService,
    private modalController: ModalController,
    private walletService: WalletService,
    private bankCardService: BankCardService,
    private gatewayService: GatewayService
  ) {}

  async ngOnInit() {
    this.buildForm();
    this.getPaymentMethods();
    this.getMainWallets();
    this.stripe = await loadStripe(environment.stripe.public_key);
  }

  buildForm() {
    this.formWithdraw = this.formBuild.group({
      amount: new FormControl(0, [Validators.required, Validators.min(0.1)]),
    });
  }

  focus() {
    if (this.formWithdraw.controls['amount'].value === 0)
      this.formWithdraw.controls['amount'].setValue('');
  }

  losesFocus() {
    if (this.formWithdraw.controls['amount'].value === '')
      this.formWithdraw.controls['amount'].setValue(0);
  }

  setAmount(amount: number) {
    this.formWithdraw.controls['amount'].setValue(amount);
  }

  getMainWallets() {
    this.walletService.findMainWallets().subscribe({
      next: (response) => (this.mainWallets = response),
    });
  }

  recharge() {
    this.loading = true;
    this.formWithdraw.controls['amount'].setValue(
      +this.formWithdraw.controls['amount'].value
    );
    const createPaymentIntent: CreatePaymentIntent = {
      amount: this.formWithdraw.controls['amount'].value * 100,
      currency: 'eur',
      customerId: this.paymentMethod?.data[0].customer!,
      paymentMethod: this.paymentMethod?.data[0].id!,
    };

    this.stripeService.createPaymentIntent(createPaymentIntent).subscribe({
      next: async (response) => {
        setTimeout(() => {
          this.spinner.show();
        }, 150);
        const { error: confirmError } = await this.stripe.confirmCardPayment(
          response.client_secret
        );
        if (confirmError) {
          this.translate.instant('WALLET.RECHARGE.ERROR_PAYMENT');
          this.spinner.hide();
          this.loading = false;
          return;
        }
        this.transferAtm();
      },
    });
  }

  async modalOptionsRecharge() {
    const modal = await this.modalController.create({
      component: AddPaymentMethodComponent,
      cssClass: 'modal-100vh',
      backdropDismiss: true,
      componentProps: { wallet: this.wallet },
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (!data) return;
    const customer = data.customer;
    this.stripeService.getPaymentMethod(customer.id).subscribe({
      next: (response) => {
        this.paymentMethods.push(response);
      },
    });
  }

  transferAtm() {
    this.transferRequets = {
      walletFrom: this.mainWallets.recharge.id!,
      walletTo: this.wallet.id!,
      amount: this.formWithdraw.controls['amount'].value,
      typeOperation: Operations.recharge,
      status: 1,
      reason: Reasons.send,
      observation: '',
      reasonStatusTransfer: Reasons.send,
      transactionType: 'receive',
    };
    this.walletService.transferATM(this.transferRequets).subscribe({
      next: (response) => {
        this.modalController.dismiss();
        const arrayId = response.id.split('-');
        const idTransaction = arrayId[arrayId.length - 1];
        this.getWalletById();
        this.transferSuccessfully(idTransaction);
      },
      error: () => {
        this.toastr.error(
          this.translate.instant('WALLET.RECHARGE.ERROR_RECHARGE')
        );
        this.loading = false;
      },
    });
  }

  rechargeGateway() {
    const requets: RechargeInGateway = {
      amount: this.formWithdraw.controls['amount'].value,
      description: 'Recharge',
      idStripe: this.paymentMethod?.data[0].customer!,
      payment_method: this.paymentMethod?.data[0].id!,
      walletCode: this.wallet.id!,
    };

    this.gatewayService.recharge(requets).subscribe({
      next: (response) => {
        this.modalController.dismiss();
        // const arrayId = response.id.split('-');
        // const idTransaction = arrayId[arrayId.length - 1];
        this.getWalletById();
        this.transferSuccessfully('idTransaction');
      },
      error: () => {
        this.toastr.error(
          this.translate.instant('WALLET.RECHARGE.ERROR_RECHARGE')
        );
        this.loading = false;
      },
    });
  }

  async transferSuccessfully(idTransaction: string) {
    const modal = await this.modalController.create({
      component: RechargeSuccesfullyComponent,
      backdropDismiss: true,
      componentProps: {
        amount: this.formWithdraw.controls['amount'].value,
        idTransaction,
        paymentMethod: this.paymentMethod,
      },
      cssClass: 'modal-full-screen',
    });
    await modal.present();
  }

  getWalletById() {
    this.walletService.findWalletById(this.wallet.id!).subscribe({
      next: (response) => {
        this.walletService.myWalletSet(response);
      },
    });
  }

  getPaymentMethods() {
    this.bankCardService
      .findAll({
        filterUser: true,
        offset: 1,
        limit: 1000,
      })
      .subscribe(({ data }: IResponseBankCard) => {
        const customerIds: string[] = data.map((card) => {
          return card.idStripe;
        });

        this.stripeService.getPaymentMethods(customerIds).subscribe({
          next: (response) => {
            this.paymentMethods = response;
          },
        });
      });
  }
}
