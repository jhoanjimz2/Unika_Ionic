import { Component, OnInit }           from '@angular/core';
import { CommonModule }                from '@angular/common';
import { FormsModule }                 from '@angular/forms';
import { IonContent }                  from '@ionic/angular/standalone';
import { HeaderComponent }             from 'src/app/components/header/header.component';
import { WalletSaldoComponent }        from 'src/app/components/wallet-saldo/wallet-saldo.component';
import { WalletDistributionComponent } from 'src/app/components/wallet-distribution/wallet-distribution.component';
import { CardFuntionsWalletComponent } from 'src/app/components/card-funtions-wallet/card-funtions-wallet.component';

@Component({
  selector: 'app-wallet',
  templateUrl: './wallet.page.html',
  styleUrls: ['./wallet.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    CommonModule,
    FormsModule,
    HeaderComponent,
    WalletSaldoComponent,
    WalletDistributionComponent,
    CardFuntionsWalletComponent
  ]
})
export class WalletPage implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
