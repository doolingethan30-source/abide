/**
 * Every Bible passage Abide shows, as references only.
 *
 * Text for the bundled public-domain translations (BSB, WEB, ASV, BBE) lives in
 * src/content/scripture/{bsb,web,asv,bbe}.json and is generated from these references by
 * scripts/build-scripture.ts and scripts/build-bundled-bibles.ts. Licensed translations (NIV, NLT, ESV, MSG, TPT)
 * are fetched through the server only when a licence key is configured — see
 * docs/CONTENT_LICENSING.md. Nothing here reproduces copyrighted wording.
 */

export interface PassageRef {
  id: string;
  /** file name in the WEB source data */
  book: string;
  /** USFM book code, used by licensed scripture APIs */
  usfm: string;
  display: string;
  chapter: number;
  from: number;
  to: number;
}

function ref(id: string, book: string, usfm: string, name: string, chapter: number, from: number, to = from): PassageRef {
  const verses = from === to ? `${from}` : `${from}–${to}`;
  return { id, book, usfm, display: `${name} ${chapter}:${verses}`, chapter, from, to };
}

export const PASSAGES = {
  // Named in the brief
  phil_4_6_7: ref('phil_4_6_7', 'philippians', 'PHP', 'Philippians', 4, 6, 7),
  jas_4_8: ref('jas_4_8', 'james', 'JAS', 'James', 4, 8),
  eph_6_10_11: ref('eph_6_10_11', 'ephesians', 'EPH', 'Ephesians', 6, 10, 11),
  matt_11_28: ref('matt_11_28', 'matthew', 'MAT', 'Matthew', 11, 28),
  cor2_12_9: ref('cor2_12_9', '2corinthians', '2CO', '2 Corinthians', 12, 9),
  ps_34_18: ref('ps_34_18', 'psalms', 'PSA', 'Psalm', 34, 18),
  ps_139_14: ref('ps_139_14', 'psalms', 'PSA', 'Psalm', 139, 14),
  cor1_6_19_20: ref('cor1_6_19_20', '1corinthians', '1CO', '1 Corinthians', 6, 19, 20),
  ps_37_4: ref('ps_37_4', 'psalms', 'PSA', 'Psalm', 37, 4),
  cor1_13_4_7: ref('cor1_13_4_7', '1corinthians', '1CO', '1 Corinthians', 13, 4, 7),
  song_2_7: ref('song_2_7', 'songofsolomon', 'SNG', 'Song of Songs', 2, 7),
  ps_127_1: ref('ps_127_1', 'psalms', 'PSA', 'Psalm', 127, 1),
  eccl_4_12: ref('eccl_4_12', 'ecclesiastes', 'ECC', 'Ecclesiastes', 4, 12),
  rom_8_1: ref('rom_8_1', 'romans', 'ROM', 'Romans', 8, 1),
  cor1_10_13: ref('cor1_10_13', '1corinthians', '1CO', '1 Corinthians', 10, 13),
  gal_5_22_23: ref('gal_5_22_23', 'galatians', 'GAL', 'Galatians', 5, 22, 23),
  isa_40_31: ref('isa_40_31', 'isaiah', 'ISA', 'Isaiah', 40, 31),
  ps_27_14: ref('ps_27_14', 'psalms', 'PSA', 'Psalm', 27, 14),
  ps_13_5_6: ref('ps_13_5_6', 'psalms', 'PSA', 'Psalm', 13, 5, 6),

  // Matching and daily rotation
  lam_3_22_23: ref('lam_3_22_23', 'lamentations', 'LAM', 'Lamentations', 3, 22, 23),
  ps_46_10: ref('ps_46_10', 'psalms', 'PSA', 'Psalm', 46, 10),
  ps_46_1: ref('ps_46_1', 'psalms', 'PSA', 'Psalm', 46, 1),
  ps_23_1_3: ref('ps_23_1_3', 'psalms', 'PSA', 'Psalm', 23, 1, 3),
  ps_16_11: ref('ps_16_11', 'psalms', 'PSA', 'Psalm', 16, 11),
  ps_62_1_2: ref('ps_62_1_2', 'psalms', 'PSA', 'Psalm', 62, 1, 2),
  ps_91_1_2: ref('ps_91_1_2', 'psalms', 'PSA', 'Psalm', 91, 1, 2),
  ps_121_1_2: ref('ps_121_1_2', 'psalms', 'PSA', 'Psalm', 121, 1, 2),
  ps_55_22: ref('ps_55_22', 'psalms', 'PSA', 'Psalm', 55, 22),
  ps_73_26: ref('ps_73_26', 'psalms', 'PSA', 'Psalm', 73, 26),
  ps_4_8: ref('ps_4_8', 'psalms', 'PSA', 'Psalm', 4, 8),
  ps_27_1: ref('ps_27_1', 'psalms', 'PSA', 'Psalm', 27, 1),
  ps_63_1: ref('ps_63_1', 'psalms', 'PSA', 'Psalm', 63, 1),
  ps_118_24: ref('ps_118_24', 'psalms', 'PSA', 'Psalm', 118, 24),
  ps_145_18: ref('ps_145_18', 'psalms', 'PSA', 'Psalm', 145, 18),
  ps_147_3: ref('ps_147_3', 'psalms', 'PSA', 'Psalm', 147, 3),
  ps_30_5: ref('ps_30_5', 'psalms', 'PSA', 'Psalm', 30, 5),
  ps_100_4: ref('ps_100_4', 'psalms', 'PSA', 'Psalm', 100, 4),
  ps_28_7: ref('ps_28_7', 'psalms', 'PSA', 'Psalm', 28, 7),
  ps_42_11: ref('ps_42_11', 'psalms', 'PSA', 'Psalm', 42, 11),
  ps_51_10: ref('ps_51_10', 'psalms', 'PSA', 'Psalm', 51, 10),
  ps_119_105: ref('ps_119_105', 'psalms', 'PSA', 'Psalm', 119, 105),
  prov_3_5_6: ref('prov_3_5_6', 'proverbs', 'PRO', 'Proverbs', 3, 5, 6),
  prov_31_25: ref('prov_31_25', 'proverbs', 'PRO', 'Proverbs', 31, 25),
  isa_26_3: ref('isa_26_3', 'isaiah', 'ISA', 'Isaiah', 26, 3),
  isa_40_29: ref('isa_40_29', 'isaiah', 'ISA', 'Isaiah', 40, 29),
  isa_41_10: ref('isa_41_10', 'isaiah', 'ISA', 'Isaiah', 41, 10),
  isa_43_1_2: ref('isa_43_1_2', 'isaiah', 'ISA', 'Isaiah', 43, 1, 2),
  isa_43_19: ref('isa_43_19', 'isaiah', 'ISA', 'Isaiah', 43, 19),
  isa_30_15: ref('isa_30_15', 'isaiah', 'ISA', 'Isaiah', 30, 15),
  jer_29_11: ref('jer_29_11', 'jeremiah', 'JER', 'Jeremiah', 29, 11),
  jer_31_3: ref('jer_31_3', 'jeremiah', 'JER', 'Jeremiah', 31, 3),
  zeph_3_17: ref('zeph_3_17', 'zephaniah', 'ZEP', 'Zephaniah', 3, 17),
  neh_8_10: ref('neh_8_10', 'nehemiah', 'NEH', 'Nehemiah', 8, 10),
  exod_14_14: ref('exod_14_14', 'exodus', 'EXO', 'Exodus', 14, 14),
  deut_31_8: ref('deut_31_8', 'deuteronomy', 'DEU', 'Deuteronomy', 31, 8),
  matt_6_34: ref('matt_6_34', 'matthew', 'MAT', 'Matthew', 6, 34),
  matt_11_29_30: ref('matt_11_29_30', 'matthew', 'MAT', 'Matthew', 11, 29, 30),
  john_14_27: ref('john_14_27', 'john', 'JHN', 'John', 14, 27),
  john_15_4_5: ref('john_15_4_5', 'john', 'JHN', 'John', 15, 4, 5),
  john_16_33: ref('john_16_33', 'john', 'JHN', 'John', 16, 33),
  rom_8_26: ref('rom_8_26', 'romans', 'ROM', 'Romans', 8, 26),
  rom_8_28: ref('rom_8_28', 'romans', 'ROM', 'Romans', 8, 28),
  rom_8_38_39: ref('rom_8_38_39', 'romans', 'ROM', 'Romans', 8, 38, 39),
  rom_15_13: ref('rom_15_13', 'romans', 'ROM', 'Romans', 15, 13),
  cor2_4_16: ref('cor2_4_16', '2corinthians', '2CO', '2 Corinthians', 4, 16),
  cor2_5_17: ref('cor2_5_17', '2corinthians', '2CO', '2 Corinthians', 5, 17),
  gal_6_9: ref('gal_6_9', 'galatians', 'GAL', 'Galatians', 6, 9),
  eph_2_10: ref('eph_2_10', 'ephesians', 'EPH', 'Ephesians', 2, 10),
  eph_3_20: ref('eph_3_20', 'ephesians', 'EPH', 'Ephesians', 3, 20),
  phil_1_6: ref('phil_1_6', 'philippians', 'PHP', 'Philippians', 1, 6),
  phil_4_13: ref('phil_4_13', 'philippians', 'PHP', 'Philippians', 4, 13),
  col_3_12: ref('col_3_12', 'colossians', 'COL', 'Colossians', 3, 12),
  col_3_23: ref('col_3_23', 'colossians', 'COL', 'Colossians', 3, 23),
  thess1_5_16_18: ref('thess1_5_16_18', '1thessalonians', '1TH', '1 Thessalonians', 5, 16, 18),
  tim2_1_7: ref('tim2_1_7', '2timothy', '2TI', '2 Timothy', 1, 7),
  heb_4_16: ref('heb_4_16', 'hebrews', 'HEB', 'Hebrews', 4, 16),
  jas_1_5: ref('jas_1_5', 'james', 'JAS', 'James', 1, 5),
  pet1_5_7: ref('pet1_5_7', '1peter', '1PE', '1 Peter', 5, 7),
  john1_1_9: ref('john1_1_9', '1john', '1JN', '1 John', 1, 9),
  john1_4_18: ref('john1_4_18', '1john', '1JN', '1 John', 4, 18),

  // Symptom guidance and relationship seasons
  ps_3_3: ref('ps_3_3', 'psalms', 'PSA', 'Psalm', 3, 3),
  ps_16_6: ref('ps_16_6', 'psalms', 'PSA', 'Psalm', 16, 6),
  ps_61_2: ref('ps_61_2', 'psalms', 'PSA', 'Psalm', 61, 2),
  sam1_16_7: ref('sam1_16_7', '1samuel', '1SA', '1 Samuel', 16, 7),
  prov_4_23: ref('prov_4_23', 'proverbs', 'PRO', 'Proverbs', 4, 23),
  ecc_3_1: ref('ecc_3_1', 'ecclesiastes', 'ECC', 'Ecclesiastes', 3, 1),
  song_8_7: ref('song_8_7', 'songofsolomon', 'SNG', 'Song of Songs', 8, 7),
  amos_3_3: ref('amos_3_3', 'amos', 'AMO', 'Amos', 3, 3),
  gen_2_24: ref('gen_2_24', 'genesis', 'GEN', 'Genesis', 2, 24),
  rom_12_10: ref('rom_12_10', 'romans', 'ROM', 'Romans', 12, 10),
  gal_6_2: ref('gal_6_2', 'galatians', 'GAL', 'Galatians', 6, 2),
  eph_4_2_3: ref('eph_4_2_3', 'ephesians', 'EPH', 'Ephesians', 4, 2, 3),
  eph_4_26: ref('eph_4_26', 'ephesians', 'EPH', 'Ephesians', 4, 26),
  phil_2_3_4: ref('phil_2_3_4', 'philippians', 'PHP', 'Philippians', 2, 3, 4),
  phil_4_11: ref('phil_4_11', 'philippians', 'PHP', 'Philippians', 4, 11),
  col_3_13_14: ref('col_3_13_14', 'colossians', 'COL', 'Colossians', 3, 13, 14),
  jas_1_19: ref('jas_1_19', 'james', 'JAS', 'James', 1, 19),

  // Pregnancy, postpartum and menopause
  ps_139_13: ref('ps_139_13', 'psalms', 'PSA', 'Psalm', 139, 13),
  ps_139_16: ref('ps_139_16', 'psalms', 'PSA', 'Psalm', 139, 16),
  ps_127_3: ref('ps_127_3', 'psalms', 'PSA', 'Psalm', 127, 3),
  ps_22_9_10: ref('ps_22_9_10', 'psalms', 'PSA', 'Psalm', 22, 9, 10),
  isa_40_11: ref('isa_40_11', 'isaiah', 'ISA', 'Isaiah', 40, 11),
  isa_66_13: ref('isa_66_13', 'isaiah', 'ISA', 'Isaiah', 66, 13),
  isa_46_4: ref('isa_46_4', 'isaiah', 'ISA', 'Isaiah', 46, 4),
  isa_49_15: ref('isa_49_15', 'isaiah', 'ISA', 'Isaiah', 49, 15),
  sam1_1_27: ref('sam1_1_27', '1samuel', '1SA', '1 Samuel', 1, 27),
  luke_1_45: ref('luke_1_45', 'luke', 'LUK', 'Luke', 1, 45),
  ps_92_14: ref('ps_92_14', 'psalms', 'PSA', 'Psalm', 92, 14),
  ps_71_18: ref('ps_71_18', 'psalms', 'PSA', 'Psalm', 71, 18),
  ps_90_12: ref('ps_90_12', 'psalms', 'PSA', 'Psalm', 90, 12),
  ps_131_2: ref('ps_131_2', 'psalms', 'PSA', 'Psalm', 131, 2),
  ps_56_3: ref('ps_56_3', 'psalms', 'PSA', 'Psalm', 56, 3),
  ps_94_19: ref('ps_94_19', 'psalms', 'PSA', 'Psalm', 94, 19),
  prov_16_32: ref('prov_16_32', 'proverbs', 'PRO', 'Proverbs', 16, 32),
  eph_5_25: ref('eph_5_25', 'ephesians', 'EPH', 'Ephesians', 5, 25),
  col_3_19: ref('col_3_19', 'colossians', 'COL', 'Colossians', 3, 19),
  ps_13_1_2: ref('ps_13_1_2', 'psalms', 'PSA', 'Psalm', 13, 1, 2),
  rev_21_4: ref('rev_21_4', 'revelation', 'REV', 'Revelation', 21, 4),
  luke_12_7: ref('luke_12_7', 'luke', 'LUK', 'Luke', 12, 7),
  matt_5_4: ref('matt_5_4', 'matthew', 'MAT', 'Matthew', 5, 4),
  // Daily encouragement themes
  ps_18_2: ref('ps_18_2', 'psalms', 'PSA', 'Psalm', 18, 2),
  isa_54_10: ref('isa_54_10', 'isaiah', 'ISA', 'Isaiah', 54, 10),
  pet1_5_10: ref('pet1_5_10', '1peter', '1PE', '1 Peter', 5, 10),
  thess2_3_16: ref('thess2_3_16', '2thessalonians', '2TH', '2 Thessalonians', 3, 16),
  ps_32_8: ref('ps_32_8', 'psalms', 'PSA', 'Psalm', 32, 8),
  isa_58_11: ref('isa_58_11', 'isaiah', 'ISA', 'Isaiah', 58, 11),
  ps_68_19: ref('ps_68_19', 'psalms', 'PSA', 'Psalm', 68, 19),
  // Bible reading plans
  gen_2_1_3: ref('gen_2_1_3', 'genesis', 'GEN', 'Genesis', 2, 1, 3),
  mark_6_30_32: ref('mark_6_30_32', 'mark', 'MRK', 'Mark', 6, 30, 32),
  ps_23_1_6: ref('ps_23_1_6', 'psalms', 'PSA', 'Psalm', 23, 1, 6),
  kgs1_19_4_8: ref('kgs1_19_4_8', '1kings', '1KI', '1 Kings', 19, 4, 8),
  matt_11_28_30: ref('matt_11_28_30', 'matthew', 'MAT', 'Matthew', 11, 28, 30),
  matt_6_25_34: ref('matt_6_25_34', 'matthew', 'MAT', 'Matthew', 6, 25, 34),
  phil_4_4_9: ref('phil_4_4_9', 'philippians', 'PHP', 'Philippians', 4, 4, 9),
  ps_46_1_11: ref('ps_46_1_11', 'psalms', 'PSA', 'Psalm', 46, 1, 11),
  pet1_5_6_11: ref('pet1_5_6_11', '1peter', '1PE', '1 Peter', 5, 6, 11),
  isa_26_3_4: ref('isa_26_3_4', 'isaiah', 'ISA', 'Isaiah', 26, 3, 4),
  john_14_25_27: ref('john_14_25_27', 'john', 'JHN', 'John', 14, 25, 27),
  ps_4_1_8: ref('ps_4_1_8', 'psalms', 'PSA', 'Psalm', 4, 1, 8),
  ps_139_13_18: ref('ps_139_13_18', 'psalms', 'PSA', 'Psalm', 139, 13, 18),
  gen_1_26_31: ref('gen_1_26_31', 'genesis', 'GEN', 'Genesis', 1, 26, 31),
  sam1_16_6_7: ref('sam1_16_6_7', '1samuel', '1SA', '1 Samuel', 16, 6, 7),
  eph_2_4_10: ref('eph_2_4_10', 'ephesians', 'EPH', 'Ephesians', 2, 4, 10),
  cor2_4_16_18: ref('cor2_4_16_18', '2corinthians', '2CO', '2 Corinthians', 4, 16, 18),
  ps_13_1_6: ref('ps_13_1_6', 'psalms', 'PSA', 'Psalm', 13, 1, 6),
  cor2_12_7_10: ref('cor2_12_7_10', '2corinthians', '2CO', '2 Corinthians', 12, 7, 10),
  isa_40_28_31: ref('isa_40_28_31', 'isaiah', 'ISA', 'Isaiah', 40, 28, 31),
  mark_5_25_34: ref('mark_5_25_34', 'mark', 'MRK', 'Mark', 5, 25, 34),
  rom_8_18_28: ref('rom_8_18_28', 'romans', 'ROM', 'Romans', 8, 18, 28),
  ps_73_23_26: ref('ps_73_23_26', 'psalms', 'PSA', 'Psalm', 73, 23, 26),
  rev_21_1_5: ref('rev_21_1_5', 'revelation', 'REV', 'Revelation', 21, 1, 5),
  sam1_1_9_18: ref('sam1_1_9_18', '1samuel', '1SA', '1 Samuel', 1, 9, 18),
  ps_27_7_14: ref('ps_27_7_14', 'psalms', 'PSA', 'Psalm', 27, 7, 14),
  lam_3_22_26: ref('lam_3_22_26', 'lamentations', 'LAM', 'Lamentations', 3, 22, 26),
  ps_130_1_8: ref('ps_130_1_8', 'psalms', 'PSA', 'Psalm', 130, 1, 8),
  hab_3_17_19: ref('hab_3_17_19', 'habakkuk', 'HAB', 'Habakkuk', 3, 17, 19),
  isa_40_10_11: ref('isa_40_10_11', 'isaiah', 'ISA', 'Isaiah', 40, 10, 11),
  ps_131_1_3: ref('ps_131_1_3', 'psalms', 'PSA', 'Psalm', 131, 1, 3),
  isa_49_13_16: ref('isa_49_13_16', 'isaiah', 'ISA', 'Isaiah', 49, 13, 16),
  luke_2_15_19: ref('luke_2_15_19', 'luke', 'LUK', 'Luke', 2, 15, 19),
  ps_121_1_8: ref('ps_121_1_8', 'psalms', 'PSA', 'Psalm', 121, 1, 8),
  isa_66_12_13: ref('isa_66_12_13', 'isaiah', 'ISA', 'Isaiah', 66, 12, 13),
  lam_3_22_24: ref('lam_3_22_24', 'lamentations', 'LAM', 'Lamentations', 3, 22, 24),
  ecc_3_1_8: ref('ecc_3_1_8', 'ecclesiastes', 'ECC', 'Ecclesiastes', 3, 1, 8),
  isa_46_3_4: ref('isa_46_3_4', 'isaiah', 'ISA', 'Isaiah', 46, 3, 4),
  ps_92_12_15: ref('ps_92_12_15', 'psalms', 'PSA', 'Psalm', 92, 12, 15),
  isa_43_18_19: ref('isa_43_18_19', 'isaiah', 'ISA', 'Isaiah', 43, 18, 19),
} as const satisfies Record<string, PassageRef>;

