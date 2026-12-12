import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Post } from '../../models/post.model';
import { PostService } from '../../services/post';
import { categoryColor, dayMonth, isoDate, longDate, year } from '../../shared/format';

@Component({
  selector: 'app-post-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './post-list.html',
  styleUrls: ['./post-list.css']
})
export class PostListComponent implements OnInit {
  posts: Post[] = [];
  allPosts: Post[] = [];

  searchTerm = '';
  searchMode: 'keyword' | 'id' = 'keyword';
  searchResults: Post[] = [];
  isSearchActive = false;
  selectedCategory = '';
  availableCategories: string[] = [];
  availableIds: number[] = [];

  readonly categoryColor = categoryColor;
  readonly dayMonth = dayMonth;
  readonly year = year;
  readonly isoDate = isoDate;

  constructor(private postService: PostService) {}

  ngOnInit(): void {
    this.postService.getAllPosts().subscribe(posts => {
      this.allPosts = this.byDateDesc(posts);
      this.updateSearchOptions();
      this.onSearch();
    });
  }

  get authorCount(): number {
    return new Set(this.allPosts.map(p => p.author)).size;
  }

  get oldestDate(): string {
    const last = this.allPosts[this.allPosts.length - 1];
    return last ? longDate(last.date) : '';
  }

  deletePost(post: Post): void {
    if (confirm(`Eliminare "${post.title}"? Non si può annullare.`)) {
      this.postService.deletePost(post.id);
    }
  }

  getExcerpt(content: string): string {
    return content.length > 180 ? content.substring(0, 180).trimEnd() + '…' : content;
  }

  updateSearchOptions(): void {
    this.availableCategories = [...new Set(this.allPosts.map(post => post.category))].sort();
    this.availableIds = this.allPosts
      .map(post => post.id)
      .filter(id => id != null)
      .sort((a, b) => a - b);
  }

  onSearchModeChange(): void {
    this.searchTerm = '';
    this.onSearch();
  }

  toggleCategory(category: string): void {
    this.selectedCategory = this.selectedCategory === category ? '' : category;
    this.onSearch();
  }

  onSearch(): void {
    const term = this.searchTerm.trim();

    if (!term && !this.selectedCategory) {
      this.showAllPosts();
      return;
    }

    let results =
      this.searchMode === 'id' && term
        ? this.allPosts.filter(post => post.id === Number(term))
        : this.allPosts.filter(post => this.matchesKeyword(post, term.toLowerCase()));

    if (this.selectedCategory) {
      results = results.filter(post => post.category === this.selectedCategory);
    }

    this.isSearchActive = true;
    this.searchResults = results;
    this.posts = results;
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.showAllPosts();
  }

  showAllPosts(): void {
    this.isSearchActive = false;
    this.searchResults = [];
    this.posts = [...this.allPosts];
  }

  getSearchPlaceholder(): string {
    return this.searchMode === 'id'
      ? `Numero del post, per esempio ${this.availableIds[0] ?? 1}`
      : 'Cerca per titolo, testo, autore o categoria';
  }

  /** Riga di stato sotto la ricerca, es. "2 post per “angular” in Tecnologia". */
  get statusText(): string {
    const n = this.searchResults.length;
    const term = this.searchTerm.trim();
    let text = n === 0 ? 'Nessun post' : n === 1 ? '1 post' : `${n} post`;
    if (term) {
      text += this.searchMode === 'id' ? ` con numero ${term}` : ` per “${term}”`;
    }
    if (this.selectedCategory) {
      text += ` in ${this.selectedCategory}`;
    }
    return text;
  }

  /** Evidenzia il termine cercato (testo già sanificato da Angular via [innerHTML]). */
  highlightSearchTerm(text: string): string {
    const term = this.searchTerm.trim();
    const safe = this.escapeHtml(text);
    if (!this.isSearchActive || this.searchMode === 'id' || !term) {
      return safe;
    }
    const pattern = this.escapeHtml(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${pattern})`, 'gi'), '<mark>$1</mark>');
  }

  private matchesKeyword(post: Post, term: string): boolean {
    if (!term) return true;
    return [post.title, post.content, post.author, post.category].some(field =>
      field?.toLowerCase().includes(term)
    );
  }

  private byDateDesc(posts: Post[]): Post[] {
    return [...posts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  private escapeHtml(text: string): string {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}
