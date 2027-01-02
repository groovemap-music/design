// SPDX-License-Identifier: MIT

// Golden tables for the vendored v1 vocabularies. Each table lists every raw upstream key (or every declared id) with
// the target it must route to, copied by hand from the reviewed vocabulary. Re-routing a value in a vocabulary file is
// therefore never a one-line edit that validates: the table here must change too, in the same reviewed diff, and the
// digest in taxonomy/vocabularies.sha256 with it. When a test here fails, decide which side is wrong before editing
// either one.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

import { ROOT } from "./tooling.mjs";

function load(path) {
  return JSON.parse(readFileSync(resolve(ROOT, path), "utf8"));
}

// The media vocabulary.
const DISCOGS_FORMATS = [
  ["4-Track Cartridge", { medium: "tape_4_track" }],
  ["8-Track Cartridge", { medium: "tape_8_track" }],
  ["Acetate", { medium: "grooved_acetate" }],
  ["All Media", { flag: "all_media" }],
  ["Betacam", { medium: "video_betamax" }],
  ["Betacam SP", { medium: "video_betamax" }],
  ["Betamax", { medium: "video_betamax" }],
  ["Blu-ray", { medium: "video_blu_ray" }],
  ["Blu-ray-R", { medium: "video_blu_ray" }],
  ["Box Set", { container: "box_set" }],
  ["CD", { medium: "optical_cd" }],
  ["CDV", { medium: "video_cdv" }],
  ["CDr", { medium: "optical_cdr" }],
  ["CED", { medium: "video_ced" }],
  ["Cassette", { medium: "tape_cassette" }],
  ["Cylinder", { medium: "grooved_cylinder" }],
  ["DAT", { medium: "tape_dat" }],
  ["DCC", { medium: "tape_dcc" }],
  ["DVD", { medium: "video_dvd" }],
  ["DVD-Audio", { medium: "optical_dvd_audio" }],
  ["DVDr", { medium: "video_dvdr" }],
  ["DualDisc", { medium: "optical_dualdisc" }],
  ["Edison Disc", { medium: "grooved_edison_disc" }],
  ["Elcaset", { medium: "tape_elcaset" }],
  ["File", { medium: "digital_file" }],
  ["Film Reel", { medium: "video_film_reel" }],
  ["Flexi-disc", { medium: "grooved_flexi_disc" }],
  ["Floppy Disk", { medium: "digital_floppy_disk" }],
  ["HD DVD", { medium: "video_hd_dvd" }],
  ["HD DVD-R", { medium: "video_hd_dvd" }],
  ["Hybrid", { medium: "optical_sacd", variant: "hybrid_layer" }],
  ["Laserdisc", { medium: "video_laserdisc" }],
  ["Lathe Cut", { medium: "grooved_lathe_cut" }],
  ["Memory Stick", { medium: "digital_memory_card" }],
  ["Microcassette", { medium: "tape_microcassette" }],
  ["MiniDisc", { medium: "optical_minidisc" }],
  ["Minidisc", { medium: "optical_minidisc" }],
  ["Pathé Disc", { medium: "grooved_pathe_disc" }],
  ["PlayTape", { medium: "tape_playtape" }],
  ["Reel-To-Reel", { medium: "tape_reel_to_reel" }],
  ["SACD", { medium: "optical_sacd" }],
  ["SVCD", { medium: "video_svcd" }],
  ["Shellac", { family: "shellac" }],
  ["UMD", { medium: "optical_umd" }],
  ["Ultra HD Blu-ray", { medium: "video_blu_ray", variant: "ultra_hd" }],
  ["VCD", { medium: "video_vcd" }],
  ["VHD", { medium: "video_vhd" }],
  ["VHS", { medium: "video_vhs" }],
  ["Video 2000", { medium: "video_unspecified" }],
  ["Video8", { medium: "video_unspecified" }],
  ["Vinyl", { family: "vinyl" }],
];