export type PassageId = keyof typeof PASSAGES;

export function getPassage(id: string): PassageRef | undefined {
  return (PASSAGES as Record<string, PassageRef>)[id];
}

/**
 * Verse of the day rotation. Ordered by hand so neighbouring days move between
 * books and moods. Everyone sees the same verse on the same calendar day.
 */
export const DAILY_ROTATION: PassageId[] = [
  'lam_3_22_23', 'john_15_4_5', 'ps_46_10', 'isa_41_10', 'phil_4_6_7', 'ps_23_1_3', 'zeph_3_17',
  'matt_11_28', 'prov_3_5_6', 'rom_8_38_39', 'ps_139_14', 'isa_40_31', 'john_14_27', 'ps_16_11',
  'eph_2_10', 'ps_62_1_2', 'heb_4_16', 'jer_31_3', 'ps_121_1_2', 'gal_6_9', 'isa_26_3',
  'pet1_5_7', 'ps_73_26', 'cor2_4_16', 'ps_91_1_2', 'phil_1_6', 'isa_43_1_2', 'ps_145_18',
  'rom_15_13', 'ps_30_5', 'col_3_12', 'neh_8_10', 'ps_118_24', 'tim2_1_7', 'jer_29_11',
  'ps_55_22', 'matt_6_34', 'cor2_5_17', 'ps_27_1', 'isa_30_15', 'john_16_33', 'prov_31_25',
  'ps_147_3', 'eph_3_20', 'deut_31_8', 'ps_4_8', 'jas_1_5', 'isa_43_19', 'ps_28_7',
  'rom_8_28', 'matt_11_29_30', 'ps_63_1', 'thess1_5_16_18', 'isa_40_29', 'ps_119_105',
  'john1_4_18', 'exod_14_14', 'ps_46_1', 'col_3_23', 'ps_100_4', 'cor2_12_9',
];
