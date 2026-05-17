import { Component, Input, Output, EventEmitter, OnInit }  from '@angular/core';
import { CommonModule }                                            from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormattNumberPipe }                                       from 'src/app/pipes/formatt-number.pipe';
import { DecimalValidatorDirective }                               from 'src/app/directives/decimal-validator.directive';
import { Order }                                                   from '../../view-project-trade.component';

export interface OrderAction {
  orderId: string;
  quantity: number;
  type: 'buy' | 'sell';
}

@Component({
  selector: 'app-open-order-item',
  templateUrl: './open-order-item.component.html',
  styleUrls: ['./open-order-item.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormattNumberPipe,
    ReactiveFormsModule,
    DecimalValidatorDirective
  ]
})
export class OpenOrderItemComponent implements OnInit {
  @Input() order!: Order;
  @Input() isBuy: boolean = true;
  @Output() executeOrder = new EventEmitter<OrderAction>();

  orderForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.orderForm = this.fb.group({
      quantity: ['', [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {
    // Escuchar cambios en el input
    this.orderForm.get('quantity')?.valueChanges.subscribe(() => {
      this.validateQuantity();
    });
  }

  /**
   * Valida que la cantidad no exceda la cantidad disponible
   */
  private validateQuantity(): void {
    const quantityStr = this.orderForm.get('quantity')?.value || '0';
    const quantity = this.parseCommaNumber(quantityStr);
    const maxQuantity = this.order.quantity;

    if (quantity > maxQuantity) {
      this.orderForm.patchValue({
        quantity: this.formatNumberWithComma(maxQuantity)
      }, { emitEvent: false });
    }
  }

  /**
   * Establece la cantidad máxima disponible (botón ALL)
   */
  setMaxQuantity(): void {
    this.orderForm.patchValue({
      quantity: this.formatNumberWithComma(this.order.quantity)
    });
  }

  /**
   * Ejecuta la orden de compra/venta
   */
  execute(): void {
    const quantityStr = this.orderForm.get('quantity')?.value || '0';
    const quantity = this.parseCommaNumber(quantityStr);

    if (quantity <= 0) {
      return;
    }

    if (quantity > this.order.quantity) {
      return;
    }

    this.executeOrder.emit({
      orderId: this.order.id,
      quantity: quantity,
      type: this.isBuy ? 'sell' : 'buy' // Invertido: si es orden de compra, yo vendo
    });

    // Resetear el formulario después de ejecutar
    this.orderForm.patchValue({ quantity: '' });
  }

  /**
   * Obtiene el label del botón según el tipo de orden
   */
  get buttonLabel(): string {
    return this.isBuy ? 'Sell' : 'Buy';
  }

  /**
   * Verifica si el botón debe estar deshabilitado
   */
  get isButtonDisabled(): boolean {
    const quantityStr = this.orderForm.get('quantity')?.value || '0';
    const quantity = this.parseCommaNumber(quantityStr);
    return quantity <= 0 || quantity > this.order.quantity;
  }

  // ========== Utilidades de parsing (copiadas de trade.component) ==========

  private parseCommaNumber(value: string): number {
    if (!value || value === '') return 0;
    return parseFloat(value.replace(',', '.'));
  }

  private formatNumberWithComma(value: number): string {
    return value.toString().replace('.', ',');
  }
}
