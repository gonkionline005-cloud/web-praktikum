alter table public.books
  drop constraint if exists books_genre_id_fkey;

alter table public.books
  add constraint books_genre_id_fkey
  foreign key (genre_id) references public.genres(id)
  on update cascade on delete restrict;

create index if not exists books_owner_status_idx
  on public.books(owner_id, status);

create index if not exists books_genre_id_idx
  on public.books(genre_id);