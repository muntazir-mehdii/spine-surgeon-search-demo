r"""CMS Medicare -> spine surgeon metrics.

Streams the CMS "Medicare Physician & Other Practitioners - by Provider and
Service" CSVs (one per year, ~3 GB each in production) in fixed-size chunks,
so memory stays flat no matter how big the files are. Keeps only the primary
spine CPT codes in codes.py, then joins:

  * the Doctors and Clinicians National Downloadable File (address, phone)
  * a ZIP -> latitude/longitude table (for radius search)

Outputs
  src/data/surgeons.json        what the website reads
  src/data/zips.json            ZIP centroid lookup for the radius search
  etl/out/providers.csv         \  bulk-load files for Supabase / Postgres
  etl/out/procedure_counts.csv  /  (see schema.sql)

Usage
  python3 etl.py                       # sample files in etl/raw
  python3 etl.py --ps /data/MUP_PHY_*_Prov_Svc.csv --dac /data/DAC_NationalDownloadableFile.csv
"""
import argparse
import csv
import glob
import json
import re
import sys
import time
from collections import defaultdict
from pathlib import Path

from codes import EXCLUDED_ADD_ONS, lookup

HERE = Path(__file__).parent
CHUNK = 250_000
# Spine operations are billed by these specialties. Organisations (Ent_Cd "O") are skipped.
SURGEON_TYPES = {"Orthopedic Surgery", "Neurosurgery"}
csv.field_size_limit(sys.maxsize)


def year_of(path):
    m = re.search(r"_D(\d{2,4})", Path(path).name)
    if not m:
        sys.exit(f"Cannot tell the data year from file name: {path}")
    y = m.group(1)
    return int(y) if len(y) == 4 else 2000 + int(y)


def stream(path):
    """Yield rows in chunks so a 3 GB file never sits in memory."""
    with open(path, newline="", encoding="utf-8-sig", errors="replace") as f:
        reader = csv.DictReader(f)
        chunk = []
        for row in reader:
            chunk.append(row)
            if len(chunk) == CHUNK:
                yield chunk
                chunk = []
        if chunk:
            yield chunk


