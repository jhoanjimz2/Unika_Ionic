import { CommonModule }                           from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule }                            from '@angular/forms';
import { IonInput, IonButton, IonIcon }           from "@ionic/angular/standalone";
import { DecimalValidatorDirective }              from 'src/app/directives/decimal-validator.directive';
import { Project }                                from 'src/app/interfaces/projects/project';
import { FormattNumberPipe }                      from 'src/app/pipes/formatt-number.pipe';
import { BuyTokenService }                        from 'src/app/services/buy-token.service';

@Component({
  selector: 'app-simulator',
  templateUrl: './simulator.component.html',
  styleUrls: ['./simulator.component.scss'],
  imports: [
    CommonModule,
    IonInput,
    IonButton,
    IonIcon,
    FormsModule,
    DecimalValidatorDirective,
    FormattNumberPipe
  ]
})
export class SimulatorComponent {
  @Output() processPayToken: EventEmitter<any> = new EventEmitter<any>();
  @Input() project: Project | null = null;
  @Input() quantity: string = '1';

  constructor(
    private buyTokenService: BuyTokenService
  ) {}

  clickProcessPayToken() {
    this.processPayToken.emit()
  }

  setQuantity() {
    this.buyTokenService.quantity = this.quantity;
  }

  get parsedQuantity(): number {
    if (!this.quantity) return 0;
    const parsed = parseFloat(this.quantity.replace(',', '.'));
    return isNaN(parsed) ? 0 : parsed;
  }

  get bonusPercent(): number {
    return Number(this.project?.metadataStages?.[0]?.bonusPercent ?? 0);
  }

  get refundFund(): number {
    return Number(this.project?.passaparolaPercentage ?? 0);
  }

  get bonusTokens(): number {
    return (this.parsedQuantity * this.bonusPercent) / 100;
  }

  get prBonus(): number {
    return (this.refundFund * this.totalPrice) / 100;
  }

  get totalTokensWithBonus(): number {
    return this.parsedQuantity + this.bonusTokens;
  }

  get totalPrice(): number {
    return this.parsedQuantity * Number(this.project?.metadataStages?.[0]?.tokenPrice ?? 0);
  }
}
