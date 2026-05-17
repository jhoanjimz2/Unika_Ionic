import { Injectable } from '@angular/core';
import { addIcons } from 'ionicons';

@Injectable({
  providedIn: 'root',
})
export class CustomIconsServiceService {
  constructor() {
    addIcons({
      'unika-icon': 'assets/custom-icons/unika-icon.svg',

      'unika-double-check-success':
        'assets/custom-icons/unika-double-check-success.svg',
      'unika-wallet-default': 'assets/custom-icons/wallet_default.svg',
      'unika-wallet-active': 'assets/custom-icons/wallet_active.svg',

      'unika-all-default': 'assets/custom-icons/all_default.svg',
      'unika-all-active': 'assets/custom-icons/all_active.svg',

      'unika-home-default': 'assets/custom-icons/home_default.svg',
      'unika-home-active': 'assets/custom-icons/home_active.svg',

      'unika-newco-default': 'assets/custom-icons/newco_default.svg',
      'unika-newco-active': 'assets/custom-icons/newco_active.svg',

      'unika-arrows': 'assets/custom-icons/arrows.svg',
      'unika-logo': 'assets/custom-icons/logo.svg',

      'unika-check-true': 'assets/custom-icons/check_true.svg',
      'unika-wallet-distribution':
        'assets/custom-icons/wallet_distribution.svg',

      'unika-arrow-to-map': 'assets/custom-icons/arrow_to_map.svg',

      'unika-invia': 'assets/custom-icons/invia.svg',
      'unika-paga': 'assets/custom-icons/paga.svg',
      'unika-ricevi': 'assets/custom-icons/ricevi.svg',
      'unika-movements': 'assets/custom-icons/movements.svg',

      'unika-logout': 'assets/custom-icons/logout.svg',

      'unika-community': 'assets/custom-icons/community.svg',
      'unika-wallet': 'assets/custom-icons/wallet.svg',

      'unika-museum': 'assets/custom-icons/museum.svg',
      'unika-card': 'assets/custom-icons/card.svg',

      'unika-security': 'assets/custom-icons/security.svg',
      'unika-id-card': 'assets/custom-icons/id-card.svg',

      'unika-check-input': 'assets/custom-icons/check_input.svg',

      'unika-copy': 'assets/custom-icons/copy.svg',
      'unika-pending-wire-transfer':
        'assets/custom-icons/pending_wire_transfer.svg',

      'unika-user-plus': 'assets/custom-icons/unika-user-plus.svg',

      'unika-compare-arrows': 'assets/custom-icons/unika-compare-arrows.svg',
      'unika-edit': 'assets/custom-icons/unika-edit.svg',

      'unika-icon-wallet-mov-payment':
        'assets/custom-icons/wallet-movements/payment.svg',
      'unika-icon-wallet-mov-reception':
        'assets/custom-icons/wallet-movements/reception.svg',
      'unika-icon-wallet-mov-refund':
        'assets/custom-icons/wallet-movements/refund.svg',
      'unika-icon-wallet-mov-send':
        'assets/custom-icons/wallet-movements/send.svg',
      'unika-icon-wallet-mov-commission':
        'assets/custom-icons/wallet-movements/send.svg',
      'unika-icon-wallet-mov-cashback':
        'assets/custom-icons/wallet-movements/refund.svg',

      'exchange-listing': 'assets/custom-icons/exchange_listing.svg',
      'listing-price': 'assets/custom-icons/listing_price.svg',
      'price-increment': 'assets/custom-icons/price_increment.svg',

      'passaparola-suggest2': 'assets/custom-icons/passaparola-suggest2.svg',
      'passaparola-how-to-get-there':
        'assets/custom-icons/passaparola-how-to-get-there.svg',
    });
  }
}
