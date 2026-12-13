"""Check the commercial Metro artifact for academic code and demo identifiers."""

import argparse
import hashlib
import json
from pathlib import Path


def sources(mapping):
    yield from (path.replace('\\', '/') for path in mapping.get('sources', []))
    for section in mapping.get('sections', []):
        yield from sources(section['map'])


def verify(bundle_file, map_file):
    bundle = bundle_file.read_bytes()
    source_map = map_file.read_bytes()
    paths = tuple(sources(json.loads(source_map)))
    expected = (
        'index.commercial.js',
        'src/app/composition/commercial.tsx',
        'src/config/commercial.ts',
    )
    missing = [entry for entry in expected if not any(p.endswith(entry) for p in paths)]
    if missing:
        raise SystemExit('Missing commercial source-map entries: ' + ', '.join(missing))

    forbidden = (
        'index.academic-release.js',
        'src/app/composition/academic.tsx',
        'src/config/academic.ts',
        'src/app/store.ts',
        'src/features/auth/',
        'src/infrastructure/auth/',
        'src/navigation/AuthForm.tsx',
        '__tests__/',
        '/mocks/',
    )
    if any(entry in path for path in paths for entry in forbidden):
        raise SystemExit('Academic composition, auth, test or mock source found')
    for artifact in (bundle, source_map):
        content = artifact.lower()
        if any(marker in content for marker in (b'dummyjson', b'emilys', b'michaelw')):
            raise SystemExit('Academic provider or known demo identifier found')
    print(f'PASS commercial bundle isolation ({len(paths)} source-map entries)')
    print(f'Metro JS SHA-256 {hashlib.sha256(bundle).hexdigest()}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bundle', type=Path)
    parser.add_argument('source_map', type=Path)
    args = parser.parse_args()
    verify(args.bundle, args.source_map)