const DISCOGS_DESCRIPTIONS = [
  ["1 ⅞ ips", { target: "ignore" }],
  ["1\"", { target: "ignore" }],
  ["10\"", { target: "size_inches", value: 10 }],
  ["11\"", { target: "size_inches", value: 11 }],
  ["12\"", { target: "size_inches", value: 12 }],
  ["128 kbps", { target: "ignore" }],
  ["15 ips", { target: "ignore" }],
  ["16 Bit", { target: "ignore" }],
  ["16 ⅔ RPM", { target: "speed_rpm", value: 16.67 }],
  ["16\"", { target: "size_inches", value: 16 }],
  ["160 kbps", { target: "ignore" }],
  ["192 kbps", { target: "ignore" }],
  ["24 Bit", { target: "ignore" }],
  ["256 kbps", { target: "ignore" }],
  ["3 ¾ ips", { target: "ignore" }],
  ["3\"", { target: "size_inches", value: 3 }],
  ["320 kbps", { target: "ignore" }],
  ["33 ⅓ RPM", { target: "speed_rpm", value: 33.33 }],
  ["45 RPM", { target: "speed_rpm", value: 45 }],
  ["4K", { target: "variant", value: "ultra_hd" }],
  ["5\"", { target: "size_inches", value: 5 }],
  ["7 ½ ips", { target: "ignore" }],
  ["7\"", { target: "size_inches", value: 7 }],
  ["78 RPM", { target: "speed_rpm", value: 78 }],
  ["8 ⅓ RPM", { target: "speed_rpm", value: 8.33 }],
  ["8\"", { target: "size_inches", value: 8 }],
  ["AAC", { target: "codec", value: "aac" }],
  ["AIFF", { target: "codec", value: "aiff" }],
  ["ALAC", { target: "codec", value: "alac" }],
  ["APE", { target: "codec", value: "ape" }],
  ["AVI", { target: "codec", value: "avi" }],
  ["Advance", { target: "edition", value: "advance" }],
  ["Album", { target: "release_kind", value: "album" }],
  ["All Media", { target: "flag", value: "all_media" }],
  ["Ambisonic", { target: "channels", value: "ambisonic" }],
  ["Audiobook", { target: "trait", value: "audiobook" }],
  ["Blu-ray Audio", { target: "ignore" }],
  ["Blu-ray-R", { target: "ignore" }],
  ["Blu-spec CD", { target: "variant", value: "blu_spec_cd" }],
  ["Blu-spec CD2", { target: "variant", value: "blu_spec_cd2" }],
  ["Box Set", { target: "container", value: "box_set" }],
  ["Business Card", { target: "packaging", value: "other" }],
  ["CD", { target: "ignore" }],
  ["CD+G", { target: "variant", value: "cd_g" }],
  ["CD-ROM", { target: "ignore" }],
  ["Card Backed", { target: "packaging", value: "cardboard_sleeve" }],
  ["Cassette", { target: "ignore" }],
  ["Clear", { target: "appearance", value: "clear" }],
  ["Club Edition", { target: "edition", value: "club_edition" }],
  ["Coloured", { target: "appearance", value: "coloured" }],
  ["Compilation", { target: "trait", value: "compilation" }],
  ["Copy Prot.", { target: "variant", value: "copy_control" }],
  ["DSD", { target: "codec", value: "dsd" }],
  ["DTS", { target: "variant", value: "dts" }],
  ["DTS-HD", { target: "ignore" }],
  ["DVD-Data", { target: "ignore" }],
  ["DVD-ROM", { target: "ignore" }],
  ["DVD-Video", { target: "ignore" }],
  ["Data", { target: "variant", value: "data" }],
  ["Deluxe Edition", { target: "edition", value: "deluxe_edition" }],
  ["Demo", { target: "trait", value: "demo" }],
  ["Digibook", { target: "packaging", value: "digibook" }],
  ["Digipak", { target: "packaging", value: "digipak" }],
  ["Digisleeve", { target: "packaging", value: "digisleeve" }],
  ["Dolby Digital", { target: "ignore" }],
  ["EP", { target: "release_kind", value: "ep" }],
  ["Enhanced", { target: "variant", value: "enhanced" }],
  ["Etched", { target: "appearance", value: "etched" }],
  ["FLAC", { target: "codec", value: "flac" }],
  ["Gatefold", { target: "packaging", value: "gatefold" }],
  ["HDCD", { target: "variant", value: "hdcd" }],
  ["HQCD", { target: "variant", value: "hqcd" }],
  ["Hybrid", { target: "variant", value: "hybrid_layer" }],
  ["Interview", { target: "trait", value: "interview" }],
  ["Jewel Case", { target: "packaging", value: "jewel_case" }],
  ["Jukebox", { target: "edition", value: "jukebox" }],
  ["LP", { target: "size_inches", value: 12 }],
  ["Limited Edition", { target: "edition", value: "limited" }],
  ["Live", { target: "trait", value: "live" }],
  ["M4A", { target: "codec", value: "m4a" }],
  ["MKV", { target: "codec", value: "mkv" }],
  ["MOV", { target: "codec", value: "mov" }],
  ["MP3", { target: "codec", value: "mp3" }],
  ["MP4", { target: "codec", value: "mp4" }],
  ["MPEG-4 Video", { target: "codec", value: "mpeg_4_video" }],
  ["Marbled", { target: "appearance", value: "marbled" }],
  ["Maxi-Single", { target: "release_kind", value: "single" }],
  ["Mini", { target: "variant", value: "mini" }],
  ["Mini-Album", { target: "release_kind", value: "album" }],
  ["Minimax", { target: "variant", value: "minimax" }],
  ["Mispress", { target: "edition", value: "mispress" }],
  ["Misprint", { target: "edition", value: "misprint" }],
  ["Mixed", { target: "trait", value: "mixed" }],
  ["Mixed Mode", { target: "variant", value: "mixed_mode" }],
  ["Mixtape", { target: "trait", value: "mixtape" }],
  ["Mono", { target: "channels", value: "mono" }],
  ["Multi-Region", { target: "ignore" }],
  ["Multichannel", { target: "channels", value: "multichannel" }],
  ["NTSC", { target: "ignore" }],
  ["Numbered", { target: "edition", value: "numbered" }],
  ["OGG", { target: "codec", value: "ogg" }],
  ["Ogg Vorbis", { target: "codec", value: "ogg" }],
  ["Opus", { target: "codec", value: "opus" }],
  ["PAL", { target: "ignore" }],
  ["Partially Mixed", { target: "trait", value: "mixed" }],
  ["Partially Unofficial", { target: "edition", value: "partially_unofficial" }],
  ["Picture Disc", { target: "appearance", value: "picture_disc" }],
  ["Promo", { target: "edition", value: "promo" }],
  ["Quadraphonic", { target: "channels", value: "quadraphonic" }],
  ["Record Store Day", { target: "ignore" }],
  ["Region 1", { target: "ignore" }],
  ["Region 2", { target: "ignore" }],
  ["Region 3", { target: "ignore" }],
  ["Region 4", { target: "ignore" }],
  ["Region 5", { target: "ignore" }],
  ["Region 6", { target: "ignore" }],
  ["Region Free", { target: "ignore" }],
  ["Reissue", { target: "edition", value: "reissue" }],
  ["Remastered", { target: "edition", value: "remastered" }],
  ["Remix", { target: "trait", value: "remix" }],
  ["Repress", { target: "edition", value: "repress" }],
  ["SACD", { target: "ignore" }],
  ["SECAM", { target: "ignore" }],
  ["SHM-CD", { target: "variant", value: "shm_cd" }],
  ["SHM-SACD", { target: "variant", value: "shm_sacd" }],
  ["Sampler", { target: "trait", value: "sampler" }],
  ["Shape", { target: "appearance", value: "shape" }],
  ["Single", { target: "release_kind", value: "single" }],
  ["Single Sided", { target: "variant", value: "single_sided" }],
  ["Slipcase", { target: "packaging", value: "slipcase" }],
  ["Soundtrack", { target: "trait", value: "soundtrack" }],
  ["Special Edition", { target: "edition", value: "special_edition" }],
  ["Splatter", { target: "appearance", value: "splatter" }],
  ["Spoken Word", { target: "trait", value: "spokenword" }],
  ["Stereo", { target: "channels", value: "stereo" }],
  ["Styrene", { target: "appearance", value: "styrene" }],
  ["Test Pressing", { target: "edition", value: "test_pressing" }],
  ["Transcription", { target: "trait", value: "transcription" }],
  ["Unofficial Release", { target: "edition", value: "unofficial" }],
  ["Vinyl", { target: "ignore" }],
  ["WAV", { target: "codec", value: "wav" }],
  ["WMA", { target: "codec", value: "wma" }],
  ["WMV", { target: "codec", value: "wmv" }],
  ["WavPack", { target: "codec", value: "wavpack" }],
  ["White Label", { target: "edition", value: "white_label" }],
  ["¼\"", { target: "ignore" }],
  ["½\"", { target: "ignore" }],
];

