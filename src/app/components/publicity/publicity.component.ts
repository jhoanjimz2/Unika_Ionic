import { CommonModule }      from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { CardComponent }     from '../card/card.component';

@Component({
  selector: 'app-publicity',
  templateUrl: './publicity.component.html',
  styleUrls: ['./publicity.component.scss'],
  imports: [CardComponent, CommonModule]
})
export class PublicityComponent  implements OnInit {

  constructor() { }

  ngOnInit() {}

}
