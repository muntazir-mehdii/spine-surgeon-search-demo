# Medicare spine surgeon search (demo)

Next.js + Tailwind site with a Python ETL for CMS Medicare spine surgery data.

## What is in here
- `etl/etl.py` streams the CMS "Medicare Physician & Other Practitioners - by Provider and Service" CSVs in chunks, keeps primary lumbar and cervical spine CPT codes (add-on codes excluded), treats missing rows as CMS suppression (<11), joins the Doctors and Clinicians National File for address and phone, and a ZIP centroid table for distance.
- `etl/codes.py` the CPT inclusion and exclusion lists.
- `etl/schema.sql` Supabase/Postgres tables, a multi-year view, and a Haversine `surgeons_near()` function.
- `etl/generate_sample_cms.py` writes SAMPLE files in the exact CMS layouts. All surgeons in the demo are fictional (NPIs start with 9, phones are 555-01xx). ZIP locations are real (GeoNames, CC BY 4.0).

## Run
```
cd etl && python3 generate_sample_cms.py && python3 etl.py
cd .. && npm install && npm run dev
```
Production ETL: `python3 etl/etl.py --ps /data/MUP_PHY_*_Prov_Svc.csv --dac /data/DAC_NationalDownloadableFile.csv`

Admin: `/admin`. Set `ADMIN_PASSWORD` and `ADMIN_SECRET` in the environment.