const MUSICBRAINZ_FORMATS = [
  ["10\" Shellac", { medium: "shellac_10" }],
  ["10\" Vinyl", { medium: "vinyl_10" }],
  ["12\" LaserDisc", { medium: "video_laserdisc" }],
  ["12\" Shellac", { medium: "shellac_12" }],
  ["12\" Vinyl", { medium: "vinyl_12" }],
  ["3.5\" Floppy Disk", { medium: "digital_floppy_disk" }],
  ["4-Track Cartridge", { medium: "tape_4_track" }],
  ["5.25\" Floppy Disk", { medium: "digital_floppy_disk" }],
  ["7\" Flexi-disc", { medium: "grooved_flexi_disc" }],
  ["7\" Shellac", { medium: "shellac_7" }],
  ["7\" Vinyl", { medium: "vinyl_7" }],
  ["8\" LaserDisc", { medium: "video_laserdisc" }],
  ["8\" Vinyl", { family: "vinyl" }],
  ["8-Track Cartridge", { medium: "tape_8_track" }],
  ["8cm CD", { medium: "optical_cd", variant: "mini" }],
  ["8cm CD+G", { medium: "optical_cd", variant: "cd_g" }],
  ["8cm DVD", { medium: "video_dvd", variant: "mini" }],
  ["Acetate", { medium: "grooved_acetate" }],
  ["Betamax", { medium: "video_betamax" }],
  ["Blu-ray", { medium: "video_blu_ray" }],
  ["Blu-ray-R", { medium: "video_blu_ray" }],
  ["Blu-spec CD", { medium: "optical_cd", variant: "blu_spec_cd" }],
  ["CD", { medium: "optical_cd" }],
  ["CD+G", { medium: "optical_cd", variant: "cd_g" }],
  ["CD-R", { medium: "optical_cdr" }],
  ["CDV", { medium: "video_cdv" }],
  ["CED", { medium: "video_ced" }],
  ["Cartridge", { medium: "tape_8_track" }],
  ["Cassette", { medium: "tape_cassette" }],
  ["Copy Control CD", { medium: "optical_cd", variant: "copy_control" }],
  ["DAT", { medium: "tape_dat" }],
  ["DCC", { medium: "tape_dcc" }],
  ["DTS CD", { medium: "optical_cd", variant: "dts" }],
  ["DVD", { medium: "video_dvd" }],
  ["DVD-Audio", { medium: "optical_dvd_audio" }],
  ["DVD-R", { medium: "video_dvdr" }],
  ["DVD-Video", { medium: "video_dvd" }],
  ["DVDplus", { medium: "optical_dualdisc" }],
  ["DVDplus (CD side)", { medium: "optical_dualdisc" }],
  ["DVDplus (DVD-Audio side)", { medium: "optical_dualdisc" }],
  ["DVDplus (DVD-Video side)", { medium: "optical_dualdisc" }],
  ["Data CD", { medium: "optical_cd", variant: "data" }],
  ["Digital Media", { medium: "digital_file" }],
  ["Download Card", { medium: "digital_download_card" }],
  ["DualDisc", { medium: "optical_dualdisc" }],
  ["DualDisc (CD side)", { medium: "optical_dualdisc" }],
  ["DualDisc (DVD-Audio side)", { medium: "optical_dualdisc" }],
  ["DualDisc (DVD-Video side)", { medium: "optical_dualdisc" }],
  ["Edison Diamond Disc", { medium: "grooved_edison_disc" }],
  ["Elcaset", { medium: "tape_elcaset" }],
  ["Enhanced CD", { medium: "optical_cd", variant: "enhanced" }],
  ["Flexi-disc", { medium: "grooved_flexi_disc" }],
  ["Floppy Disk", { medium: "digital_floppy_disk" }],
  ["HD-DVD", { medium: "video_hd_dvd" }],
  ["HDCD", { medium: "optical_cd", variant: "hdcd" }],
  ["HQCD", { medium: "optical_cd", variant: "hqcd" }],
  ["Hybrid SACD", { medium: "optical_sacd", variant: "hybrid_layer" }],
  ["Hybrid SACD (CD layer)", { medium: "optical_sacd", variant: "hybrid_layer" }],
  ["Hybrid SACD (SACD layer)", { medium: "optical_sacd", variant: "hybrid_layer" }],
  ["Hybrid SACD (SACD layer, 2 channels)", { medium: "optical_sacd", variant: "hybrid_layer" }],
  ["Hybrid SACD (SACD layer, multichannel)", { medium: "optical_sacd", variant: "hybrid_layer" }],
  ["KiT Album", { medium: "digital_unspecified" }],
  ["Laserdisc", { medium: "video_laserdisc" }],
  ["Memory Stick", { medium: "digital_memory_card" }],
  ["Microcassette", { medium: "tape_microcassette" }],
  ["MiniDisc", { medium: "optical_minidisc" }],
  ["Minimax CD", { medium: "optical_cd", variant: "minimax" }],
  ["Mixed Mode CD", { medium: "optical_cd", variant: "mixed_mode" }],
  ["Music Card", { medium: "digital_memory_card" }],
  ["Other", { medium: "other_unspecified" }],
  ["Pathé Disc", { medium: "grooved_pathe_disc" }],
  ["Phonograph Record", { family: "grooved_other" }],
  ["Piano Roll", { medium: "grooved_piano_roll" }],
  ["PlayTape", { medium: "tape_playtape" }],
  ["Playbutton", { medium: "digital_unspecified" }],
  ["Reel-to-reel", { medium: "tape_reel_to_reel" }],
  ["SACD", { medium: "optical_sacd" }],
  ["SACD (2 channels)", { medium: "optical_sacd" }],
  ["SACD (multichannel)", { medium: "optical_sacd" }],
  ["SD Card", { medium: "digital_memory_card" }],
  ["SHM-CD", { medium: "optical_cd", variant: "shm_cd" }],
  ["SHM-SACD", { medium: "optical_sacd", variant: "shm_sacd" }],
  ["SVCD", { medium: "video_svcd" }],
  ["Shellac", { family: "shellac" }],
  ["Tefifon", { medium: "tape_unspecified" }],
  ["UMD", { medium: "optical_umd" }],
  ["USB Flash Drive", { medium: "digital_usb" }],
  ["VCD", { medium: "video_vcd" }],
  ["VHD", { medium: "video_vhd" }],
  ["VHS", { medium: "video_vhs" }],
  ["Video 2000", { medium: "video_unspecified" }],
  ["Vinyl", { family: "vinyl" }],
  ["VinylDisc", { medium: "optical_dualdisc" }],
  ["VinylDisc (CD side)", { medium: "optical_dualdisc" }],
  ["VinylDisc (DVD side)", { medium: "optical_dualdisc" }],
  ["VinylDisc (Vinyl side)", { medium: "optical_dualdisc" }],
  ["Wax Cylinder", { medium: "grooved_cylinder" }],
  ["Zip Disk", { medium: "digital_floppy_disk" }],
  ["slotMusic", { medium: "digital_memory_card" }],
];

