import { Component } from '@angular/core';
import { LatestNews } from '../../main/latest-news/latest-news';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [LatestNews],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio {}
