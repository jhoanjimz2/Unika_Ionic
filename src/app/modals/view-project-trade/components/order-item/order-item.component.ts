import { Component, Input }  from '@angular/core';
import { CommonModule }      from '@angular/common';
import { FormattNumberPipe } from 'src/app/pipes/formatt-number.pipe';
import { Order }             from '../../view-project-trade.component';

@Component({
  selector: 'app-order-item',
  templateUrl: './order-item.component.html',
  styleUrls: ['./order-item.component.scss'],
  imports: [
    CommonModule,
    FormattNumberPipe
  ]
})
export class OrderItemComponent {
  @Input() order!: Order;
  @Input() isBuy: boolean = true;
}
