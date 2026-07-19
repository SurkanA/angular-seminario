import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { NewsService } from '../../../../services/news.service';
import { News } from '../../../../interface/news';

@Component({
  selector: 'app-noticias-detalle',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './noticias-detalle.html',
  styleUrl: './noticias-detalle.css',
})
export class NoticiasDetalle {
  private route = inject(ActivatedRoute);
  private newsService = inject(NewsService);

  noticia = signal<News | undefined>(undefined);
  prevNoticia = signal<News | undefined>(undefined);
  nextNoticia = signal<News | undefined>(undefined);

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id') ?? '';
      this.newsService.getById(id).subscribe({
        next: (current) => {
          this.noticia.set(current);
          if (current) {
            this.newsService.getAllSortedByDate().subscribe({
              next: (list) => {
                const index = list.findIndex((n) => n.id === current.id);
                this.prevNoticia.set(index > 0 ? list[index - 1] : undefined);
                this.nextNoticia.set(index < list.length - 1 ? list[index + 1] : undefined);
              }
            });
          } else {
            this.prevNoticia.set(undefined);
            this.nextNoticia.set(undefined);
          }
        },
        error: () => {
          this.noticia.set(undefined);
          this.prevNoticia.set(undefined);
          this.nextNoticia.set(undefined);
        }
      });
    });
  }
}
