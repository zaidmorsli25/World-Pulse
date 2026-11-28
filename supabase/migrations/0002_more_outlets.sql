-- Adds UN News, CBC News and the Associated Press to the approved publications (2026-11-28).
alter table public.news_articles drop constraint if exists news_articles_publication_check;
alter table public.news_articles add constraint news_articles_publication_check check (publication in (
  'Bloomberg','BBC News','The Wall Street Journal','Reuters','NPR','The New York Times','UN News','CBC News','Associated Press'
));
