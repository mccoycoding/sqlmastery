/**
 * Shared extended `films` dataset for the aggregation lessons (GROUP BY, HAVING,
 * LIMIT/aliasing). More rows per genre/director/country so group aggregates are
 * meaningful. Kept in one place so the three lessons stay in sync.
 */
export const FILMS_EXT_SEED = `
CREATE TABLE films (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  director TEXT,
  country TEXT,
  release_year INTEGER,
  runtime_min INTEGER,
  genre TEXT,
  rating REAL,
  box_office_m REAL
);
INSERT INTO films (id,title,director,country,release_year,runtime_min,genre,rating,box_office_m) VALUES
  (1,'Spirited Away','Hayao Miyazaki','Japan',2001,125,'Animation',8.6,395.6),
  (2,'Parasite','Bong Joon-ho','South Korea',2019,132,'Thriller',8.5,263.1),
  (3,'Mad Max: Fury Road','George Miller','Australia',2015,120,'Action',8.1,375.0),
  (4,'The Grand Budapest Hotel','Wes Anderson','USA',2014,99,'Comedy',8.1,172.9),
  (5,'Whiplash','Damien Chazelle','USA',2014,106,'Drama',8.5,49.0),
  (6,'Arrival','Denis Villeneuve','USA',2016,116,'Sci-Fi',7.9,203.4),
  (7,'Coco','Lee Unkrich','USA',2017,105,'Animation',8.4,807.8),
  (8,'Get Out','Jordan Peele','USA',2017,104,'Thriller',7.7,255.4),
  (9,'Dune','Denis Villeneuve','USA',2021,155,'Sci-Fi',8.0,401.8),
  (10,'La La Land','Damien Chazelle','USA',2016,128,'Musical',8.0,447.4),
  (11,'Interstellar','Christopher Nolan','USA',2014,169,'Sci-Fi',8.7,701.7),
  (12,'Knives Out','Rian Johnson','USA',2019,130,'Comedy',7.9,312.9),
  (13,'The Lighthouse','Robert Eggers','USA',2019,109,'Drama',7.5,10.9),
  (14,'Princess Mononoke','Hayao Miyazaki','Japan',1997,134,'Animation',8.4,170.0),
  (15,'Memories of Murder','Bong Joon-ho','South Korea',2003,132,'Thriller',8.1,71.0),
  (16,'Sicario','Denis Villeneuve','USA',2015,121,'Thriller',7.6,84.9),
  (17,'The Nice Guys','Shane Black','USA',2016,116,'Comedy',7.4,62.8),
  (18,'Blade Runner 2049','Denis Villeneuve','USA',2017,164,'Sci-Fi',8.0,259.2),
  (19,'Oldboy','Park Chan-wook','South Korea',2003,120,'Thriller',8.3,15.0),
  (20,'Howl''s Moving Castle','Hayao Miyazaki','Japan',2004,119,'Animation',8.2,236.0);
`.trim();

export const FILMS_EXT_TABLES = [
  {
    name: 'films',
    columns: [
      { name: 'id', type: 'INTEGER', note: 'key' },
      { name: 'title', type: 'TEXT' },
      { name: 'director', type: 'TEXT' },
      { name: 'country', type: 'TEXT' },
      { name: 'release_year', type: 'INTEGER' },
      { name: 'runtime_min', type: 'INTEGER' },
      { name: 'genre', type: 'TEXT' },
      { name: 'rating', type: 'REAL' },
      { name: 'box_office_m', type: 'REAL' },
    ],
  },
];