def run(ps_files, dac_file, zip_file):
    t0 = time.time()
    code_map = lookup()
    counts = defaultdict(lambda: defaultdict(lambda: defaultdict(int)))   # npi -> year -> "L-decompression" -> n
    by_code = defaultdict(lambda: defaultdict(dict))                      # npi -> year -> code -> n
    seen_bucket = defaultdict(set)                                        # (npi, year) -> buckets present
    people = {}
    stats = {"rows_read": 0, "rows_kept": 0, "add_ons_skipped": 0}

    for path in sorted(ps_files):
        year = year_of(path)
        for chunk in stream(path):
            for r in chunk:
                stats["rows_read"] += 1
                code = r["HCPCS_Cd"].strip()
                if code in EXCLUDED_ADD_ONS:
                    stats["add_ons_skipped"] += 1
                    continue
                hit = code_map.get(code)
                if not hit:
                    continue
                if r.get("Rndrng_Prvdr_Ent_Cd", "I") != "I" or r.get("Rndrng_Prvdr_Type") not in SURGEON_TYPES:
                    continue
                region, bucket = hit
                npi = r["Rndrng_NPI"].strip()
                n = int(float(r["Tot_Srvcs"] or 0))
                key = f"{region[0].upper()}-{bucket}"
                counts[npi][year][key] += n
                by_code[npi][year][code] = n
                seen_bucket[(npi, year)].add(key)
                stats["rows_kept"] += 1
                if npi not in people:
                    people[npi] = {
                        "first": r["Rndrng_Prvdr_First_Name"].title(), "last": r["Rndrng_Prvdr_Last_Org_Name"].title(),
                        "cred": r["Rndrng_Prvdr_Crdntls"], "type": r["Rndrng_Prvdr_Type"],
                        "addr": r["Rndrng_Prvdr_St1"].title(), "suite": r.get("Rndrng_Prvdr_St2", "").title(), "city": r["Rndrng_Prvdr_City"].title(),
                        "st": r["Rndrng_Prvdr_State_Abrvtn"], "zip": r["Rndrng_Prvdr_Zip5"][:5], "phone": "",
                    }
        print(f"  {Path(path).name}: year {year}, {stats['rows_kept']:,} spine rows so far", flush=True)

    # Practice address and phone from the national clinician file.
    if dac_file and Path(dac_file).exists():
        for chunk in stream(dac_file):
            for r in chunk:
                p = people.get(r["NPI"].strip())
                if p and not p["phone"]:
                    p["phone"] = r["Telephone Number"].strip()
                    p["addr"] = r["adr_ln_1"].title() or p["addr"]
                    p["suite"] = r["adr_ln_2"].title()
                    p["city"] = r["City/Town"].title() or p["city"]
                    p["st"] = r["State"] or p["st"]
                    p["zip"] = (r["ZIP Code"] or p["zip"])[:5]

    zips = {}
    with open(zip_file, encoding="utf-8") as f:
        for row in csv.reader(f, delimiter="\t"):
            zips[row[1]] = [round(float(row[9]), 4), round(float(row[10]), 4), row[2], row[4]]

    out, missing_geo = [], 0
    for npi, p in people.items():
        geo = zips.get(p["zip"])
        if not geo:
            missing_geo += 1
            continue
        years = {}
        for year, c in counts[npi].items():
            present = seen_bucket[(npi, year)]

            def val(k):  # no row at all = CMS suppressed it (fewer than 11) -> None
                return c[k] if k in present else None
            years[str(year)] = {"L": [val("L-decompression"), val("L-fusion")],
                                "C": [val("C-decompression"), val("C-fusion")]}
        latest = str(max(int(y) for y in by_code[npi]))
        out.append({"n": npi, "f": p["first"], "l": p["last"], "c": p["cred"], "t": p["type"],
                    "a": p["addr"], "s": p["suite"], "ci": p["city"], "st": p["st"], "z": p["zip"],
                    "p": p["phone"], "la": geo[0], "lo": geo[1], "y": years, "k": {latest: by_code[npi][int(latest)]}})

    data = HERE.parent / "src" / "data"
    data.mkdir(parents=True, exist_ok=True)
    out.sort(key=lambda s: (s["l"], s["f"]))
    meta = {"years": sorted({y for s in out for y in s["y"]}), "surgeons": len(out),
            "built": time.strftime("%Y-%m-%d"), **stats}
    (data / "surgeons.json").write_text(json.dumps({"meta": meta, "surgeons": out}, separators=(",", ":")))
    sample = all("SAMPLE" in Path(p).name for p in ps_files)
    (data / "meta.json").write_text(json.dumps({**meta, "sample": sample}))
    (data / "zips.json").write_text(json.dumps(zips, separators=(",", ":")))

    (HERE / "out").mkdir(exist_ok=True)
    with open(HERE / "out" / "providers.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["npi", "first_name", "last_name", "credentials", "specialty", "address", "suite", "city",
                    "state", "zip5", "phone", "lat", "lon"])
        for s in out:
            w.writerow([s["n"], s["f"], s["l"], s["c"], s["t"], s["a"], s["s"], s["ci"], s["st"], s["z"], s["p"],
                        s["la"], s["lo"]])
    with open(HERE / "out" / "procedure_counts.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["npi", "year", "region", "decompression_only", "including_fusion"])
        for s in out:
            for y, v in s["y"].items():
                for reg, name in (("L", "lumbar"), ("C", "cervical")):
                    w.writerow([s["n"], y, name, "" if v[reg][0] is None else v[reg][0],
                                "" if v[reg][1] is None else v[reg][1]])

    print(f"Done in {time.time() - t0:.1f}s: {len(out):,} surgeons, years {meta['years']}, "
          f"{stats['rows_read']:,} rows read, {stats['add_ons_skipped']:,} add-on rows skipped, "
          f"{missing_geo} without a ZIP match")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--ps", nargs="*", default=glob.glob(str(HERE / "raw" / "MUP_PHY_Prov_Svc_*.csv")))
    ap.add_argument("--dac", default=str(HERE / "raw" / "DAC_NationalDownloadableFile_SAMPLE.csv"))
    ap.add_argument("--zips", default=str(HERE / "raw" / "geonames_us_zip.txt"))
    a = ap.parse_args()
    run(a.ps, a.dac, a.zips)
