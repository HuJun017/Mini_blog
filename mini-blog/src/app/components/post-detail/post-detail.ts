import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Post } from '../../models/post.model';
import { PostService } from '../../services/post';
import { categoryColor, dayMonth, isoDate, longDate, year } from '../../shared/format';

@Component({
  selector: 'app-post-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './post-detail.html',
  styleUrls: ['./post-detail.css']
})
export class PostDetailComponent implements OnInit {
  post: Post | undefined;

  readonly categoryColor = categoryColor;
  readonly dayMonth = dayMonth;
  readonly year = year;
  readonly isoDate = isoDate;
  readonly longDate = longDate;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private postService: PostService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.post = this.postService.getPostById(id);
  }

  get paragraphs(): string[] {
    return (this.post?.content ?? '').split(/\n+/).filter(p => p.trim());
  }

  get readingMinutes(): number {
    const words = (this.post?.content ?? '').trim().split(/\s+/).length;
    return Math.max(1, Math.round(words / 200));
  }

  deletePost(): void {
    if (this.post && confirm(`Eliminare "${this.post.title}"? Non si può annullare.`)) {
      this.postService.deletePost(this.post.id);
      this.router.navigate(['/posts']);
    }
  }
}
