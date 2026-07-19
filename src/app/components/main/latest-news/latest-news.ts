import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NewsService } from '../../../services/news.service';
import { News } from '../../../interface/news';

@Component({
  selector: 'app-latest-news',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './latest-news.html',
  styleUrl: './latest-news.css',
})
export class LatestNews implements OnInit {
  private newsService = inject(NewsService);

  latestNews = signal<News[]>([]);

  ngOnInit(): void {
    this.newsService.getAllSortedByDate().subscribe({
      next: (news) => {
        this.latestNews.set(news.slice(0, 5));
      },
      error: (err) => {
        console.error(err);
      }
    });
  }
}
