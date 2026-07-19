import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NewsService } from '../../../../services/news.service';
import { News } from '../../../../interface/news';

@Component({
  selector: 'app-noticias-list',
  standalone: true,
  imports: [RouterLink, DatePipe, FormsModule],
  templateUrl: './noticias-list.html',
  styleUrl: './noticias-list.css',
})
export class NoticiasList implements OnInit {
  private newsService = inject(NewsService);

  searchQuery = signal<string>('');

  allNews = signal<News[]>([]);

  ngOnInit() {
    this.newsService.getAllSortedByDate().subscribe({
      next: (news) => {
        this.allNews.set(news);
      }
    });
  }

  filteredNews = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) {
      return this.allNews();
    }
    return this.allNews().filter((item) => item.title.toLowerCase().includes(query));
  });

  onSearch(query: string) {
    this.searchQuery.set(query);
  }

  clearSearch() {
    this.searchQuery.set('');
  }

  getTextSummary(html: string): string {
    if (!html) return '';
    // Strip HTML tags
    const plainText = html.replace(/<[^>]*>/g, ' ');
    // Replace multiple spaces with a single space and trim
    return plainText.replace(/\s+/g, ' ').trim();
  }
}