const MUSICBRAINZ_STATUS = [
  ["Bootleg", "unofficial"],
  ["Cancelled", "cancelled"],
  ["Expunged", "expunged"],
  ["Official", null],
  ["Promotion", "promo"],
  ["Pseudo-Release", "pseudo_release"],
  ["Withdrawn", "withdrawn"],
];

const MUSICBRAINZ_PACKAGING = [
  ["Book", "book"],
  ["Box", "box"],
  ["Cardboard/Paper Sleeve", "cardboard_sleeve"],
  ["Cassette Case", "cassette_case"],
  ["Clamshell Case", "clamshell_case"],
  ["Digibook", "digibook"],
  ["Digifile", "digifile"],
  ["Digipak", "digipak"],
  ["Discbox Slider", "discbox_slider"],
  ["Fatbox", "fatbox"],
  ["Gatefold Cover", "gatefold"],
  ["Jewel Case", "jewel_case"],
  ["Keep Case", "keep_case"],
  ["Longbox", "longbox"],
  ["Metal Tin", "metal_tin"],
  ["None", "none"],
  ["Other", "other"],
  ["Plastic Sleeve", "plastic_sleeve"],
  ["Slidepack", "slidepack"],
  ["Slim Jewel Case", "slim_jewel_case"],
  ["Slipcase", "slipcase"],
  ["Snap Case", "snap_case"],
  ["SnapPack", "snappack"],
  ["Super Jewel Box", "super_jewel_box"],
];

