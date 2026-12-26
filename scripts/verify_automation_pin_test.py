# SPDX-License-Identifier: MIT
import os
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from verify_automation_pin import PinError, load_workflows, parse_pins, verify, workflow_files  # noqa: E402

SHA = "8e00573c94eac5e4f9a5cad6b989b51f6572fde5"
OTHER = "dbf22ed83d486e9484fc8c6385c7c3e5995700e4"
TAGOBJ = "1111111111111111111111111111111111111111"
WF = f"    uses: groovemap-music/automation/.github/workflows/reusable-ci.yml@{SHA} # v0.1.0\n"
ANNOTATED = f"{TAGOBJ}\trefs/tags/v0.1.0\n{SHA}\trefs/tags/v0.1.0^{{}}\n"
LIGHTWEIGHT = f"{SHA}\trefs/tags/v0.1.0\n"


class VerifyPin(unittest.TestCase):
    def test_current_pin_parses(self):
        self.assertEqual(parse_pins(WF), (SHA, "v0.1.0"))

    def test_annotated_tag_matches_peeled_commit(self):
        verify(SHA, "v0.1.0", ANNOTATED)

    def test_annotated_tag_object_sha_is_not_accepted(self):
        with self.assertRaises(PinError):
            verify(TAGOBJ, "v0.1.0", ANNOTATED)

    def test_lightweight_tag_matches_direct_commit(self):
        verify(SHA, "v0.1.0", LIGHTWEIGHT)

    def test_mismatched_sha_fails(self):
        for output in (ANNOTATED, LIGHTWEIGHT):
            with self.assertRaisesRegex(PinError, "is not the commit"):
                verify(OTHER, "v0.1.0", output)

    def test_missing_tag_fails(self):
        with self.assertRaisesRegex(PinError, "does not exist"):
            verify(SHA, "v0.1.0", "")
        with self.assertRaisesRegex(PinError, "does not exist"):
            verify(SHA, "v0.1.0", f"{SHA}\trefs/tags/v0.1.01\n")

    def test_escapes_and_bare_cr_fail(self):
        ref = "groovemap-music/automation/.github/workflows/reusable-ci.yml@" + OTHER
        for bad in (
            WF + '    uses: "groovemap-music\\u002fautomation/.github/workflows/reusable-ci.yml@' + OTHER + '" # v0.1.0\n',
            WF + '    uses: "groovemap-music\\x2fautomation/.github/workflows/reusable-ci.yml@' + OTHER + '" # v0.1.0\n',
            WF + '    "\\u0075ses": ' + ref + " # v0.1.0\n",
            WF + "    name: x\r    uses: " + ref + " # v0.1.0\n",
        ):
            with self.assertRaises(PinError):
                parse_pins(bad)
        parse_pins(WF.replace("\n", "\r\n"))  # CRLF line endings stay valid

    def test_non_yaml_whitespace_is_not_a_separator(self):
        with self.assertRaises(PinError):
            parse_pins(WF.replace(" # v0.1.0", "\u00a0# v0.1.0"))

    def test_bad_pin_shapes_fail(self):
        for bad in (
            WF.replace(SHA, "main"),
            WF.replace(" # v0.1.0", ""),
            WF.replace("v0.1.0", "latest"),
            "",
            WF.replace("groovemap-music", "GrooveMap-Music"),
            WF + "    # groovemap-music/automation is pinned above\n",
            WF.replace("uses:", '"uses":'),
            WF + WF.replace("v0.1.0", "v0.1.1").replace(SHA, OTHER),
            WF.replace("@" + SHA, "@ " + SHA),
            "uses: 'groovemap-music/automation/.github/workflows/reusable-ci.yml@" + SHA + "' # v0.1.0",
        ):
            with self.assertRaises(PinError):
                parse_pins(bad)



class DiscoverWorkflows(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self._tmp.name)

    def tearDown(self):
        self._tmp.cleanup()

    def write(self, name, text="name: other\n"):
        (self.dir / name).write_bytes(text.encode("utf-8"))

    def load(self, **kwargs):
        return load_workflows(directory=self.dir, **kwargs)

    def test_yaml_pin_is_collected_and_verified(self):
        self.write("ci.yml", "name: ci\n")
        self.write("reusable.yaml", "jobs:\n" + WF)
        self.assertEqual([p.name for p in workflow_files(self.dir)], ["ci.yml", "reusable.yaml"])
        self.assertEqual(parse_pins(self.load()), (SHA, "v0.1.0"))

    def test_suffix_is_case_insensitive(self):
        self.write("OTHER.YAML")
        self.write("Upper.Yml")
        self.write("notes.txt")
        self.assertEqual([p.name for p in workflow_files(self.dir)], ["OTHER.YAML", "Upper.Yml"])

    def test_unreadable_pin_in_upper_case_yaml_fails(self):
        self.write("ci.yml", WF)
        self.write("reusable.YAML", WF.replace("uses:", '"uses":'))
        with self.assertRaises(PinError):
            parse_pins(self.load())

    def test_bare_cr_in_a_file_is_refused(self):
        (self.dir / "ci.yml").write_bytes((WF + "    name: x\r").encode("utf-8"))
        with self.assertRaisesRegex(PinError, "bare carriage return"):
            self.load()

    def test_yml_only_directory_still_passes(self):
        self.write("ci.yml", WF)
        self.assertEqual(parse_pins(self.load()), (SHA, "v0.1.0"))

    def test_extra_paths_add_to_discovered_set(self):
        self.write("ci.yml", WF)
        extra = self.dir / "extra.yaml"
        extra.write_text(WF.replace(SHA, OTHER), encoding="utf-8")
        with self.assertRaisesRegex(PinError, "found 2"):
            parse_pins(self.load(extra_paths=[extra]))

    def test_symlink_named_like_a_workflow_fails(self):
        target = self.dir / "real.txt"
        target.write_text(WF, encoding="utf-8")
        os.symlink(target, self.dir / "linked.yml")
        with self.assertRaisesRegex(PinError, "regular file"):
            workflow_files(self.dir)

    def test_empty_directory_fails(self):
        with self.assertRaisesRegex(PinError, "no workflow files"):
            self.load()


if __name__ == "__main__":
    unittest.main()
