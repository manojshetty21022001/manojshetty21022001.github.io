"""Prepare browser-scale Survey of India layers from NWDP GeoJSON ZIP archives."""
import argparse
from hashlib import file_digest
import json
from math import atan, atan2, cos, degrees, hypot, pi, radians, sin, sqrt, tan
from pathlib import Path
from zipfile import ZipFile


AXIS = 6378137.0
ECCENTRICITY = sqrt(1 - (1 - 1 / 298.257223563) ** 2)


def t(latitude):
    es = ECCENTRICITY * sin(latitude)
    return tan(pi / 4 - latitude / 2) / ((1 - es) / (1 + es)) ** (ECCENTRICITY / 2)


def m(latitude):
    return cos(latitude) / sqrt(1 - (ECCENTRICITY * sin(latitude)) ** 2)


def inverse_projection():
    """Inverse ellipsoidal Lambert conformal conic 2SP, EPSG method 9802."""
    from math import log

    first, second = radians(12.472955), radians(35.1728044444444)
    cone = log(m(first) / m(second)) / log(t(first) / t(second))
    factor = AXIS * m(first) / (cone * t(first) ** cone)
    origin_radius = factor * t(radians(24)) ** cone

    def lon_lat(point):
        x = point[0] - 4000000
        y = origin_radius - (point[1] - 4000000)
        t_prime = (hypot(x, y) / factor) ** (1 / cone)
        lat = pi / 2 - 2 * atan(t_prime)
        for _ in range(6):
            es = ECCENTRICITY * sin(lat)
            lat = pi / 2 - 2 * atan(t_prime * ((1 - es) / (1 + es)) ** (ECCENTRICITY / 2))
        return [round(80 + degrees(atan2(x, y) / cone), 6), round(degrees(lat), 6)]

    assert lon_lat((4000000, 4000000)) == [80.0, 24.0]
    return lon_lat


def signed_area(ring):
    x, y = ring[0]
    return sum((a[0] - x) * (b[1] - y) - (a[1] - y) * (b[0] - x) for a, b in zip(ring, ring[1:])) / 2


def simplify_arc(points, tolerance):
    if points[-1] < points[0]:
        return list(reversed(simplify_arc(list(reversed(points)), tolerance)))
    keep = {0, len(points) - 1}
    tasks = [(0, len(points) - 1)]
    limit = tolerance * tolerance
    while tasks:
        start, end = tasks.pop()
        x, y = points[start]
        dx, dy = points[end][0] - x, points[end][1] - y
        length = dx * dx + dy * dy
        furthest, best = None, limit
        for index in range(start + 1, end):
            px, py = points[index][0] - x, points[index][1] - y
            fraction = max(0, min(1, (px * dx + py * dy) / length)) if length else 0
            distance = (px - fraction * dx) ** 2 + (py - fraction * dy) ** 2
            if distance > best:
                furthest, best = index, distance
        if furthest is not None:
            keep.add(furthest)
            tasks.extend([(start, furthest), (furthest, end)])
    return [points[index] for index in sorted(keep)]


def compress_ring(ring, junctions, tolerance):
    cuts = [i for i, point in enumerate(ring) if point in junctions]
    cut_at = cuts[0] if cuts else ring.index(min(ring))
    rotated = ring[cut_at:] + ring[:cut_at]
    stops = [index - cut_at for index in cuts]
    if len(stops) < 2:
        x, y = rotated[0]
        stops = [0, max(range(1, len(rotated)), key=lambda i: ((rotated[i][0] - x)**2 + (rotated[i][1] - y)**2, rotated[i]))]
    closed = rotated + rotated[:1]
    reduced = [
        point for start, end in zip(stops, stops[1:] + [len(rotated)])
        for point in simplify_arc(closed[start:end + 1], tolerance)[:-1]
    ]
    reduced += reduced[:1]
    original_area = signed_area(closed)
    if len(reduced) < 4 or not original_area or abs(signed_area(reduced) / original_area - 1) > .025:
        return closed, True
    return reduced, False


def inside_label(polygon):
    lats = [point[1] for point in polygon[0]]
    low, high = min(lats), max(lats)
    best = (0, polygon[0][0])
    for fraction in (.33, .47, .59, .72):
        y = low + fraction * (high - low)
        hits = sorted(
            a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])
            for ring in polygon for a, b in zip(ring, ring[1:]) if (a[1] > y) != (b[1] > y)
        )
        for left, right in zip(hits[::2], hits[1::2]):
            if right - left > best[0]:
                best = (right - left, [round((left + right) / 2, 6), round(y, 6)])
    return best[1]