const MUSICBRAINZ_PRIMARY_TYPES = [
  ["Album", "album"],
  ["Broadcast", "broadcast"],
  ["EP", "ep"],
  ["Other", "other"],
  ["Single", "single"],
];

const MUSICBRAINZ_SECONDARY_TYPES = [
  ["Audio drama", "audio_drama"],
  ["Audiobook", "audiobook"],
  ["Compilation", "compilation"],
  ["DJ-mix", "dj_mix"],
  ["Demo", "demo"],
  ["Field recording", "field_recording"],
  ["Interview", "interview"],
  ["Live", "live"],
  ["Mixtape/Street", "mixtape"],
  ["Remix", "remix"],
  ["Soundtrack", "soundtrack"],
  ["Spokenword", "spokenword"],
];

// The company roles vocabulary.
const DISCOGS_COMPANY_ROLES = [
  ["Copyright (c)", "rights"],
  ["Designed At", "other"],
  ["Distributed By", "distribution"],
  ["Duplicated By", "manufacturing"],
  ["Edited At", "recording_facility"],
  ["Engineered At", "recording_facility"],
  ["Exported By", "distribution"],
  ["Funded By", "other"],
  ["Glass Mastered At", "lacquer"],
  ["Lacquer Cut At", "lacquer"],
  ["Licensed From", "rights"],
  ["Licensed Through", "rights"],
  ["Licensed To", "rights"],
  ["Made By", "manufacturing"],
  ["Manufactured By", "manufacturing"],
  ["Manufactured For", "manufacturing"],
  ["Marketed By", "marketing"],
  ["Mastered At", "mastering"],
  ["Mixed At", "recording_facility"],
  ["Phonographic Copyright (p)", "rights"],
  ["Plated At", "lacquer"],
  ["Pressed By", "pressing"],
  ["Printed By", "manufacturing"],
  ["Produced At", "recording_facility"],
  ["Produced For", "rights"],
  ["Published By", "rights"],
  ["Record Company", "rights"],
  ["Recorded At", "recording_facility"],
  ["Recorded By", "recording_facility"],
];

