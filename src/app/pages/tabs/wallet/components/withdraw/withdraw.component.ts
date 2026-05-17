import { Component, Input, OnInit }                                                                                           from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ModalController }                                                                                                    from '@ionic/angular';
import { HeaderComponent }                                                                                                    from 'src/app/components/header/header.component';
import { IBankAccount, IResponseBankAccount }                                                                                 from 'src/app/interfaces/bank-account/bank-account.interface';
import { Wallet }                                                                                                             from 'src/app/interfaces/wallet/wallet';
import { BankAccountService }                                                                                                 from 'src/app/services/bank-account.service';
import { IonContent, IonCard, IonCardHeader, IonText, IonCardContent, IonLabel, IonButton, IonGrid, IonCol, IonRow, IonIcon } from '@ionic/angular/standalone';
import { FormattNumberPipe }                                                                                                  from 'src/app/pipes/formatt-number.pipe';
import { CommonModule }                                                                                                       from '@angular/common';
import { ConfirmWithdrawComponent }                                                                                           from '../confirm-withdraw/confirm-withdraw.component';

interface Action {
  icon: string;
  title: string;
  index: number;
}

@Component({
  selector: 'app-withdraw',
  templateUrl: './withdraw.component.html',
  styleUrls: ['./withdraw.component.scss'],
  imports: [
    ReactiveFormsModule,
    CommonModule,
    FormattNumberPipe,
    HeaderComponent,
    IonContent,
    IonCard,
    IonCardHeader,
    IonText,
    IonCardContent,
    IonLabel,
    IonButton,
    IonGrid,
    IonCol,
    IonRow,
    IonIcon
  ]
})
export class WithdrawComponent implements OnInit {
  @Input() wallet: Wallet = {} as Wallet;
  formWithdraw: FormGroup = {} as FormGroup;
  amounts: number[] = [100.0, 150.0, 250.0, 500.0];
  options: Action[] = [
    {
      icon: 'unika-museum',
      title: 'Trasferimento bancario',
      index: 1,
    },
    {
      icon: 'cash-outline',
      title: 'ATM Unika',
      index: 2,
    },
    {
      icon: 'cash-outline',
      title: 'Unika Cash',
      index: 3,
    },
  ];
  optionActive = 0;
  bankAccounts: IBankAccount[] = [];
  bankAccount: IBankAccount = {} as IBankAccount;
  indexAccount = 0;

  constructor(
    private formBuild: FormBuilder,
    private bankAccountService: BankAccountService,
    private modalController: ModalController
  ) {}

  ngOnInit() {
    this.buildForm();
    this.findAll();
  }

  buildForm() {
    this.formWithdraw = this.formBuild.group({
      amount: new FormControl(0, [Validators.required, Validators.min(0.1)]),
    });
  }

  withdraw() {}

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

  findAll() {
    this.bankAccountService
      .findAll({
        filterUser: true,
        offset: 1,
        limit: 100,
      })
      .subscribe(({ data, metadata }: IResponseBankAccount) => {
        this.bankAccounts = data;
      });
  }

  getLastFourDigits(value: string) {
    const digitsOnly = value.replace(/\D/g, '');
    return digitsOnly.slice(-4);
  }

  async modalConfirm() {
    const modal = await this.modalController.create({
      component: ConfirmWithdrawComponent,
      backdropDismiss: true,
      componentProps: {
        bankAccount: this.bankAccount,
        amount: this.formWithdraw.controls['amount'].value,
        wallet: this.wallet,
      },
      cssClass: 'modal-full-screen',
    });
    await modal.present();
  }
}
