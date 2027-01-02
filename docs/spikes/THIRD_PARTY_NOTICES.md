# Spike JSON dependency notices

The harnesses these notices cover were removed from this tree; they remain at [`docs/spikes/` in commit `36db27b`](https://github.com/groovemap-music/design/tree/36db27b72efa0685086f24a7561fff39b3710d28/docs/spikes).

The executable harnesses `gm-design-1h2l`, `gm-design-1wd.1`, `gm-design-6b8u`,
`gm-design-loj9`, and `gm-design-chw.2` used **meteorjson 3.13.0**, Trail of Bits'
security-maintained fork of orjson. Its license expression is
`MPL-2.0 AND (Apache-2.0 OR MIT)`. Upstream copyright notices and license terms are
available with the [versioned source](https://github.com/trailofbits/meteorjson/tree/v3.13.0):

- [Mozilla Public License 2.0](https://github.com/trailofbits/meteorjson/blob/v3.13.0/LICENSE-MPL-2.0)
- [Apache License 2.0](https://github.com/trailofbits/meteorjson/blob/v3.13.0/LICENSE-APACHE)
- [MIT License](https://github.com/trailofbits/meteorjson/blob/v3.13.0/LICENSE-MIT)

`gm-design-chw.2` pins the patched shared runtime at `a8131445`, which declares and imports
meteorjson directly. Its media and credit vocabularies, canonical media data, and fixtures
are byte-identical to the original experiment's `6e84fe9a` runtime. The
[immutable vocabulary comparison](gm-design-chw.2/runtime-vocabulary-baseline.json) records
that baseline separately from the active security pin. No compatibility shim, upstream
orjson distribution, or dependency exclusion is needed.

This dependency replacement addresses `PYSEC-2026-4403`, `PYSEC-2026-4404`,
`PYSEC-2026-4405`, and `PYSEC-2026-4406`. See the fork's
[migration instructions and compatibility guarantee](https://github.com/trailofbits/meteorjson/blob/v3.13.0/README.md).

The committed spike measurements and `results/licenses.json` inventories describe the
original experiments. They retain their original package names and versions as historical
evidence; they are not inventories of the remediated environments. Rerunning a harness from
that commit uses its updated `pyproject.toml` and `uv.lock`. No upstream JSON implementation or binary
is vendored in this repository, and these dependency terms do not change the repository's
MIT license or the existing notices for other components.