// The identifiers vocabulary.
const DISCOGS_IDENTIFIER_TYPES = [
  ["ASIN", "asin"],
  ["Barcode", "barcode"],
  ["ISRC", "other"],
  ["Label Code", "label_code"],
  ["Mastering SID Code", "other"],
  ["Matrix / Runout", "matrix_runout"],
  ["Mould SID Code", "other"],
  ["Other", "other"],
  ["Pressing Plant ID", "other"],
  ["Price Code", "other"],
  ["Rights Society", "rights_society"],
  ["SPARS Code", "other"],
];

const MUSICBRAINZ_IDENTIFIER_TYPES = [
  ["barcode", "barcode"],
  ["catalog-number", "catalog_number"],
];

const IDENTIFIER_ALIAS_PROVIDERS = [
  ["barcode", "barcode"],
  ["matrix_runout", "matrix"],
  ["label_code", null],
  ["rights_society", null],
  ["asin", null],
  ["other", null],
  ["catalog_number", "catalog_number"],
];

const ALIAS_NAMESPACES = [
  ["barcode", { type: "barcode", normalization: "digits_only", alias_source: "catalog" }],
  ["catalog_number", { type: "catalog_number", normalization: "upper_collapse_space", alias_source: "catalog" }],
  ["matrix", { type: "matrix_runout", normalization: "collapse_space", alias_source: "catalog" }],
];

// The identity vocabulary.
const ENTITY_KINDS = [
  ["release", { native_table: "catalog_items", user_creatable: false }],
  ["master", { native_table: "catalog_items", user_creatable: false }],
  ["artist", { native_table: "catalog_items", user_creatable: false }],
  ["label", { native_table: "catalog_items", user_creatable: false }],
  ["artifact", { native_table: "artifacts", user_creatable: true }],
  ["owned_copy", { native_table: "owned_copies", user_creatable: true }],
  ["collection_snapshot", { native_table: "collection_snapshots", user_creatable: true }],
  ["observation", { native_table: "observations", user_creatable: true }],
];

const PROVIDERS = [
  ["discogs", "catalog"],
  ["musicbrainz", "catalog"],
  ["wikidata", "catalog"],
  ["barcode", "identifier"],
  ["catalog_number", "identifier"],
  ["isrc", "identifier"],
  ["matrix", "identifier"],
];

const ALIAS_SOURCES = ["catalog", "user", "inference"];