def read_records(path, district):
    with path.open('rb') as source:
        print(f'{path.name} SHA-256: {file_digest(source, "sha256").hexdigest()}')
    with ZipFile(path) as archive:
        files = [file for file in archive.infolist() if file.filename.lower().endswith('.geojson')]
        if len(files) != 1 or files[0].file_size > 300 * 1024 * 1024:
            raise ValueError('Expected one bounded GeoJSON entry.')
        with archive.open(files[0]) as stream:
            header = b''.join(stream.readline() for _ in range(5))
            if b'urn:ogc:def:crs:EPSG::7755' not in header or b'"features": [' not in header:
                raise ValueError('Unexpected archive format or source CRS.')
            for line in stream:
                if line.startswith(b'{ "type": "Feature",'):
                    head = line.split(b', "geometry":', 1)[0]
                    if not district or b'"stcode": "29"' in head:
                        yield json.loads(line.rstrip().rstrip(b','))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    parser.add_argument('--karnataka-districts', action='store_true')
    args = parser.parse_args()
    district = args.karnataka_districts
    id_key, name_key = ('dtcode', 'district') if district else ('stcode', 'state_name')
    tolerance = 160 if district else 400
    count = 30 if district else 36
    records = []
    neighbors, junctions = {}, set()
    for record in read_records(args.archive, district):
        props = record['properties']
        if props['src_agency'] != 'Survey of India (SOI)' or record['geometry']['type'] != 'MultiPolygon':
            raise ValueError('Unexpected publisher or geometry type.')
        polygons = []
        for polygon in record['geometry']['coordinates']:
            rings = []
            for raw in polygon:
                ring = []
                for x, y in raw:
                    point = (x, y)
                    if not ring or ring[-1] != point:
                        ring.append(point)
                if len(ring) < 4 or ring[0] != ring[-1]:
                    raise ValueError(f'Invalid ring in {props[name_key]}')
                ring.pop()
                rings.append(ring)
                for i, point in enumerate(ring):
                    pair = tuple(sorted((ring[i - 1], ring[(i + 1) % len(ring)])))
                    if neighbors.setdefault(point, pair) != pair:
                        junctions.add(point)
            polygons.append(rings)
        records.append((props, polygons))
    del neighbors
    if len(records) != count or len({props[id_key] for props, _ in records}) != count:
        raise ValueError(f'Expected {count} unique source codes.')

    transform = inverse_projection()
    # Keep fallback ring vertices on all adjoining polygons when an area check fails.
    prepared = {}
    for props, polygons in records:
        for polygon in polygons:
            for ring in polygon:
                _, fallback = compress_ring(ring, junctions, tolerance)
                if fallback and any(point in junctions for point in ring):
                    prepared[id(ring)] = ring
    for ring in prepared.values():
        junctions.update(ring)
    features = []
    before, after = 0, 0
    for props, polygons in records:
        if props['stcode'] != '29':
            continue
        converted = []
        for polygon in polygons:
            rings = []
            for ring in polygon:
                before += len(ring) + 1
                points, _ = compress_ring(ring, junctions, tolerance)
                locations = [transform(point) for point in points]
                locations = [point for i, point in enumerate(locations) if i == 0 or point != locations[i - 1]]
                if len(locations) < 4 or locations[0] != locations[-1] or not signed_area(locations):
                    # Six-decimal rounding can collapse tiny publisher rings.
                    locations = [transform(point) for point in ring + ring[:1]]
                if not all(65 <= lon <= 99 and 6 <= lat <= 38 for lon, lat in locations):
                    raise ValueError(f'Coordinates out of bounds for {props[name_key]}')
                if len(set(map(tuple, locations))) >= 3 and signed_area(locations):
                    rings.append(locations)
                    after += len(locations)
                elif not rings:
                    break
            if rings:
                converted.append(rings)
        if not converted:
            raise ValueError(f'No valid polygons for {props[name_key]}')
        largest = max(converted, key=lambda polygon: abs(signed_area(polygon[0])))
        features.append({
            'type': 'Feature', 'id': props[id_key],
            'properties': {'name': props[name_key], 'codes': [] if district else [props['state']], 'label': inside_label(largest)},
            'geometry': {'type': 'MultiPolygon', 'coordinates': converted},
        })
    output = Path(__file__).with_name('boundaries') / ('karnataka-districts.geojson' if district else 'karnataka-state.geojson')
    output.parent.mkdir(exist_ok=True)
    output.write_text(json.dumps({'type': 'FeatureCollection', 'features': features}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{len(features)} features, {before:,} source vertices, {after:,} output vertices, {output.stat().st_size:,} bytes.')


if __name__ == '__main__':
    main()
