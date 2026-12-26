#!/usr/bin/env python3
"""Live HTTP and performance probe of the 50 sites listed in X post 2136648652777213984.
Prepared by Grok Bot, Dec 26, 2026. Read-only GET requests of each site's home page."""
import concurrent.futures as cf, json, re, socket, ssl, sys, time, datetime
import requests, urllib3
urllib3.disable_warnings()

SITES = [
 (1,"ventusky.com","Weather, precipitation, and wave map"),
 (2,"earth.nullschool.net","Global wind and ocean currents"),
 (3,"worldview.earthdata.nasa.gov","Daily satellite image of the world"),
 (4,"firms.modaps.eosdis.nasa.gov","Viewing fires on Earth's surface from satellites"),
 (5,"volcanodiscovery.com","Real-time monitoring of volcanic activity"),
 (6,"aurora-service.eu","Northern lights forecast"),
 (7,"heavens-above.com","Satellite and station pass times"),
 (8,"theskylive.com","Current positions of the planets"),
 (9,"adsbexchange.com","Unfiltered flight tracking"),
 (10,"ocearch.org","Tracking sharks in the ocean"),
 (11,"climatereanalyzer.org","Real-time global temperature deviation"),
 (12,"nhc.noaa.gov","Official hurricane tracking center"),
 (13,"tropicaltidbits.com","Viewing storm models side by side"),
 (14,"fire.airnow.gov","Wildfire smoke spread map"),
 (15,"aqicn.org","Real-time air pollution in cities"),
 (16,"waqi.info","Global air quality measurements"),
 (17,"sentinel-hub.com","Examining satellite images yourself"),
 (18,"nsidc.org","Real-time status of polar ice caps"),
 (19,"sealevel.nasa.gov","Sea level change data"),
 (20,"tidesandcurrents.noaa.gov","Tide and water level measurements"),
 (21,"waterdata.usgs.gov","Real-time river flow rates"),
 (22,"droughtmonitor.unl.edu","Drought spread map"),
 (23,"emsc-csem.org","European earthquake monitoring center"),
 (24,"seismicportal.eu","Seismic data stream"),
 (25,"raspberryshake.net","Live listening to seismometers around the world"),
 (26,"volcano.si.edu","Active volcano database"),
 (27,"tsunami.gov","Tsunami warning center"),
 (28,"spaceweather.com","Solar storms and magnetic effects"),
 (29,"swpc.noaa.gov","Official space weather"),
 (30,"spotthestation.nasa.gov","Station pass over you"),
 (31,"n2yo.com","Live tracking of satellites in orbit"),
 (32,"solarsystemscope.com","Live simulation of the solar system"),
 (33,"cneos.jpl.nasa.gov","Celestial bodies approaching Earth"),
 (34,"fireball.amsmeteors.org","Meteor fall reports"),
 (35,"lightpollutionmap.info","Dark areas where you can see stars"),
 (36,"suncalc.org","The sun's path during the day"),
 (37,"opensky-network.org","Open air traffic data"),
 (38,"globalfishingwatch.org","Tracking fishing fleets around the world"),
 (39,"openrailwaymap.org","The world's railway network"),
 (40,"electricitymaps.com","Real-time electricity supply by country"),
 (41,"energy-charts.info","European energy production data"),
 (42,"gridwatch.co.uk","Live load on the electrical grid"),
 (43,"netblocks.org","Internet outages by country"),
 (44,"radar.cloudflare.com","Real-time state of internet traffic"),
 (45,"websdr.org","Listening to radio receivers around the world"),
 (46,"birdcast.info","Tracking bird migration on radar"),
 (47,"ebird.org","Real-time bird observation map"),
 (48,"movebank.org","Animal migration route data"),
 (49,"inaturalist.org","Live observations around the world"),
 (50,"gbif.org","Global biodiversity database"),
]
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
HEADERS = {"User-Agent": UA, "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
           "Accept-Language": "en-US,en;q=0.9", "Accept-Encoding": "gzip, deflate, br"}
TIMEOUT = 25

def tls_info(host):
    try:
        ctx = ssl.create_default_context()
        with socket.create_connection((host, 443), timeout=10) as sock:
            with ctx.wrap_socket(sock, server_hostname=host) as s:
                cert = s.getpeercert()
                return {"tls_ok": True, "tls_version": s.version(), "cert_expires": cert.get("notAfter")}
    except Exception as e:
        return {"tls_ok": False, "tls_error": f"{type(e).__name__}: {e}"[:300]}