// The events vocabulary.
const EVENT_TYPES = [
  ["search.query", { surface: "search", verb: "query", schema_version: 1, payload_schema: "#/$defs/search_query" }],
  ["search.result_impression", { surface: "search", verb: "result_impression", schema_version: 1, payload_schema: "#/$defs/search_result_impression" }],
  ["recommendation.shown", { surface: "recommendation", verb: "shown", schema_version: 1, payload_schema: "#/$defs/recommendation_shown" }],
  ["recommendation.opened", { surface: "recommendation", verb: "opened", schema_version: 1, payload_schema: "#/$defs/impression_outcome" }],
  ["recommendation.saved", { surface: "recommendation", verb: "saved", schema_version: 1, payload_schema: "#/$defs/impression_outcome" }],
  ["recommendation.dismissed", { surface: "recommendation", verb: "dismissed", schema_version: 1, payload_schema: "#/$defs/impression_outcome" }],
  ["recommendation.hidden", { surface: "recommendation", verb: "hidden", schema_version: 1, payload_schema: "#/$defs/impression_outcome" }],
  ["fit.shown", { surface: "fit", verb: "shown", schema_version: 1, payload_schema: "#/$defs/fit_shown" }],
  ["fit.opened", { surface: "fit", verb: "opened", schema_version: 1, payload_schema: "#/$defs/impression_outcome" }],
  ["fit.saved", { surface: "fit", verb: "saved", schema_version: 1, payload_schema: "#/$defs/impression_outcome" }],
  ["fit.dismissed", { surface: "fit", verb: "dismissed", schema_version: 1, payload_schema: "#/$defs/impression_outcome" }],
  ["fit.hidden", { surface: "fit", verb: "hidden", schema_version: 1, payload_schema: "#/$defs/impression_outcome" }],
  ["collection.item_added", { surface: "collection", verb: "item_added", schema_version: 1, payload_schema: "#/$defs/collection_item_change" }],
  ["collection.item_removed", { surface: "collection", verb: "item_removed", schema_version: 1, payload_schema: "#/$defs/collection_item_change" }],
  ["collection.item_updated", { surface: "collection", verb: "item_updated", schema_version: 1, payload_schema: "#/$defs/collection_item_updated" }],
  ["wantlist.item_added", { surface: "wantlist", verb: "item_added", schema_version: 1, payload_schema: "#/$defs/wantlist_item_change" }],
  ["wantlist.item_removed", { surface: "wantlist", verb: "item_removed", schema_version: 1, payload_schema: "#/$defs/wantlist_item_change" }],
  ["consent.granted", { surface: "consent", verb: "granted", schema_version: 1, payload_schema: "#/$defs/consent_change" }],
  ["consent.revoked", { surface: "consent", verb: "revoked", schema_version: 1, payload_schema: "#/$defs/consent_change" }],
  ["account.export_requested", { surface: "account", verb: "export_requested", schema_version: 1, payload_schema: "#/$defs/account_export_requested" }],
  ["account.erasure_requested", { surface: "account", verb: "erasure_requested", schema_version: 1, payload_schema: "#/$defs/account_erasure_requested" }],
];

const EVENT_PAYLOADS = [
  ["search_query", { required: ["query", "filters", "result_count", "request_id"], properties: ["query", "filters", "result_count", "request_id"], additionalProperties: false }],
  ["search_result_impression", { required: ["impression_id", "item_id", "position", "request_id"], properties: ["impression_id", "item_id", "position", "request_id"], additionalProperties: false }],
  ["recommendation_shown", { required: ["impression_id", "candidate_set_id", "policy_id", "item_count"], properties: ["impression_id", "candidate_set_id", "policy_id", "item_count"], additionalProperties: false }],
  ["impression_outcome", { required: ["impression_id", "item_id"], properties: ["impression_id", "item_id"], additionalProperties: false }],
  ["fit_shown", { required: ["impression_id", "candidate_set_id", "policy_id", "item_count"], properties: ["impression_id", "candidate_set_id", "policy_id", "item_count"], additionalProperties: false }],
  ["collection_item_change", { required: ["item_id", "artifact_id", "owned_copy_id"], properties: ["item_id", "artifact_id", "owned_copy_id"], additionalProperties: false }],
  ["collection_item_updated", { required: ["item_id", "artifact_id", "owned_copy_id", "changed_fields"], properties: ["item_id", "artifact_id", "owned_copy_id", "changed_fields"], additionalProperties: false }],
  ["wantlist_item_change", { required: ["item_id"], properties: ["item_id"], additionalProperties: false }],
  ["consent_change", { required: ["purpose"], properties: ["purpose"], additionalProperties: false }],
  ["account_export_requested", { required: ["export_id", "format"], properties: ["export_id", "format"], additionalProperties: false }],
  ["account_erasure_requested", { required: ["erasure_id"], properties: ["erasure_id"], additionalProperties: false }],
];

test("media: every Discogs and MusicBrainz raw key routes to its reviewed target", () => {
  const taxonomy = load("taxonomy/media/v1/media-taxonomy.json");
  assert.deepEqual(Object.entries(taxonomy.discogs.formats), DISCOGS_FORMATS, "discogs.formats");
  assert.deepEqual(Object.entries(taxonomy.discogs.descriptions), DISCOGS_DESCRIPTIONS, "discogs.descriptions");
  assert.deepEqual(Object.entries(taxonomy.musicbrainz.formats), MUSICBRAINZ_FORMATS, "musicbrainz.formats");
  assert.deepEqual(Object.entries(taxonomy.musicbrainz.status), MUSICBRAINZ_STATUS, "musicbrainz.status");
  assert.deepEqual(Object.entries(taxonomy.musicbrainz.packaging), MUSICBRAINZ_PACKAGING, "musicbrainz.packaging");
  assert.deepEqual(Object.entries(taxonomy.musicbrainz.primary_types), MUSICBRAINZ_PRIMARY_TYPES, "musicbrainz.primary_types");
  assert.deepEqual(Object.entries(taxonomy.musicbrainz.secondary_types), MUSICBRAINZ_SECONDARY_TYPES, "musicbrainz.secondary_types");
});

