import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NewsService } from '../../../../../services/news.service';
import { DeleteButton } from '../delete-button/delete-button';
import { News } from '../../../../../interface/news';

@Component({
  selector: 'app-admin-noticias-list',
  standalone: true,
  imports: [RouterLink, DatePipe, FormsModule, DeleteButton],
  templateUrl: './admin-noticias-list.html',
  styleUrl: './admin-noticias-list.css',
})
export class AdminNoticiasList implements OnInit {
  private newsService = inject(NewsService);

  searchQuery = signal<string>('');
  searchOpen = signal<boolean>(false);
  deletingId = signal<string | null>(null);

  allNews = signal<News[]>([]);

  filteredNews = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) {
      return this.allNews();
    }
    return this.allNews().filter((item) => item.title.toLowerCase().includes(query));
  });

  ngOnInit() {
    this.loadNews();
  }

  loadNews() {
    this.newsService.getAllSortedByDate().subscribe({
      next: (news) => {
        this.allNews.set(news);
      }
    });
  }

  toggleSearch() {
    this.searchOpen.set(!this.searchOpen());
  }

  onSearch(query: string) {
    this.searchQuery.set(query);
  }

  clearSearch() {
    this.searchQuery.set('');
  }

  onDelete(id: string) {
    this.deletingId.set(id);
    this.newsService.delete(id).subscribe({
      next: () => {
        this.loadNews();
        this.deletingId.set(null);
      },
      error: () => {
        this.deletingId.set(null);
      }
    });
  }
}
