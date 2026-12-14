# SPDX-License-Identifier: MIT
"""Exercise the patched runtime with the original experiment's unchanged vocabulary.

Run with ``python -m unittest discover -s tests`` in this harness's synced environment.
This fixture needs no model, dump, service, credentials, or Torch execution.
"""

import importlib.metadata
import importlib.util
import json
import sys
import unittest
from pathlib import Path

import meteorjson

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import parse_dump


class RuntimeCompatibilityTest(unittest.TestCase):
    def test_upstream_distribution_and_compatibility_shim_are_absent(self):
        self.assertIsNone(importlib.util.find_spec("orjson"))
        with self.assertRaises(importlib.metadata.PackageNotFoundError):
            importlib.metadata.version("orjson")
        with self.assertRaises(importlib.metadata.PackageNotFoundError):
            importlib.metadata.version("meteorjson-orjson")

    def test_colliding_authorization_keys_remain_distinct(self):
        from common import config

        # Trail of Bits' published cache-poisoning regression case (PYSEC-2026-4403).
        loads = config.meteorjson.loads
        self.assertIs(loads, meteorjson.loads)
        claims = loads(b'{"admin":false,"group:tkim2bobgfja6gmln7n":true}')
        self.assertEqual(claims, {"admin": False, "group:tkim2bobgfja6gmln7n": True})
        self.assertEqual(json.loads(config.orjson_serializer(claims)), claims)
        self.assertEqual(loads(b'{"admin":false}'), {"admin": False})
        self.assertEqual(loads(b'{"group:tkim2bobgfja6gmln7n":true}'),
                         {"group:tkim2bobgfja6gmln7n": True})

    def test_runtime_serializer_handles_unicode_and_errors(self):
        from common.config import orjson_serializer

        payload = {"z": [1, 2.5, None], "artist": "Björk", "error": ValueError("synthetic")}
        result = orjson_serializer(payload)
        self.assertEqual(json.loads(result), {"z": [1, 2.5, None], "artist": "Björk", "error": "ValueError: synthetic"})
        self.assertTrue(result.startswith('{"artist":'))

    def test_parser_keeps_the_frozen_media_and_credit_vocabulary(self):
        parse_dump._worker_init()
        rows = parse_dump._parse_chunk(b"""<release id="900001">
          <artists><artist><id>900002</id></artist></artists>
          <extraartists><artist><id>900003</id><role>Producer</role></artist></extraartists>
          <released>2001-02-03</released><master_id>900004</master_id>
          <formats><format name="Vinyl" qty="1"><descriptions><description>LP</description></descriptions></format></formats>
          <labels><label id="900005"/></labels><genres><genre>Electronic</genre></genres>
        </release>""")
        self.assertEqual(len(rows), 1)
        row = rows[0]
        self.assertEqual(row[:3], (900001, 20010203, 900004))
        self.assertNotEqual(row[3], 0)
        self.assertEqual(row[4:8], ([900002], [900003], [], [900005]))
        self.assertEqual(row[8:], (["Electronic"], []))


if __name__ == "__main__":
    unittest.main()