test("company roles: every Discogs raw role routes to its reviewed category", () => {
  const vocabulary = load("taxonomy/company-roles/v1/company-roles.json");
  assert.equal(vocabulary.unmapped_category, "other");
  assert.deepEqual(Object.entries(vocabulary.discogs.roles), DISCOGS_COMPANY_ROLES, "discogs.roles");
});

test("identifiers: every raw type routes to its reviewed canonical type and alias namespace", () => {
  const vocabulary = load("taxonomy/identifiers/v1/identifier-types.json");
  assert.equal(vocabulary.unmapped_type, "other");
  assert.deepEqual(Object.entries(vocabulary.discogs.types), DISCOGS_IDENTIFIER_TYPES, "discogs.types");
  assert.deepEqual(Object.entries(vocabulary.musicbrainz.types), MUSICBRAINZ_IDENTIFIER_TYPES, "musicbrainz.types");
  assert.deepEqual(vocabulary.identifier_types.map((type) => [type.id, type.alias_provider]), IDENTIFIER_ALIAS_PROVIDERS, "identifier_types");
  assert.deepEqual(
    vocabulary.alias_namespaces.map((entry) => [entry.provider, { type: entry.type, normalization: entry.normalization, alias_source: entry.alias_source }]),
    ALIAS_NAMESPACES,
    "alias_namespaces",
  );
});

test("identity: every entity kind, provider, and alias source keeps its reviewed target", () => {
  const vocabulary = load("taxonomy/identity/v1/identity-vocabulary.json");
  assert.deepEqual(
    vocabulary.entity_kinds.map((kind) => [kind.id, { native_table: kind.native_table, user_creatable: kind.user_creatable }]),
    ENTITY_KINDS,
    "entity_kinds",
  );
  assert.deepEqual(vocabulary.providers.map((provider) => [provider.id, provider.kind]), PROVIDERS, "providers");
  assert.deepEqual(vocabulary.sources.map((source) => source.id), ALIAS_SOURCES, "sources");
});

test("events: every event type names its reviewed payload, and every payload keeps its reviewed closed field set", () => {
  const vocabulary = load("taxonomy/events/v1/event-types.json");
  assert.deepEqual(
    vocabulary.event_types.map((type) => [type.id, { surface: type.surface, verb: type.verb, schema_version: type.schema_version, payload_schema: type.payload_schema }]),
    EVENT_TYPES,
    "event_types",
  );
  const payloads = [...new Set(vocabulary.event_types.map((type) => type.payload_schema))].map((reference) => reference.slice("#/$defs/".length));
  assert.deepEqual(
    payloads.map((name) => {
      const schema = vocabulary.$defs[name];
      return [name, { required: schema.required, properties: Object.keys(schema.properties), additionalProperties: schema.additionalProperties }];
    }),
    EVENT_PAYLOADS,
    "$defs payloads",
  );
});

// ADR 0010 lists the event types it governs: the accepted version 1 list, then each dated amendment's additions, each in
// a fenced block of ids. The vocabulary file declares the set; the record must not fall behind it again.
const ADR_0010 = "docs/adr/0010-first-party-events-consent-and-deletion.md";

function adrEventTypes(text) {
  return [...text.matchAll(/^```\n((?:[a-z_]+\.[a-z_]+\n)+)```$/gm)].flatMap((block) => block[1].trim().split("\n"));
}

test("events: the types ADR 0010 lists are exactly the types the vocabulary declares", () => {
  const listed = adrEventTypes(readFileSync(resolve(ROOT, ADR_0010), "utf8"));
  const declared = load("taxonomy/events/v1/event-types.json").event_types.map((type) => type.id);
  assert.equal(new Set(listed).size, listed.length, "ADR 0010 lists a type twice");
  assert.deepEqual([...listed].sort(), [...declared].sort(), `${ADR_0010} and event-types.json disagree: run \`just vocab-sync\` to add the type to the newest amendment's list, or remove it from the vocabulary only as a new vocabulary version`);
});

test("events: the ADR check fails on a missing or an invented type", () => {
  const text = readFileSync(resolve(ROOT, ADR_0010), "utf8");
  const declared = load("taxonomy/events/v1/event-types.json").event_types.map((type) => type.id);
  assert.equal(adrEventTypes(text.replace("fit.hidden\n", "")).length, declared.length - 1);
  assert.ok(adrEventTypes(text.replace("fit.hidden\n", "fit.hidden\nfit.invented\n")).includes("fit.invented"));
});
