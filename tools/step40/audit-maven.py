"""Query OSV for resolved Maven versions from a Gradle dependencies report."""

import argparse
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen


def resolved_coordinates(report):
    raw = report.read_bytes()
    encoding = "utf-16" if raw.startswith(b"\xff\xfe") else "utf-8-sig"
    coordinates = set()
    for line in raw.decode(encoding).splitlines():
        if line.rstrip().endswith("(c)"):
            continue
        match = re.match(
            r"^[| ]*(?:[+\\]---) ([\w.-]+:[\w.-]+)(?::([^ ]+))?(?: -> ([^ ]+))?",
            line,
        )
        if match:
            name, requested, selected = match.groups()
            if selected and selected.count(":") == 2:
                name, selected = selected.rsplit(":", 1)
            version = selected or requested
            if version and re.fullmatch(r"[\w.+-]+", version):
                coordinates.add((name, version))
    return sorted(coordinates)


def query_report(report):
    coordinates = resolved_coordinates(report)
    if not coordinates:
        raise SystemExit("No resolved Maven coordinates found.")
    queries = [
        {"package": {"ecosystem": "Maven", "name": name}, "version": version}
        for name, version in coordinates
    ]
    request = Request(
        "https://api.osv.dev/v1/querybatch",
        data=json.dumps({"queries": queries}).encode(),
        headers={"Content-Type": "application/json"},
    )
    with urlopen(request, timeout=30) as response:
        result = json.load(response)["results"]
    if len(result) != len(coordinates) or any(r.get("next_page_token") for r in result):
        raise SystemExit("OSV returned an incomplete batch.")
    findings = [
        {"package": name, "version": version, "ids": [v["id"] for v in row["vulns"]]}
        for (name, version), row in zip(coordinates, result)
        if row.get("vulns")
    ]
    return {"coordinates": len(coordinates), "findings": findings}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("report", type=Path)
    print(json.dumps(query_report(parser.parse_args().report), indent=2))
