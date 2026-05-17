import { Component } from '@angular/core';

@Component({
  selector: 'card',
  template: '<ng-content></ng-content>',
  styles: [`
    :host {
      padding: 0.5rem;
      width: 100%;
      background-color: #ffffff;
      border-radius: 1rem;
      box-shadow: 0px 2px 6px rgba(0, 0, 0, 0.25);
      display: grid;
      grid-template-columns: repeat(2, 1fr);
    }
  `],
  standalone: true
})
export class CardComponent {}

