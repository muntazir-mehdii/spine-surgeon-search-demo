-- Supabase / Postgres schema for the surgeon search.
-- Load etl/out/providers.csv and etl/out/procedure_counts.csv with \copy.

create table if not exists providers (
  npi          text primary key,
  first_name   text not null,
  last_name    text not null,
  credentials  text,
  specialty    text,
  address      text,
  suite        text,
  city         text,
  state        text,
  zip5         text,
  phone        text,
  lat          double precision not null,
  lon          double precision not null
);
create index if not exists providers_name_idx on providers (lower(last_name), lower(first_name));

create table if not exists procedure_counts (
  npi                 text references providers(npi) on delete cascade,
  year                int  not null,
  region              text not null check (region in ('lumbar', 'cervical')),
  decompression_only  int,          -- null = CMS suppressed (fewer than 11)
  including_fusion    int,          -- null = CMS suppressed (fewer than 11)
  primary key (npi, year, region)
);

create table if not exists zip_centroids (
  zip5 text primary key,
  lat  double precision not null,
  lon  double precision not null
);

-- Multi-year totals per surgeon and region. A suppressed year counts as
-- "up to 10", so ratio_low is the smallest the true ratio can be.
create or replace view surgeon_totals as
select npi, region,
       sum(coalesce(decompression_only, 0))                                   as decompression_known,
       sum(coalesce(including_fusion, 0))                                     as fusion_known,
       count(*) filter (where including_fusion is null)                       as fusion_suppressed_years,
       case when sum(coalesce(including_fusion, 0)) + 10 * count(*) filter (where including_fusion is null) = 0
            then null
            else sum(coalesce(decompression_only, 0))::numeric
                 / (sum(coalesce(including_fusion, 0)) + 10 * count(*) filter (where including_fusion is null))
       end                                                                    as ratio_low
from procedure_counts
group by npi, region;

-- ZIP + radius search (Haversine, miles), highest ratio first.
create or replace function surgeons_near(p_zip text, p_miles int, p_region text, p_min_ratio numeric)
returns table (npi text, first_name text, last_name text, city text, state text, phone text,
               miles numeric, ratio_low numeric, volume bigint)
language sql stable as $$
  with origin as (select lat, lon from zip_centroids where zip5 = p_zip)
  select p.npi, p.first_name, p.last_name, p.city, p.state, p.phone,
         round((3958.8 * 2 * asin(sqrt(
           power(sin(radians(p.lat - o.lat) / 2), 2) +
           cos(radians(o.lat)) * cos(radians(p.lat)) * power(sin(radians(p.lon - o.lon) / 2), 2)
         )))::numeric, 1) as miles,
         round(t.ratio_low, 2), (t.decompression_known + t.fusion_known)::bigint
  from providers p
  join surgeon_totals t on t.npi = p.npi and t.region = p_region
  cross join origin o
  where p.lat between o.lat - p_miles / 69.0 and o.lat + p_miles / 69.0   -- cheap box first
    and t.ratio_low >= p_min_ratio
    and 3958.8 * 2 * asin(sqrt(
           power(sin(radians(p.lat - o.lat) / 2), 2) +
           cos(radians(o.lat)) * cos(radians(p.lat)) * power(sin(radians(p.lon - o.lon) / 2), 2)
        )) <= p_miles
  order by t.ratio_low desc, miles asc;
$$;
