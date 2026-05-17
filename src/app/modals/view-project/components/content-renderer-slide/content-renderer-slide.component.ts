import { CommonModule }     from '@angular/common';
import { Component, Input } from '@angular/core';

export interface ContentSection {
  title: string | null;
  parrafo: string | null;
  sections: ContentSection[];
  img: string | null;
  grafic: string | null;
}

@Component({
  selector: 'app-content-renderer-slide',
  templateUrl: './content-renderer-slide.component.html',
  styleUrls: ['./content-renderer-slide.component.scss'],
  imports: [CommonModule]
})
export class ContentRendererSlideComponent  {
  @Input() sections: ContentSection[] = [];
  @Input() level: number = 1;
}