def fetch(url):
    t0 = time.perf_counter()
    r = requests.get(url, headers=HEADERS, timeout=TIMEOUT, allow_redirects=True, stream=True)
    ttfb = (time.perf_counter() - t0) * 1000
    body = b""
    for chunk in r.iter_content(65536):
        body += chunk
        if len(body) > 8_000_000:
            break
    total = (time.perf_counter() - t0) * 1000
    return r, ttfb, total, body

def title_of(body, enc):
    try:
        txt = body.decode(enc or "utf-8", errors="replace")
    except Exception:
        txt = body.decode("utf-8", errors="replace")
    m = re.search(r"<title[^>]*>(.*?)</title>", txt, re.I | re.S)
    return re.sub(r"\s+", " ", m.group(1)).strip()[:200] if m else ""

def challenge(r, body, title):
    low = body[:20000].decode("utf-8", errors="replace").lower()
    flags = []
    if r.headers.get("cf-mitigated") == "challenge": flags.append("cf-mitigated:challenge")
    if "just a moment" in title.lower() or "attention required" in title.lower(): flags.append("cloudflare_challenge_title")
    if "cf-chl" in low or "challenge-platform" in low: flags.append("cloudflare_challenge_script")
    if "captcha" in low and r.status_code in (403, 429, 503): flags.append("captcha")
    if r.status_code == 403: flags.append("http_403")
    if r.status_code == 429: flags.append("http_429")
    return flags

def probe(site, run):
    rank, domain, label = site
    out = {"rank_in_post": rank, "domain": domain, "post_label": label, "run": run,
           "probe_time_local": datetime.datetime.now().isoformat(timespec="seconds")}
    out.update(tls_info(domain))
    attempts = []
    for scheme in ("https", "http"):
        url = f"{scheme}://{domain}/"
        try:
            r, ttfb, total, body = fetch(url)
            title = title_of(body, r.encoding)
            rec = {"scheme": scheme, "requested_url": url, "http_status": r.status_code, "final_url": r.url,
                   "redirect_count": len(r.history),
                   "redirect_chain": " -> ".join([h.url for h in r.history] + [r.url]) if r.history else "",
                   "ttfb_ms": round(ttfb), "total_ms": round(total), "html_bytes": len(body),
                   "content_type": r.headers.get("content-type", ""), "server": r.headers.get("server", ""),
                   "title": title, "challenge_flags": challenge(r, body, title), "error": ""}
            attempts.append(rec)
            if scheme == "https" or rec["http_status"] < 500:
                break
        except Exception as e:
            attempts.append({"scheme": scheme, "requested_url": url, "http_status": None, "final_url": "",
                             "redirect_count": 0, "redirect_chain": "", "ttfb_ms": None, "total_ms": None,
                             "html_bytes": 0, "content_type": "", "server": "", "title": "",
                             "challenge_flags": [], "error": f"{type(e).__name__}: {e}"[:400]})
            continue
    chosen = None
    for a in attempts:
        if a["http_status"] is not None and a["http_status"] < 400:
            chosen = a; break
    if chosen is None:
        chosen = attempts[-1] if attempts else {}
    out["attempts"] = attempts
    out.update({k: chosen.get(k) for k in ("scheme","requested_url","http_status","final_url","redirect_count","redirect_chain","ttfb_ms","total_ms","html_bytes","content_type","server","title","challenge_flags","error")})
    out["https_used"] = chosen.get("scheme") == "https" and chosen.get("http_status") is not None
    return out

def main(run, outfile):
    results = []
    with cf.ThreadPoolExecutor(max_workers=10) as ex:
        futs = [ex.submit(probe, s, run) for s in SITES]
        for f in futs:
            results.append(f.result())
    results.sort(key=lambda x: x["rank_in_post"])
    with open(outfile, "w", encoding="utf-8") as fh:
        json.dump({"run": run, "started_note": "times are box-local America/Chicago", "results": results}, fh, indent=1, ensure_ascii=False)
    for x in results:
        print(x["rank_in_post"], x["domain"], x.get("http_status"), x.get("scheme"), x.get("redirect_count"), x.get("ttfb_ms"), x.get("total_ms"), x.get("html_bytes"), "tls" if x.get("tls_ok") else "NOTLS", x.get("final_url"), "|", x.get("title"), "|", ",".join(x.get("challenge_flags") or []), x.get("error") or "")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
