/* 宿主 API 兜底：小程序 Worker 低版本基础库 */
if (typeof performance === 'undefined') globalThis.performance = { now: () => Date.now() };
if (typeof structuredClone === 'undefined') {
  try { globalThis.structuredClone = o => JSON.parse(JSON.stringify(o)); } catch (e) {}
}
var HeroBattle = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // analysis/hero-browser-initial-pool-v5-20261118/engine-entry.mjs
  var engine_entry_exports = {};
  __export(engine_entry_exports, {
    allocate: () => allocate,
    catalog: () => catalog,
    forecast: () => forecast,
    normalizeInput: () => normalizeInput,
    optimize: () => optimize,
    rankRows: () => rankRows,
    replay: () => replay
  });

  // analysis/upstream-wos-simulator/simulator/src/types.ts
  var UNIT_TYPES = ["infantry", "lancer", "marksman"];
  var UNIT_BITS = {
    infantry: 1 << 0,
    lancer: 1 << 1,
    marksman: 1 << 2
  };
  var ALL_UNIT_MASK = UNIT_TYPES.reduce((mask, unit) => mask | UNIT_BITS[unit], 0);
  function unitMask(units4) {
    const list = Array.isArray(units4) ? units4 : [units4];
    return list.reduce((mask, unit) => mask | UNIT_BITS[unit], 0);
  }
  function unitMaskHas(mask, unit) {
    return (mask & UNIT_BITS[unit]) !== 0;
  }
  function unitsFromMask(mask) {
    return UNIT_TYPES.filter((unit) => unitMaskHas(mask, unit));
  }

  // analysis/upstream-wos-simulator/simulator/src/damageBuckets.ts
  var STATIC_BUCKETS = [
    { name: "troops.baseAttack", jobSide: "dealer", update: "assign_factor", placement: "numerator" },
    { name: "troops.baseLethality", jobSide: "dealer", update: "assign_factor", placement: "numerator" },
    { name: "troops.baseHealth", jobSide: "taker", update: "assign_factor", placement: "denominator" },
    { name: "troops.baseDefense", jobSide: "taker", update: "assign_factor", placement: "denominator" },
    { name: "player.attack", jobSide: "dealer", update: "add_pct_factor", placement: "numerator" },
    { name: "player.lethality", jobSide: "dealer", update: "add_pct_factor", placement: "numerator" },
    { name: "player.health", jobSide: "taker", update: "add_pct_factor", placement: "denominator" },
    { name: "player.defense", jobSide: "taker", update: "add_pct_factor", placement: "denominator" },
    { name: "passive.attack.up", jobSide: "dealer", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "passive.attack.down", jobSide: "dealer", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "passive.lethality.up", jobSide: "dealer", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "passive.lethality.down", jobSide: "dealer", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "passive.health.up", jobSide: "taker", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "passive.health.down", jobSide: "taker", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "passive.defense.up", jobSide: "taker", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "passive.defense.down", jobSide: "taker", update: "add_pct_factor", placement: "numerator", effectBucket: true }
  ];
  var DYNAMIC_BUCKETS = [
    { name: "active.hero.attack.down", jobSide: "dealer", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "active.hero.attack.up", jobSide: "dealer", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "active.hero.damage.down", jobSide: "dealer", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "active.hero.damage.up", jobSide: "dealer", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "active.hero.damageTaken.down", jobSide: "taker", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "active.hero.damageTaken.up", jobSide: "taker", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "active.hero.defense.down", jobSide: "taker", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "active.hero.defense.up", jobSide: "taker", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "active.hero.health.down", jobSide: "taker", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "active.hero.health.up", jobSide: "taker", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "active.hero.lethality.down", jobSide: "dealer", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "active.hero.lethality.up", jobSide: "dealer", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "active.hero.shield", jobSide: "taker", update: "add_raw", placement: "post_subtract", effectBucket: true },
    { name: "active.troop.attack.down", jobSide: "dealer", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "active.troop.attack.up", jobSide: "dealer", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "active.troop.damage.down", jobSide: "dealer", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "active.troop.damage.up", jobSide: "dealer", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "active.troop.damageTaken.down", jobSide: "taker", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "active.troop.damageTaken.up", jobSide: "taker", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "active.troop.defense.down", jobSide: "taker", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "active.troop.defense.up", jobSide: "taker", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "active.troop.health.down", jobSide: "taker", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "active.troop.health.up", jobSide: "taker", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "active.troop.shield", jobSide: "taker", update: "add_raw", placement: "post_subtract", effectBucket: true },
    { name: "source.multiplier", jobSide: "dealer", update: "assign_factor", placement: "numerator" },
    { name: "troops.count", jobSide: "dealer", update: "assign_factor", placement: "numerator" },
    { name: "type.all.damage.down", jobSide: "dealer", update: "multiply_pct_factor", placement: "denominator", effectBucket: true },
    { name: "type.all.damage.up", jobSide: "dealer", update: "multiply_pct_factor", placement: "numerator", effectBucket: true },
    { name: "type.single_target.damage.down", jobSide: "dealer", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "type.single_target.damage.up", jobSide: "dealer", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "type.normal.damage.down", jobSide: "dealer", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "type.normal.damage.up", jobSide: "dealer", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "type.normal.damageTaken.down", jobSide: "taker", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "type.normal.damageTaken.up", jobSide: "taker", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "type.skill.damage.down", jobSide: "dealer", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "type.skill.damage.up", jobSide: "dealer", update: "add_pct_factor", placement: "numerator", effectBucket: true },
    { name: "type.skill.damageTaken.down", jobSide: "taker", update: "add_pct_factor", placement: "denominator", effectBucket: true },
    { name: "type.skill.damageTaken.up", jobSide: "taker", update: "add_pct_factor", placement: "numerator", effectBucket: true }
  ];
  var STATIC_BUCKET_INDEX = Object.fromEntries(
    STATIC_BUCKETS.map((bucket, index) => [bucket.name, index])
  );
  var DYNAMIC_BUCKET_INDEX = Object.fromEntries(
    DYNAMIC_BUCKETS.map((bucket, index) => [bucket.name, index])
  );
  var STATIC_EFFECT_BUCKETS = STATIC_BUCKETS.filter((bucket) => "effectBucket" in bucket).map((bucket) => bucket.name);
  var DYNAMIC_EFFECT_BUCKETS = DYNAMIC_BUCKETS.filter((bucket) => "effectBucket" in bucket).map((bucket) => bucket.name);
  function staticBucketDefinition(name) {
    const index = STATIC_BUCKET_INDEX[name];
    return index === void 0 ? void 0 : STATIC_BUCKETS[index];
  }
  function dynamicBucketDefinition(name) {
    const index = DYNAMIC_BUCKET_INDEX[name];
    return index === void 0 ? void 0 : DYNAMIC_BUCKETS[index];
  }
  function isPassiveBucket(name) {
    return staticBucketDefinition(name)?.effectBucket === true;
  }
  function rawBucketFactor(raw) {
    return Math.max(0, raw);
  }
  function pctBucketDelta(totalPct) {
    return totalPct / 100;
  }
  function pctBucketFactor(totalPct) {
    return 1 + pctBucketDelta(totalPct);
  }
  function bucketNeutralValue(update) {
    return update === "add_raw" ? 0 : 1;
  }

  // analysis/upstream-wos-simulator/simulator/src/normalize.ts
  function normalizeUnitType(value) {
    const normalized = value.toLowerCase().replace(/[\s_-]/g, "");
    if (["inf", "infantry"].includes(normalized)) return "infantry";
    if (["lanc", "lancer", "lancers"].includes(normalized)) return "lancer";
    if (["mark", "marksman", "marksmen", "marks"].includes(normalized)) return "marksman";
    throw new Error(`Unsupported unit type: ${value}`);
  }
  function normalizeStatBlock(input) {
    return {
      attack: numberField(input, "attack", "Attack", 0),
      defense: numberField(input, "defense", "Defense", 1),
      lethality: numberField(input, "lethality", "Lethality", 2),
      health: numberField(input, "health", "Health", 3)
    };
  }
  function zeroStats() {
    return { attack: 0, defense: 0, lethality: 0, health: 0 };
  }
  function addStats(a, b) {
    return {
      attack: a.attack + (b.attack ?? 0),
      defense: a.defense + (b.defense ?? 0),
      lethality: a.lethality + (b.lethality ?? 0),
      health: a.health + (b.health ?? 0)
    };
  }
  function numberField(input, ...keys2) {
    if (!input) return 0;
    for (const key of keys2) {
      const value = Array.isArray(input) ? typeof key === "number" ? input[key] : void 0 : valueForObjectKey(input, key);
      if (typeof value === "number" && Number.isFinite(value)) return value;
    }
    return 0;
  }
  function valueForObjectKey(input, key) {
    return typeof key === "string" ? input[key] : void 0;
  }
  function valueAtLevel(value, level) {
    if (Array.isArray(value)) {
      const index = Math.max(0, Math.min(value.length - 1, level - 1));
      const selected = value[index];
      if (typeof selected === "number") return selected;
      if (Array.isArray(selected)) return selected.map(String);
      return Number(selected) || 0;
    }
    if (typeof value === "number") return value;
    return Number(value) || 0;
  }

  // analysis/upstream-wos-simulator/simulator/src/troopStats.ts
  var INFANTRY_BASE_STATS = [
    { Attack: 63, Health: 189 },
    { Attack: 94, Health: 283 },
    { Attack: 132, Health: 397 },
    { Attack: 172, Health: 516 },
    { Attack: 206, Health: 619 },
    { Attack: 243, Health: 730 },
    { Attack: 287, Health: 862 },
    { Attack: 339, Health: 1017 },
    { Attack: 400, Health: 1200 },
    { Attack: 472, Health: 1416 }
  ];
  var MARKSMAN_BASE_STATS = [
    { Attack: 252, Health: 47 },
    { Attack: 378, Health: 71 },
    { Attack: 529, Health: 99 },
    { Attack: 688, Health: 129 },
    { Attack: 825, Health: 155 },
    { Attack: 974, Health: 183 },
    { Attack: 1149, Health: 215 },
    { Attack: 1356, Health: 254 },
    { Attack: 1600, Health: 300 },
    { Attack: 1888, Health: 354 }
  ];
  var T11_INFANTRY_BASE = { Attack: 551, Health: 1653 };
  var BEAR_TROOP_ID = "bear_infantry";
  var MAX_TIER = 11;
  var MAX_FIRE_CRYSTAL_LEVEL = 10;
  var ALL_FIRE_CRYSTAL_LEVELS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  var T11_FIRE_CRYSTAL_LEVELS = [0, 5, 6, 7, 8, 9, 10];
  var generatedRecords = /* @__PURE__ */ new Map();
  var generatedCatalogue;
  function createTroopStatsRecord(input) {
    return Object.freeze({
      id: input.id,
      type: normalizeUnitType(input.type),
      tier: input.tier,
      fc: input.fc ?? 0,
      stats: Object.freeze(normalizeStatBlock(input.stats))
    });
  }
  function generateTroopStats(type, tier, fc = 0) {
    assertIntegerInRange("tier", tier, 1, MAX_TIER);
    assertIntegerInRange("Fire Crystal level", fc, 0, MAX_FIRE_CRYSTAL_LEVEL);
    const id = `${type}_t${tier}${fc === 0 ? "" : `_fc${fc}`}`;
    const cached = generatedRecords.get(id);
    if (cached) return cached;
    const base = baseStats(type, tier);
    const multiplier = fireCrystalMultiplier(fc);
    const record = createTroopStatsRecord({
      id,
      type,
      tier,
      fc,
      stats: {
        attack: Math.round(base.Attack * multiplier),
        defense: 10,
        lethality: 10,
        health: Math.round(base.Health * multiplier)
      }
    });
    generatedRecords.set(id, record);
    return record;
  }
  function generateTroopStatsCatalogue() {
    if (generatedCatalogue) return generatedCatalogue;
    const catalogue = {};
    for (const type of UNIT_TYPES) {
      for (let tier = 1; tier <= MAX_TIER; tier += 1) {
        for (const fc of supportedFireCrystalLevels(tier)) {
          const troop = generateTroopStats(type, tier, fc);
          catalogue[troop.id] = troop;
        }
      }
    }
    catalogue[BEAR_TROOP_ID] = createTroopStatsRecord({
      id: BEAR_TROOP_ID,
      type: "infantry",
      tier: 1,
      stats: {
        attack: 0,
        defense: 250 / 3,
        lethality: 0,
        health: 10
      }
    });
    generatedCatalogue = Object.freeze(catalogue);
    return generatedCatalogue;
  }
  function fireCrystalMultiplier(fc) {
    assertIntegerInRange("Fire Crystal level", fc, 0, MAX_FIRE_CRYSTAL_LEVEL);
    if (fc === 0) return 1;
    if (fc <= 7) return 1.04 * 1.05 ** (fc - 1);
    return 1.04 * 1.05 ** 6 * 1.04 ** (fc - 7);
  }
  function baseStats(type, tier) {
    if (tier === 11) {
      if (type === "infantry") return T11_INFANTRY_BASE;
      if (type === "lancer") {
        return {
          Attack: T11_INFANTRY_BASE.Health,
          Health: T11_INFANTRY_BASE.Attack
        };
      }
      return {
        Attack: Math.round(T11_INFANTRY_BASE.Health * 4 / 3),
        Health: Math.round(T11_INFANTRY_BASE.Attack * 3 / 4)
      };
    }
    const sourceTier = Math.min(tier, 10);
    const infantry = INFANTRY_BASE_STATS[sourceTier - 1];
    if (type === "infantry") {
      return infantry;
    }
    if (type === "lancer") {
      return { Attack: infantry.Health, Health: infantry.Attack };
    }
    return MARKSMAN_BASE_STATS[sourceTier - 1];
  }
  function supportedFireCrystalLevels(tier) {
    return tier <= 10 ? ALL_FIRE_CRYSTAL_LEVELS : T11_FIRE_CRYSTAL_LEVELS;
  }
  function assertIntegerInRange(label, value, min, max) {
    if (!Number.isInteger(value) || value < min || value > max) {
      throw new RangeError(`${label} must be an integer from ${min} to ${max}; received ${value}`);
    }
  }

  // analysis/upstream-wos-simulator/simulator/src/config.ts
  var KNOWN_EFFECT_TYPES = /* @__PURE__ */ new Set([
    ...DYNAMIC_EFFECT_BUCKETS,
    ...STATIC_EFFECT_BUCKETS,
    "extra_skill_attack",
    "dodge",
    "no_attack",
    "attack_order"
  ]);
  function buildSimulatorConfig(raw) {
    const diagnostics = {
      legacyFields: [],
      effectTypes: {},
      unsupportedEffects: []
    };
    scanLegacyFields(raw.heroGenerationStats, raw.fileLabel?.("hero_generation_stats") ?? "config/hero_generation_stats.json", "$", diagnostics);
    scanLegacyFields(raw.troopSkills, raw.fileLabel?.("troop_skills") ?? "config/troop_skills.json", "$", diagnostics);
    for (const [name, hero] of Object.entries(raw.heroDefinitions)) {
      const file = raw.fileLabel?.("hero_definition", name) ?? `config/hero_definitions/${name}.json`;
      scanLegacyFields(hero, file, "$", diagnostics);
      if (hero.hero_generation && !raw.heroGenerationStats[hero.hero_generation]) {
        diagnostics.unsupportedEffects.push({
          file,
          skillId: "(hero_generation)",
          effectId: hero.hero_generation,
          type: "missing_hero_generation",
          reason: `Referenced hero_generation ${hero.hero_generation} is not defined`
        });
      }
    }
    collectEffectDiagnostics(raw.troopSkills, raw.fileLabel?.("troop_skills") ?? "config/troop_skills.json", diagnostics);
    for (const [name, hero] of Object.entries(raw.heroDefinitions)) {
      collectEffectDiagnostics(hero, raw.fileLabel?.("hero_definition", name) ?? `config/hero_definitions/${name}.json`, diagnostics);
    }
    const heroAliasIndex = buildHeroAliasIndex(raw.heroDefinitions);
    if (diagnostics.legacyFields.length > 0) {
      const first = diagnostics.legacyFields[0];
      throw new Error(`Legacy field found in simulator config: ${first.field} at ${first.file}:${first.path}`);
    }
    return {
      troopStats: generateTroopStatsCatalogue(),
      heroGenerationStats: raw.heroGenerationStats,
      heroDefinitions: raw.heroDefinitions,
      heroAliasIndex,
      troopSkills: raw.troopSkills,
      diagnostics
    };
  }
  function scanLegacyFields(value, file, path, diagnostics) {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) {
      value.forEach((entry, index) => scanLegacyFields(entry, file, `${path}[${index}]`, diagnostics));
      return;
    }
    for (const [key, child] of Object.entries(value)) {
      if (isLegacyConfigField(key)) diagnostics.legacyFields.push({ file, path, field: key });
      scanLegacyFields(child, file, `${path}.${key}`, diagnostics);
    }
  }
  function isLegacyConfigField(key) {
    if (key === "legacy") return true;
    if (!key.startsWith("effect_")) return false;
    const suffix = key.slice("effect_".length);
    return suffix === "op" || suffix === "type";
  }
  function collectEffectDiagnostics(skillFile, file, diagnostics) {
    const effectDefinitions = /* @__PURE__ */ new Map();
    for (const skill of Object.values(skillFile.skills ?? {})) {
      for (const [effectId2, effect] of walkEffectDefinitions(skill.effects ?? {})) {
        const definitions = effectDefinitions.get(effectId2);
        const definition = { id: effectId2, ...effect };
        if (definitions) definitions.push(definition);
        else effectDefinitions.set(effectId2, [definition]);
      }
    }
    for (const [skillId, skill] of Object.entries(skillFile.skills ?? {})) {
      validateTriggerDefinition(skill.trigger, file, skillId);
      if (skill.trigger.type === "pre_battle") validatePreBattleSkill(skill, file, skillId);
      for (const [effectId2, effect, nested] of walkEffectDefinitionsWithDepth(skill.effects ?? {})) {
        const type = effect.type;
        const typeName = typeof type === "string" ? type : "(carrier)";
        diagnostics.effectTypes[typeName] = (diagnostics.effectTypes[typeName] ?? 0) + 1;
        if (!nested) validateDirectTurnEffectSelectors(skill.trigger, effect, file, skillId, effectId2);
        validateBattleStartEffectSelectors(skill.trigger, effect, file, skillId, effectId2);
        validateNativeEffectUnits(effect, file, skillId, effectId2);
        validateNativeEffectValue(effect, file, skillId, effectId2);
        validateAppliesToDamageKinds(effect, file, skillId, effectId2);
        validateRequiredEffect(effect, effectDefinitions, file, skillId, effectId2);
        validateEngagedWith(skill.trigger, effect, nested, file, skillId, effectId2);
        validateEffectValueFormula(skill.trigger, effect, file, skillId, effectId2);
        if (type === "attack_order") validateAttackOrderEffect(effect, file, skillId, effectId2);
        validateNativeEffectDuration(effect, file, skillId, effectId2);
        validateStaticBucketEffect(skill.trigger, effect, file, skillId, effectId2);
        if (type === "extra_skill_attack") validateExtraSkillAttackEffect(effect, file, skillId, effectId2);
        if (type === void 0) {
          if (!effect.trigger_effects || Object.keys(effect.trigger_effects).length === 0) {
            throw new Error(`type-less effect must define non-empty trigger_effects at ${file}:${skillId}.${effectId2}`);
          }
        } else if (typeof type !== "string" || !KNOWN_EFFECT_TYPES.has(type)) {
          diagnostics.unsupportedEffects.push({
            file,
            skillId,
            effectId: effectId2,
            type: String(type ?? ""),
            reason: "Effect type is not supported by the native simulator"
          });
        }
      }
    }
  }
  function validateAppliesToDamageKinds(effect, file, skillId, effectId2) {
    const legacy = effect;
    if (legacy.damage_kind !== void 0) {
      throw new Error(
        `effect damage_kind is ambiguous; use applies_to_damage_kinds for modifier eligibility or trigger_damage_jobs[].damage_kind for generated damage at ${file}:${skillId}.${effectId2}`
      );
    }
    if (legacy.applies_to_damage_kind !== void 0) {
      throw new Error(
        `applies_to_damage_kind was replaced by applies_to_damage_kinds at ${file}:${skillId}.${effectId2}`
      );
    }
    if (effect.applies_to_damage_kinds === void 0) return;
    const path = `${file}:${skillId}.${effectId2}.applies_to_damage_kinds`;
    if (!Array.isArray(effect.applies_to_damage_kinds) || effect.applies_to_damage_kinds.length === 0) {
      throw new Error(`applies_to_damage_kinds must be a non-empty array of "normal", "extra", and/or "skill" at ${path}`);
    }
    for (const kind of effect.applies_to_damage_kinds) {
      if (kind !== "normal" && kind !== "extra" && kind !== "skill") {
        throw new Error(`applies_to_damage_kinds must contain only "normal", "extra", and/or "skill" at ${path}`);
      }
    }
    if (new Set(effect.applies_to_damage_kinds).size !== effect.applies_to_damage_kinds.length) {
      throw new Error(`applies_to_damage_kinds must not contain duplicates at ${path}`);
    }
    const definition = effect.type === void 0 ? void 0 : dynamicBucketDefinition(effect.type);
    if (definition?.effectBucket !== true) {
      throw new Error(`applies_to_damage_kinds is only supported for runtime damage modifiers at ${path}`);
    }
  }
  function* walkEffectDefinitions(definitions) {
    for (const [id, effect] of Object.entries(definitions)) {
      yield [id, effect];
      if (effect.trigger_effects) yield* walkEffectDefinitions(effect.trigger_effects);
    }
  }
  function* walkEffectDefinitionsWithDepth(definitions, nested = false) {
    for (const [id, effect] of Object.entries(definitions)) {
      yield [id, effect, nested];
      if (effect.trigger_effects) yield* walkEffectDefinitionsWithDepth(effect.trigger_effects, true);
    }
  }
  function validateEngagedWith(trigger, effect, nested, file, skillId, effectId2) {
    if (effect.engaged_with === void 0) return;
    const path = `${file}:${skillId}.${effectId2}.engaged_with`;
    if (trigger.type !== "engagement" || nested) {
      throw new Error(`engaged_with is only supported on direct effects of engagement skills at ${path}`);
    }
    const units4 = effect.engaged_with;
    if (!Array.isArray(units4) || units4.length === 0 || !units4.every((unit) => unit === "infantry" || unit === "lancer" || unit === "marksman")) {
      throw new Error(`engaged_with must be a non-empty list of infantry, lancer or marksman at ${path}`);
    }
  }
  function validateRequiredEffect(effect, effectDefinitions, file, skillId, effectId2) {
    if (effect.requires_effect === void 0) return;
    const path = `${file}:${skillId}.${effectId2}.requires_effect`;
    if (typeof effect.requires_effect !== "string" || effect.requires_effect.trim().length === 0) {
      throw new Error(`requires_effect must name a non-empty effect ID at ${path}`);
    }
    if (effect.requires_effect === effectId2) {
      throw new Error(`effect cannot require itself at ${path}`);
    }
    if (effect.type === void 0 || dynamicBucketDefinition(effect.type)?.effectBucket !== true) {
      throw new Error(`requires_effect is only supported for runtime damage modifiers at ${path}`);
    }
    const required = effectDefinitions.get(effect.requires_effect) ?? [];
    if (required.length === 0) {
      throw new Error(`requires_effect references missing effect ${effect.requires_effect} at ${path}`);
    }
    if (required.length > 1) {
      throw new Error(`requires_effect references ambiguous effect ${effect.requires_effect} at ${path}`);
    }
    if (required[0].requires_effect !== void 0) {
      throw new Error(`requires_effect chains are not supported at ${path}`);
    }
    if (required[0].type === void 0 || dynamicBucketDefinition(required[0].type)?.effectBucket !== true) {
      throw new Error(`requires_effect must reference a runtime damage modifier at ${path}`);
    }
  }
  function validateDirectTurnEffectSelectors(trigger, effect, file, skillId, effectId2) {
    if (trigger.type !== "turn") return;
    for (const selector of [effect.units?.applies_to, effect.units?.applies_vs]) {
      if (!isUseRelativeUnitSelector(selector)) continue;
      throw new Error(`turn effect cannot use attack/use-relative selector ${JSON.stringify(selector)} at ${file}:${skillId}.${effectId2}`);
    }
  }
  function validateTriggerDefinition(trigger, file, skillId) {
    const legacyUnits = trigger.units;
    if (legacyUnits !== void 0) {
      throw new Error(`legacy trigger units filters are not supported at ${file}:${skillId}.trigger.units; use trigger.source and trigger.target`);
    }
    if (trigger.first !== void 0 && (!Number.isFinite(Number(trigger.first)) || Number(trigger.first) < 1)) {
      throw new Error(`trigger.first must be a positive number at ${file}:${skillId}.trigger.first`);
    }
    if (trigger.first !== void 0 && trigger.every === void 0) {
      throw new Error(`trigger.first requires trigger.every at ${file}:${skillId}.trigger`);
    }
    if (trigger.type === "turn" && (trigger.source !== void 0 || trigger.target !== void 0)) {
      throw new Error(`turn trigger cannot define source or target at ${file}:${skillId}.trigger; scope the effect instead`);
    }
  }
  function isTriggerRelativeUnitSelector(selector) {
    return selector === "trigger" || selector === "trigger.source" || selector === "target" || selector === "trigger.target";
  }
  function isUseRelativeUnitSelector(selector) {
    return isTriggerRelativeUnitSelector(selector) || selector === "parent.use.source" || selector === "parent.use.target";
  }
  function validateBattleStartEffectSelectors(trigger, effect, file, skillId, effectId2) {
    if (trigger.type !== "battle_start" && trigger.type !== "pre_battle") return;
    for (const field of ["applies_to", "applies_vs"]) {
      const selector = effect.units?.[field];
      if (!isTriggerRelativeUnitSelector(selector)) continue;
      throw new Error(
        `${trigger.type} effect cannot use trigger-relative units.${field} selector ${JSON.stringify(selector)} at ${file}:${skillId}.${effectId2}; use a concrete selector such as self.any`
      );
    }
  }
  function validatePreBattleSkill(skill, file, skillId) {
    const path = `${file}:${skillId}`;
    if (skill.trigger.probability !== void 0) {
      throw new Error(`pre_battle skill cannot define trigger probability at ${path}; pre_battle is chance-free by definition`);
    }
    for (const [effectId2, effect] of Object.entries(skill.effects ?? {})) {
      const type = String(effect.type ?? "");
      if (!isPassiveBucket(type)) {
        throw new Error(
          `pre_battle skill may only contain static passive-bucket effects; effect ${type} at ${path}.${effectId2} must use a runtime trigger such as battle_start`
        );
      }
    }
  }
  function validateNativeEffectUnits(effect, file, skillId, effectId2) {
    const path = `${file}:${skillId}.${effectId2}`;
    if (effect.units && "side" in effect.units) {
      throw new Error(`native effect units.side is not supported at ${path}; use relation-qualified applies_to selectors such as enemy.any or trigger.target`);
    }
    if (effect.units?.applies_vs !== "all") return;
    throw new Error(
      `native effect units.applies_vs cannot be "all" at ${path}; use "any" for an unrestricted usage gate or trigger_damage_jobs target selectors for multi-target damage`
    );
  }
  function validateStaticBucketEffect(trigger, effect, file, skillId, effectId2) {
    const definition = effect.type === void 0 ? void 0 : staticBucketDefinition(effect.type);
    if (!definition) return;
    const path = `${file}:${skillId}.${effectId2}`;
    if (effect.type === void 0 || !isPassiveBucket(effect.type)) {
      throw new Error(`effect type ${effect.type} targets an input-derived static bucket and cannot be defined by a skill at ${path}`);
    }
    if (trigger.type !== "pre_battle") {
      throw new Error(`effect targeting static bucket ${effect.type} must use a pre_battle trigger at ${path}`);
    }
    if (effect.value_evolution !== void 0) {
      throw new Error(`effect targeting static bucket ${effect.type} cannot define value_evolution at ${path}`);
    }
    if (effect.duration !== void 0) {
      throw new Error(`effect targeting static bucket ${effect.type} cannot define duration at ${path}`);
    }
    if (effect.same_effect_stacking === "max") {
      throw new Error(`effect targeting static bucket ${effect.type} cannot use max stacking at ${path}; passive effects are additive`);
    }
  }
  function validateNativeEffectValue(effect, file, skillId, effectId2) {
    const definition = effect.type === void 0 ? void 0 : dynamicBucketDefinition(effect.type) ?? staticBucketDefinition(effect.type);
    if (definition?.effectBucket !== true) return;
    const values = Array.isArray(effect.value) ? effect.value : [effect.value];
    for (const value of values) {
      if (value === void 0) continue;
      if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new Error(`native bucket effect ${effect.type} value must be a finite number at ${file}:${skillId}.${effectId2}`);
      }
      if (value < 0) {
        throw new Error(`negative native bucket effect ${effect.type} value is not supported at ${file}:${skillId}.${effectId2}; use positive magnitudes`);
      }
    }
  }
  function validateEffectValueFormula(trigger, effect, file, skillId, effectId2) {
    if (effect.value_formula === void 0) return;
    const path = `${file}:${skillId}.${effectId2}.value_formula`;
    if (trigger.type !== "attack") {
      throw new Error(`effect value_formula requires an attack trigger at ${path}`);
    }
    if (effect.value_evolution !== void 0) {
      throw new Error(`effect cannot combine value_formula with value_evolution at ${path}`);
    }
    if (effect.value === void 0) {
      throw new Error(`effect value_formula requires a numeric percentage coefficient in value at ${path}`);
    }
    const formula = effect.value_formula;
    if (!formula || typeof formula !== "object" || Array.isArray(formula)) {
      throw new Error(`effect value_formula must be an object at ${path}`);
    }
    const record = formula;
    for (const key of Object.keys(record)) {
      if (key !== "type" && key !== "source") throw new Error(`unknown value_formula key ${key} at ${path}`);
    }
    if (record.type !== "percent_of") {
      throw new Error(`effect value_formula type must be "percent_of" at ${path}`);
    }
    if (!(/* @__PURE__ */ new Set(["trigger.normal_kills", "trigger.skill_kills", "trigger.total_kills", "trigger.source_attack"])).has(String(record.source))) {
      throw new Error(`invalid value_formula source ${JSON.stringify(record.source)} at ${path}`);
    }
  }
  function validateAttackOrderEffect(effect, file, skillId, effectId2) {
    const path = `${file}:${skillId}.${effectId2}`;
    if (!Array.isArray(effect.value) || effect.value.length === 0) {
      throw new Error(`attack_order value must be a non-empty unit array at ${path}`);
    }
    for (const value of effect.value) {
      if (typeof value !== "string") {
        throw new Error(`attack_order value must contain only unit names at ${path}`);
      }
      try {
        normalizeUnitType(value);
      } catch {
        throw new Error(`attack_order value contains unsupported unit ${JSON.stringify(value)} at ${path}`);
      }
    }
  }
  function validateNativeEffectDuration(effect, file, skillId, effectId2) {
    if (effect.duration === void 0) return;
    const path = `${file}:${skillId}.${effectId2}.duration`;
    const duration = effect.duration;
    for (const key of Object.keys(duration)) {
      if (key !== "turns" && key !== "attacks") {
        throw new Error(`native effect duration key ${key} is not supported at ${path}; use turns and/or attacks`);
      }
    }
    for (const key of ["turns", "attacks"]) {
      const value = duration[key];
      if (value === void 0) continue;
      validateNativeEffectDurationAxis(value, `${path}.${key}`);
    }
  }
  function validateNativeEffectDurationAxis(value, path) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error(`native effect duration axis must be an object at ${path}`);
    }
    const axis = value;
    for (const key of Object.keys(axis)) {
      if (key !== "count" && key !== "delay") {
        throw new Error(`native effect duration axis key ${key} is not supported at ${path}; use count and/or delay`);
      }
    }
    if (axis.count === void 0 && axis.delay === void 0) {
      throw new Error(`native effect duration axis must define count or delay at ${path}`);
    }
    if (axis.count !== void 0) validateIntegerRange(axis.count, 1, `${path}.count`);
    if (axis.delay !== void 0) validateIntegerRange(axis.delay, 0, `${path}.delay`);
  }
  function validateIntegerRange(value, min, path) {
    if (typeof value !== "number" || !Number.isInteger(value) || value < min) {
      throw new Error(`native effect duration ${path} must be an integer >= ${min}`);
    }
  }
  function validateExtraSkillAttackEffect(effect, file, skillId, effectId2) {
    const path = `${file}:${skillId}.${effectId2}`;
    if (effect.same_effect_stacking !== void 0) {
      throw new Error(`extra_skill_attack does not support same_effect_stacking at ${path}; every applicable effect emits all configured damage jobs`);
    }
    if (!Array.isArray(effect.trigger_damage_jobs) || effect.trigger_damage_jobs.length === 0) {
      throw new Error(`extra_skill_attack requires non-empty trigger_damage_jobs at ${path}`);
    }
    effect.trigger_damage_jobs.forEach((job, index) => {
      validateTriggerDamageJobShape(job, path, index);
      validateTriggerDamageJobSelector(job.source, "source", path, index);
      validateTriggerDamageJobSelector(job.target, "target", path, index);
      if (job.target === "effect.applies_vs" && !isEffectAppliesVsConcrete(effect.units?.applies_vs)) {
        throw new Error(
          `trigger_damage_jobs target effect.applies_vs requires a concrete applies_vs, not ${JSON.stringify(effect.units?.applies_vs)}, at ${path}.trigger_damage_jobs[${index}]`
        );
      }
    });
  }
  function validateTriggerDamageJobShape(job, path, jobIndex) {
    if (!job || typeof job !== "object" || Array.isArray(job)) {
      throw new Error(`trigger_damage_jobs entry must be an object at ${path}.trigger_damage_jobs[${jobIndex}]`);
    }
    const allowedKeys = /* @__PURE__ */ new Set(["source", "target", "damage_kind"]);
    for (const key of Object.keys(job)) {
      if (!allowedKeys.has(key)) {
        throw new Error(`unknown trigger_damage_jobs key ${key} at ${path}.trigger_damage_jobs[${jobIndex}]`);
      }
    }
    const record = job;
    if (record.source === void 0) {
      throw new Error(`trigger_damage_jobs entry requires source at ${path}.trigger_damage_jobs[${jobIndex}]`);
    }
    if (record.target === void 0) {
      throw new Error(`trigger_damage_jobs entry requires target at ${path}.trigger_damage_jobs[${jobIndex}]`);
    }
    if (record.damage_kind !== void 0 && record.damage_kind !== "normal" && record.damage_kind !== "extra" && record.damage_kind !== "skill") {
      throw new Error(`trigger_damage_jobs damage_kind must be "normal", "extra", or "skill" at ${path}.trigger_damage_jobs[${jobIndex}]`);
    }
  }
  function validateTriggerDamageJobSelector(selector, role, path, jobIndex) {
    if (isAllowedTriggerDamageJobSelector(selector)) return;
    throw new Error(`invalid trigger_damage_jobs ${role} selector ${JSON.stringify(selector)} at ${path}.trigger_damage_jobs[${jobIndex}]`);
  }
  function isAllowedTriggerDamageJobSelector(selector) {
    const supported = /* @__PURE__ */ new Set(["use.source", "use.target", "parent.use.source", "parent.use.target", "effect.applies_to", "effect.applies_vs", "enemy.living", "self.living"]);
    if (typeof selector === "string") return supported.has(selector) || UNIT_TYPES.includes(selector);
    if (Array.isArray(selector)) return selector.length > 0 && selector.every((entry) => typeof entry === "string" && UNIT_TYPES.includes(entry));
    return false;
  }
  function isEffectAppliesVsConcrete(selector) {
    if (selector === "trigger.target" || selector === "target") return true;
    if (typeof selector === "string") return UNIT_TYPES.includes(selector);
    if (Array.isArray(selector)) return selector.length > 0 && selector.every((entry) => typeof entry === "string" && UNIT_TYPES.includes(entry));
    return false;
  }
  function buildHeroAliasIndex(heroDefinitions) {
    const index = {};
    for (const [key, definition] of Object.entries(heroDefinitions)) {
      addHeroAlias(index, key, key);
      if (definition.name) addHeroAlias(index, definition.name, key);
      for (const alias of definition.aliases ?? []) addHeroAlias(index, alias, key);
    }
    return index;
  }
  function addHeroAlias(index, alias, heroKey) {
    const normalized = normalizeHeroAlias(alias);
    if (!normalized) return;
    const existing = index[normalized];
    if (existing && existing !== heroKey) {
      throw new Error(`Duplicate hero alias ${normalized} resolves to both ${existing} and ${heroKey}`);
    }
    index[normalized] = heroKey;
  }
  function normalizeHeroAlias(name) {
    return name.toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  // analysis/upstream-wos-simulator/simulator/src/effects.ts
  var ACTIVATION_CACHE = /* @__PURE__ */ new WeakMap();
  var INTENT_SCOPED_VALUES = /* @__PURE__ */ new Set([
    "trigger.source",
    "trigger",
    "trigger.target",
    "target",
    "parent.use.source",
    "parent.use.target"
  ]);
  function oppositeSide(side) {
    return side === "attacker" ? "defender" : "attacker";
  }
  function skillMatchesTrigger(skill, triggerType, round, intent) {
    const trigger = skill.trigger;
    if (triggerType === "battle_start" && trigger.type !== "battle_start") return false;
    if (triggerType === "round_start" && trigger.type !== "turn") return false;
    if (triggerType === "attack_declared" && trigger.type !== "attack") return false;
    if (trigger.every && triggerType === "round_start" && !crossedFrequency(round - 1, round, trigger.every, trigger.first)) return false;
    if (trigger.every && triggerType === "attack_declared" && intent && !crossedFrequency(intent.previousAttackCount, intent.projectedAttackCount, trigger.every, trigger.first)) return false;
    if (!intent) return true;
    const selectors = compiledTriggerForSkill(skill);
    return triggerScopeMatches(selectors.source, intent.dealerSide, intent.dealerUnit) && triggerScopeMatches(selectors.target, intent.takerSide, intent.takerUnit);
  }
  function compiledTriggerForSkill(skill) {
    const cached = skill.compiledTrigger;
    if (cached && cached.definition === skill.trigger && cached.side === skill.side && cached.level === skill.level) return cached;
    const compiled = {
      definition: skill.trigger,
      side: skill.side,
      level: skill.level,
      source: compileTriggerScope(skill, skill.trigger.source, "self"),
      target: compileTriggerScope(skill, skill.trigger.target, "enemy"),
      probabilityPct: resolvedProbabilityPct(skill)
    };
    skill.compiledTrigger = compiled;
    return compiled;
  }
  function compileTriggerScope(skill, value, defaultRelation) {
    const selector = parseTriggerSelector(value, defaultRelation);
    return {
      side: sideForTriggerRelation(skill.side, selector.relation),
      units: selector.units ? unitMask(selector.units) : ALL_UNIT_MASK
    };
  }
  function resolvedProbabilityPct(skill) {
    const probability = skill.trigger.probability;
    const value = Array.isArray(probability) ? Number(probability[Math.max(0, Math.min(probability.length - 1, skill.level - 1))]) : Number(probability ?? 100);
    return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
  }
  function chancePasses(skill, rng) {
    const value = compiledTriggerForSkill(skill).probabilityPct;
    if (value <= 0) return false;
    if (value >= 100) return true;
    return rng() < value / 100;
  }
  function createSeededRng(seed = "simulator-default") {
    let state = hashSeed(String(seed));
    return () => {
      state = Math.imul(state, 1664525) + 1013904223 >>> 0;
      return state / 4294967296;
    };
  }
  function crossedFrequency(previous, current, frequency, first = frequency) {
    if (current < first) return false;
    if (previous < first) return true;
    return Math.floor((previous - first) / frequency) < Math.floor((current - first) / frequency);
  }
  function compiledActivation(skill, intent) {
    const cached = ACTIVATION_CACHE.get(intent);
    if (cached) return cached;
    const units4 = intent.units ?? {};
    const ownerSide = skill.side;
    const staticAppliesTo = resolveUnitScope(units4.applies_to, ownerSide, "applies_to", void 0, ownerSide);
    const staticAppliesVs = resolveUnitScope(units4.applies_vs, oppositeSide(staticAppliesTo.side), "applies_vs", void 0, ownerSide);
    const effectKind = kindForIntent(intent);
    const duration = normalizeDuration(intent.duration, effectKind);
    if (effectKind === "extra_attack" && (!intent.trigger_damage_jobs || intent.trigger_damage_jobs.length === 0)) {
      throw new Error(`${intent.type} effect ${intent.id} requires at least one trigger_damage_jobs entry`);
    }
    const evolution = intent.value_evolution;
    const compiled = {
      source: {
        kind: skill.sourceKind,
        side: skill.side,
        heroName: skill.heroName,
        heroInstanceId: skill.heroInstanceId,
        troopType: skill.troopType,
        skillId: skill.id,
        skillName: skill.name,
        effectId: intent.id
      },
      sourceSkill: skill,
      ownerSide,
      kind: effectKind,
      initialValue: finiteNumberOrZero(intent.value),
      getCurrentValue: evolution ? evolvingActiveEffectValue : constantActiveEffectValue,
      valueEvolution: evolution ? { type: evolution.type, step: evolution.step, amount: finiteNumberOrZero(evolution.value) } : void 0,
      triggerDamageJobs: effectKind === "extra_attack" ? intent.trigger_damage_jobs : void 0,
      attackOrder: effectKind === "battle_order" && Array.isArray(intent.value) ? intent.value.map((value) => normalizeUnitType(String(value))) : void 0,
      duration,
      turnDelay: Math.max(0, duration.turns?.delay ?? 0),
      attackDelay: duration.attacks?.delay ?? 0,
      sameEffectStacking: normalizeSameEffectStacking(intent.same_effect_stacking),
      staticAppliesTo,
      staticAppliesVs,
      intentScoped: typeof units4.applies_to === "string" && INTENT_SCOPED_VALUES.has(units4.applies_to) || typeof units4.applies_vs === "string" && INTENT_SCOPED_VALUES.has(units4.applies_vs)
    };
    ACTIVATION_CACHE.set(intent, compiled);
    return compiled;
  }
  function activateEffect(skill, intent, round, attackIntent, resolvedValue) {
    const compiled = compiledActivation(skill, intent);
    let appliesTo = compiled.staticAppliesTo;
    let appliesVs = compiled.staticAppliesVs;
    if (compiled.intentScoped && attackIntent) {
      const units4 = intent.units ?? {};
      appliesTo = resolveUnitScope(units4.applies_to, compiled.ownerSide, "applies_to", attackIntent, compiled.ownerSide);
      appliesVs = resolveUnitScope(units4.applies_vs, oppositeSide(appliesTo.side), "applies_vs", attackIntent, compiled.ownerSide);
    }
    const effect = {
      expired: false,
      source: compiled.source,
      sourceSkill: compiled.sourceSkill,
      intent,
      ownerSide: compiled.ownerSide,
      kind: compiled.kind,
      bucketIndex: -1,
      initialValue: resolvedValue ?? compiled.initialValue,
      getCurrentValue: compiled.getCurrentValue,
      appliesTo,
      appliesVs,
      triggerDamageJobs: compiled.triggerDamageJobs,
      attackOrder: compiled.attackOrder,
      createdRound: round,
      startRound: Math.max(1, round + compiled.turnDelay),
      duration: compiled.duration,
      remainingAttackDelay: compiled.attackDelay,
      uses: 0,
      sameEffectStacking: compiled.sameEffectStacking,
      triggerEffects: intent.triggerEffects,
      effectGroup: intent.effectGroupsByScopeKey?.[resolvedEffectScopeKey(appliesTo, appliesVs)],
      effectGroupPosition: void 0
    };
    if (!compiled.valueEvolution) return effect;
    return { ...effect, valueEvolution: compiled.valueEvolution };
  }
  function resolvedEffectScopeKey(appliesTo, appliesVs) {
    return ((sideIndex(appliesTo.side) * 8 + appliesTo.units) * 2 + sideIndex(appliesVs.side)) * 8 + appliesVs.units;
  }
  function sideIndex(side) {
    return side === "attacker" ? 0 : 1;
  }
  function sourceLabel(effect) {
    return [effect.source.heroName ?? effect.source.troopType ?? effect.source.kind, effect.source.skillId, effect.source.effectId].filter(Boolean).join("/");
  }
  function hasAttackDurationConstraint(effect) {
    return effect.duration.attacks !== void 0;
  }
  function effectAttackUseLimit(effect) {
    const count = effect.duration.attacks?.count;
    return count === void 0 ? void 0 : Math.max(1, count);
  }
  function effectRoundWindow(effect) {
    const turns = effect.duration.turns;
    if (!turns) return void 0;
    return {
      activationRound: effect.startRound,
      ...turns.count === void 0 ? {} : { expirationRound: effect.startRound + Math.max(1, turns.count) }
    };
  }
  function isEffectAttackReady(effect) {
    return effect.remainingAttackDelay <= 0;
  }
  function advanceEffectAttackDelay(effect) {
    const remaining = effect.remainingAttackDelay;
    if (remaining <= 0) return true;
    effect.remainingAttackDelay = remaining - 1;
    return false;
  }
  function constantActiveEffectValue(_round) {
    return this.initialValue;
  }
  function evolvingActiveEffectValue(round) {
    const firstActiveRound = Math.max(1, this.startRound);
    const evolution = this.valueEvolution;
    const stepCount = evolution.step === "attack" ? this.uses : evolution.step === "round" || evolution.step === "turn" ? Math.max(0, round - firstActiveRound) : 0;
    if (stepCount <= 0) return this.initialValue;
    if (evolution.type === "pct_decay") {
      const factor = Math.max(0, 1 - evolution.amount / 100);
      return this.initialValue * factor ** stepCount;
    }
    if (evolution.type === "fixed_decay") return Math.max(0, this.initialValue - stepCount * evolution.amount);
    return this.initialValue;
  }
  function finiteNumberOrZero(value) {
    return typeof value === "number" && Number.isFinite(value) ? value : 0;
  }
  function parseTriggerSelector(value, defaultRelation) {
    if (typeof value === "string") {
      const [maybeRelation, maybeUnit, ...extra] = value.split(".");
      if (extra.length === 0 && (maybeRelation === "self" || maybeRelation === "enemy")) {
        if (maybeUnit === void 0 || maybeUnit === "any" || maybeUnit === "all") return { relation: maybeRelation };
        return { relation: maybeRelation, units: [normalizeUnitType(maybeUnit)] };
      }
      if (value === "any" || value === "all") return { relation: defaultRelation };
    }
    return { relation: defaultRelation, units: normalizeUnitList(value) };
  }
  function sideForTriggerRelation(skillSide, relation) {
    return relation === "self" ? skillSide : oppositeSide(skillSide);
  }
  function triggerScopeMatches(scope, actualSide, actualUnit) {
    return scope.side === actualSide && unitMaskHas(scope.units, actualUnit);
  }
  function normalizeEngagementType(value) {
    if (typeof value !== "string") return void 0;
    const normalized = value.trim().toLowerCase();
    return normalized ? normalized : void 0;
  }
  function resolveUnitScope(value, defaultSide, role, attackIntent, ownerSide) {
    if (role === "applies_vs" && value === "all") {
      throw new Error('effect units.applies_vs cannot be "all"; use "any" for an unrestricted usage gate');
    }
    if ((value === "trigger.source" || value === "trigger" || value === "parent.use.source") && attackIntent) {
      return { side: attackIntent.dealerSide, units: unitMask(attackIntent.dealerUnit) };
    }
    if ((value === "trigger.target" || value === "target" || value === "parent.use.target") && attackIntent) {
      return { side: attackIntent.takerSide, units: unitMask(attackIntent.takerUnit) };
    }
    if (ownerSide && isRelationQualifiedSelector(value)) {
      const selector = parseTriggerSelector(value, "self");
      const side = sideForTriggerRelation(ownerSide, selector.relation);
      return { side, units: selector.units ? unitMask(selector.units) : ALL_UNIT_MASK };
    }
    const list = normalizeUnitList(value);
    return { side: defaultSide, units: list ? unitMask(list) : ALL_UNIT_MASK };
  }
  function normalizeUnitList(value) {
    if (Array.isArray(value)) return value.map((entry) => normalizeUnitType(String(entry)));
    if (typeof value === "string" && !["any", "target", "all", "trigger", "trigger.source", "trigger.target", "parent.use.source", "parent.use.target", "friendly"].includes(value)) return [normalizeUnitType(value)];
    return void 0;
  }
  function isRelationQualifiedSelector(value) {
    return typeof value === "string" && (value === "self" || value === "enemy" || value.startsWith("self.") || value.startsWith("enemy."));
  }
  function kindForIntent(intent) {
    if (intent.type === void 0) return "carrier";
    if (intent.type === "active.hero.shield" || intent.type === "active.troop.shield") return "shield";
    if (intent.type === "extra_skill_attack") return "extra_attack";
    if (intent.type === "dodge" || intent.type === "no_attack") return "control";
    if (intent.type === "attack_order") return "battle_order";
    return "modifier";
  }
  function normalizeDuration(duration, effectKind) {
    if (duration === void 0) {
      return effectKind === "extra_attack" ? { turns: { count: 1 }, attacks: { count: 1 } } : {};
    }
    return {
      ...duration.turns ? { turns: normalizeDurationAxis(duration.turns) } : {},
      ...duration.attacks ? { attacks: normalizeDurationAxis(duration.attacks) } : {}
    };
  }
  function normalizeDurationAxis(value) {
    return {
      ...value.count === void 0 ? {} : { count: Number(value.count) },
      ...value.delay === void 0 ? {} : { delay: Number(value.delay) }
    };
  }
  function normalizeSameEffectStacking(value) {
    return value === "max" ? "max" : "add";
  }
  function hashSeed(seed) {
    let hash = 2166136261;
    for (let index = 0; index < seed.length; index += 1) {
      hash ^= seed.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  // analysis/upstream-wos-simulator/simulator/src/effectIndex.ts
  var DAMAGE_KINDS = ["normal", "skill", "extra"];
  var DAMAGE_JOB_SHAPE_SLOTS = DAMAGE_KINDS.length * 2 * 3 * 2 * 3;
  function createEffectIndex(effectGroups = [], damageGroupsByJobShape = Array.from({ length: DAMAGE_JOB_SHAPE_SLOTS }, () => [])) {
    return {
      damageGroupsByJobShape,
      effectGroups,
      liveEffectsByGroup: effectGroups.map(() => []),
      shields: [],
      controls: [],
      extraAttacks: [],
      battleOrder: [],
      carriers: []
    };
  }
  function indexEffect(index, effect) {
    if (effect.kind === "control") {
      index.controls.push(effect);
      return;
    }
    if (effect.kind === "extra_attack") {
      index.extraAttacks.push(effect);
      return;
    }
    if (effect.kind === "battle_order") {
      index.battleOrder.push(effect);
      return;
    }
    if (effect.kind === "carrier") {
      index.carriers.push(effect);
      return;
    }
    const group = effect.effectGroup;
    if (!group) throw new Error(`Runtime modifier ${effect.intent.id} has no prepared effect group`);
    const live = index.liveEffectsByGroup[group.ordinal];
    effect.effectGroupPosition = live.length;
    live.push(effect);
    effect.bucketIndex = group.bucketIndex;
    if (effect.kind === "shield") {
      let position = index.shields.length;
      index.shields.push(effect);
      while (position > 0 && index.shields[position - 1].effectGroup.ordinal > group.ordinal) {
        index.shields[position] = index.shields[position - 1];
        position -= 1;
      }
      index.shields[position] = effect;
    }
  }
  function isRuntimeIndexableEffect(effect) {
    if (effect.kind === "control" || effect.kind === "extra_attack" || effect.kind === "battle_order" || effect.kind === "carrier") return true;
    return effect.intent.type !== void 0 && dynamicBucketDefinition(effect.intent.type)?.effectBucket === true;
  }
  function expireEffectIndex(index, effect) {
    effect.expired = true;
    if (effect.kind === "control") removeStable(index.controls, effect);
    else if (effect.kind === "extra_attack") removeStable(index.extraAttacks, effect);
    else if (effect.kind === "battle_order") removeStable(index.battleOrder, effect);
    else if (effect.kind === "carrier") removeStable(index.carriers, effect);
    else if (effect.kind === "shield") removeStable(index.shields, effect);
    removeEffectGroupEntry(index, effect);
  }
  function shieldEffectApplies(effect, job) {
    return effect.appliesTo.side === job.takerSide && unitMaskHas(effect.appliesTo.units, job.takerUnit) && effect.appliesVs.side === job.dealerSide && unitMaskHas(effect.appliesVs.units, job.dealerUnit) && (effect.intent.applies_to_damage_kinds === void 0 || effect.intent.applies_to_damage_kinds.includes(job.kind));
  }
  function damageJobSlot(job) {
    return damageJobShapeSlot(job.kind, job.dealerSide, job.dealerUnit, job.takerSide, job.takerUnit);
  }
  function damageJobShapeSlot(jobKind, dealerSide, dealerUnit, takerSide, takerUnit) {
    return (((kindIndex(jobKind) * 2 + sideIndex2(dealerSide)) * 3 + unitIndex(dealerUnit)) * 2 + sideIndex2(takerSide)) * 3 + unitIndex(takerUnit);
  }
  var JOB_SHAPE_CACHE = /* @__PURE__ */ new Map();
  function damageBucketIndex(bucket) {
    return DYNAMIC_BUCKET_INDEX[bucket];
  }
  function damageShapeSlotsForEffect(effect, bucketOverride) {
    const runtimeDefinition = bucketOverride === void 0 && effect.intent.type !== void 0 ? dynamicBucketDefinition(effect.intent.type) : void 0;
    if (!bucketOverride && runtimeDefinition?.effectBucket !== true) {
      return EMPTY_JOB_SHAPE_SLOTS;
    }
    const bucket = bucketOverride ?? runtimeDefinition?.name;
    if (!bucket) return EMPTY_JOB_SHAPE_SLOTS;
    const damageKindMask = kindMask(effect.intent.applies_to_damage_kinds ?? DAMAGE_KINDS);
    const key = ((((DYNAMIC_BUCKET_INDEX[bucket] * 2 + sideIndex2(effect.appliesTo.side)) * 8 + (effect.appliesTo.units & 7)) * 2 + sideIndex2(effect.appliesVs.side)) * 8 + (effect.appliesVs.units & 7)) * 8 + damageKindMask;
    const cached = JOB_SHAPE_CACHE.get(key);
    if (cached) return cached;
    const slots = buildShapeSlots(effect, bucket);
    JOB_SHAPE_CACHE.set(key, slots);
    return slots;
  }
  var EMPTY_JOB_SHAPE_SLOTS = new Uint8Array();
  function buildShapeSlots(effect, bucket) {
    const definition = dynamicBucketDefinition(bucket);
    const slots = [];
    const jobKinds = effect.intent.applies_to_damage_kinds ?? DAMAGE_KINDS;
    for (const jobKind of jobKinds) {
      for (const appliesToUnit of unitsFromMask(effect.appliesTo.units)) {
        for (const appliesVsUnit of unitsFromMask(effect.appliesVs.units)) {
          slots.push(
            definition.jobSide === "dealer" ? damageJobShapeSlot(jobKind, effect.appliesTo.side, appliesToUnit, effect.appliesVs.side, appliesVsUnit) : damageJobShapeSlot(jobKind, effect.appliesVs.side, appliesVsUnit, effect.appliesTo.side, appliesToUnit)
          );
        }
      }
    }
    return Uint8Array.from(slots);
  }
  function kindIndex(kind) {
    return kind === "normal" ? 0 : kind === "skill" ? 1 : 2;
  }
  function kindMask(kinds) {
    return kinds.reduce((mask, kind) => mask | 1 << kindIndex(kind), 0);
  }
  function sideIndex2(side) {
    return side === "attacker" ? 0 : 1;
  }
  function unitIndex(unit) {
    if (unit === "infantry") return 0;
    if (unit === "lancer") return 1;
    return 2;
  }
  function removeStable(effects, effect) {
    const index = effects.indexOf(effect);
    if (index >= 0) effects.splice(index, 1);
  }
  function removeEffectGroupEntry(index, effect) {
    const group = effect.effectGroup;
    const position = effect.effectGroupPosition;
    if (!group || position === void 0) return;
    const live = index.liveEffectsByGroup[group.ordinal];
    const lastPosition = live.length - 1;
    const moved = live[lastPosition];
    if (position !== lastPosition) {
      live[position] = moved;
      moved.effectGroupPosition = position;
    }
    live.pop();
    effect.effectGroup = void 0;
    effect.effectGroupPosition = void 0;
  }

  // analysis/upstream-wos-simulator/simulator/src/damage.ts
  var DYNAMIC_FACTOR_TERMS = compileDamageTerms(DYNAMIC_BUCKETS);
  var STATIC_FACTOR_TERMS = compileDamageTerms(STATIC_BUCKETS);
  var DYNAMIC_EXPRESSION = compileDamageExpression(DYNAMIC_FACTOR_TERMS, {});
  var STATIC_EXPRESSIONS = {
    dealer: compileDamageExpression(STATIC_FACTOR_TERMS, { jobSide: "dealer" }),
    taker: compileDamageExpression(STATIC_FACTOR_TERMS, { jobSide: "taker" })
  };
  var EVALUATED_EXPRESSION = {
    numeratorSlots: Int32Array.of(0),
    denominatorSlots: new Int32Array(),
    postSubtractSlots: new Int32Array()
  };
  var BUCKET_UPDATE_BY_INDEX = compileBucketUpdates(DYNAMIC_BUCKETS);
  var STATIC_BUCKET_UPDATE_BY_INDEX = compileBucketUpdates(STATIC_BUCKETS);
  var DYNAMIC_NEUTRAL_VALUES = Float64Array.from(DYNAMIC_BUCKETS.map(({ update }) => bucketNeutralValue(update)));
  var STATIC_NEUTRAL_VALUES = Float64Array.from(STATIC_BUCKETS.map(({ update }) => bucketNeutralValue(update)));
  var DAMAGE_SCALE_BUCKET = createEvaluatedDamageBucket(1 / 100);
  var CEILING_EPSILON = 1e-10;
  function minInitialArmy(fighters) {
    return Math.max(
      1,
      Math.min(
        totalTroops(fighters.attacker.initialTroops),
        totalTroops(fighters.defender.initialTroops)
      )
    );
  }
  function generateDamageJob(job, fighters, options) {
    if (!options?.effectIndex) throw new Error("generateDamageJob requires an effectIndex");
    if (!options.recorder) throw new Error("generateDamageJob requires a recorder");
    if (!options.staticDamageProfile) throw new Error("generateDamageJob requires a staticDamageProfile");
    const recording = options.recorder.startDamageJob();
    const buckets = options.scratch ? resetDamageScratch(options.scratch) : createNumericDamageBuckets();
    const usedEffects = options.usedEffects ?? [];
    const armyTerm = populateDamageBuckets(job, fighters, options, buckets, recording, usedEffects, options.primaryUsedEffects ?? usedEffects);
    const generated = buckets.generated ??= {
      factors: buckets.factors,
      recording,
      armyTerm,
      damageBeforeOffsets: 0,
      healthFactor: 1
    };
    generated.recording = recording;
    generated.armyTerm = armyTerm;
    generated.damageBeforeOffsets = evaluateDamageExpressionForJob(job, buckets, options.staticDamageProfile);
    generated.healthFactor = buckets.factors[DYNAMIC_BUCKET_INDEX["active.hero.health.up"]] * buckets.factors[DYNAMIC_BUCKET_INDEX["active.troop.health.up"]] / buckets.factors[DYNAMIC_BUCKET_INDEX["active.hero.health.down"]] / buckets.factors[DYNAMIC_BUCKET_INDEX["active.troop.health.down"]];
    return generated;
  }
  function detachGeneratedDamage(generated) {
    return {
      ...generated,
      factors: generated.recording.needsFactors && generated.factors ? new Float64Array(generated.factors) : void 0
    };
  }
  function deliverDamageJob(job, generated, options) {
    const { recording, armyTerm, damageBeforeOffsets, healthFactor } = generated;
    const buckets = options.scratch ?? createNumericDamageBuckets();
    if (generated.factors !== buckets.factors) {
      resetDamageScratch(buckets);
      if (generated.factors) buckets.factors.set(generated.factors);
    }
    const usedEffects = options.usedEffects ?? [];
    const primaryUsedEffects = options.primaryUsedEffects ?? usedEffects;
    const offsetDamage = applyShields(job, options.effectIndex, buckets, recording, damageBeforeOffsets, healthFactor, usedEffects, primaryUsedEffects);
    const rawDamage = Math.max(0, damageBeforeOffsets - offsetDamage);
    const takerTroops = job.roundStartTroops[job.takerSide][job.takerUnit] ?? 0;
    const kills = options.capToTakerTroops === false ? rawDamage : Math.min(takerTroops, rawDamage);
    return recording.finish({ job, factors: buckets.factors, armyTerm, damageBeforeOffsets, offsetDamage, rawDamage, kills });
  }
  function populateDamageBuckets(job, fighters, options, buckets, recording, usedEffects, primaryUsedEffects) {
    const dealerTroops = ceilIgnoringFloatResidue(
      Math.max(0, job.roundStartTroops[job.dealerSide][job.dealerUnit] ?? 0)
    );
    const initialArmy = options.minInitialArmy ?? minInitialArmy(fighters);
    const armyTerm = Math.sqrt(dealerTroops) * Math.sqrt(initialArmy);
    applyDynamicDamageBucketValue(buckets, "troops.count", armyTerm);
    applyDynamicDamageBucketValue(buckets, "source.multiplier", job.sourceMultiplier ?? 1);
    const jobSlot = damageJobSlot(job);
    const groups = options.effectIndex.damageGroupsByJobShape[jobSlot];
    const inherited = options.inheritedNextHit;
    applyBucketEffects(
      inherited ? groups.filter((group) => !group.nextHit) : groups,
      options.effectIndex.liveEffectsByGroup,
      job.round,
      jobSlot,
      buckets,
      recording,
      usedEffects,
      primaryUsedEffects
    );
    if (inherited) {
      for (const { effect, bucketIndex, value } of inherited) {
        applyBucketValue(buckets.factors, bucketIndex, value, BUCKET_UPDATE_BY_INDEX);
        recording.recordEffect(effect, value);
      }
    }
    return armyTerm;
  }
  function appliedNextHitModifiers(usedEffects, round) {
    const applied = [];
    const maxByGroup = /* @__PURE__ */ new Map();
    for (const effect of usedEffects) {
      const group = effect.effectGroup;
      if (!group?.nextHit) continue;
      const modifier = { effect, bucketIndex: group.bucketIndex, value: effect.getCurrentValue(round) };
      if (group.sameEffectStacking !== "max") {
        applied.push(modifier);
        continue;
      }
      const previous = maxByGroup.get(group);
      if (!previous || modifier.value > previous.value) maxByGroup.set(group, modifier);
    }
    return [...applied, ...maxByGroup.values()];
  }
  function applyBucketEffects(groups, liveEffectsByGroup, round, jobSlot, buckets, recording, usedEffects, primaryUsedEffects) {
    for (const group of groups) {
      applyEffectGroup(group, liveEffectsByGroup, round, jobSlot, buckets, recording, usedEffects, primaryUsedEffects);
    }
  }
  function applyEffectGroup(group, liveEffectsByGroup, round, jobSlot, buckets, recording, usedEffects, primaryUsedEffects) {
    const dependency = group.requiredGroupOrdinalsByJobShape;
    if (dependency && !requiredEffectIsApplicable(dependency, liveEffectsByGroup, round, jobSlot)) return;
    const effects = liveEffectsByGroup[group.ordinal];
    if (effects.length === 0) return;
    if (group.sameEffectStacking !== "max") {
      for (const effect of effects) {
        if (!advanceEffectAttackDelay(effect)) continue;
        applyBucketEffect(effect, round, buckets, recording, usedEffects, primaryUsedEffects);
      }
      return;
    }
    if (effects.length === 1) {
      const effect = effects[0];
      if (advanceEffectAttackDelay(effect)) {
        applyBucketEffect(effect, round, buckets, recording, usedEffects, primaryUsedEffects);
      }
      return;
    }
    let selected;
    let selectedValue = Number.NEGATIVE_INFINITY;
    const eligible = [];
    for (const effect of effects) {
      if (!advanceEffectAttackDelay(effect)) continue;
      eligible.push(effect);
      const appliedValue = effect.getCurrentValue(round);
      if (!selected || appliedValue > selectedValue) {
        selected = effect;
        selectedValue = appliedValue;
      }
    }
    if (selected) {
      applyBucketEffectGroup(selected, eligible, selectedValue, buckets, recording, usedEffects, primaryUsedEffects);
    }
  }
  function applyShields(job, index, buckets, recording, damage, healthFactor, usedEffects, primaryUsedEffects) {
    if (index.shields.length === 0) return 0;
    const jobSlot = damageJobSlot(job);
    let previousGroup;
    for (const shield of index.shields) {
      const group = shield.effectGroup;
      if (group === previousGroup) continue;
      previousGroup = group;
      if (isTurnShield(shield) || !shieldEffectApplies(shield, job)) continue;
      applyEffectGroup(group, index.liveEffectsByGroup, job.round, jobSlot, buckets, recording, usedEffects, primaryUsedEffects);
    }
    let offsetDamage = sumSlots(buckets.factors, DYNAMIC_EXPRESSION.postSubtractSlots);
    previousGroup = void 0;
    for (const shield of index.shields) {
      const group = shield.effectGroup;
      if (group === previousGroup) continue;
      previousGroup = group;
      if (!isTurnShield(shield) || !shieldEffectApplies(shield, job)) continue;
      buckets.turnShield = void 0;
      buckets.turnShieldGroup = void 0;
      if (group.sameEffectStacking === "max") {
        applyEffectGroup(group, index.liveEffectsByGroup, job.round, jobSlot, buckets, recording, usedEffects, primaryUsedEffects);
        offsetDamage += applyTurnShield(buckets, job.round, Math.max(0, damage - offsetDamage), healthFactor, recording, usedEffects, primaryUsedEffects);
      } else {
        const dependency = group.requiredGroupOrdinalsByJobShape;
        if (dependency && !requiredEffectIsApplicable(dependency, index.liveEffectsByGroup, job.round, jobSlot)) continue;
        for (const effect of index.liveEffectsByGroup[group.ordinal]) {
          if (!advanceEffectAttackDelay(effect)) continue;
          buckets.turnShield = effect;
          offsetDamage += applyTurnShield(buckets, job.round, Math.max(0, damage - offsetDamage), healthFactor, recording, usedEffects, primaryUsedEffects);
        }
      }
    }
    return offsetDamage;
  }
  function requiredEffectIsApplicable(dependency, liveEffectsByGroup, round, jobSlot) {
    const requiredOrdinals = dependency[jobSlot];
    if (!requiredOrdinals) return false;
    for (const ordinal of requiredOrdinals) {
      for (const effect of liveEffectsByGroup[ordinal]) {
        if (isEffectAttackReady(effect) && effect.getCurrentValue(round) !== 0) return true;
      }
    }
    return false;
  }
  function applySelectedBucket(selected, appliedValue, buckets, recording) {
    const bucketIndex = selected.bucketIndex;
    applyBucketValue(buckets.factors, bucketIndex, appliedValue, BUCKET_UPDATE_BY_INDEX);
    recording.recordEffect(selected, appliedValue);
    return appliedValue;
  }
  function applyBucketEffect(effect, round, buckets, recording, usedEffects, primaryUsedEffects) {
    if (isTurnShield(effect)) {
      buckets.turnShield = effect;
      return;
    }
    const appliedValue = applySelectedBucket(
      effect,
      effect.getCurrentValue(round),
      buckets,
      recording
    );
    if (appliedValue !== 0) {
      usedEffects.push(effect);
      if (primaryUsedEffects !== usedEffects && effect.triggerEffects?.length) primaryUsedEffects.push(effect);
    } else {
      recording.recordRejected(effect, "same_effect_max_superseded");
    }
  }
  function applyBucketEffectGroup(selected, effects, selectedValue, buckets, recording, usedEffects, primaryUsedEffects) {
    if (isTurnShield(selected)) {
      buckets.turnShield = selected;
      buckets.turnShieldGroup = effects;
      return;
    }
    const appliedValue = applySelectedBucket(selected, selectedValue, buckets, recording);
    if (appliedValue !== 0) {
      if (primaryUsedEffects !== usedEffects && selected.triggerEffects?.length) primaryUsedEffects.push(selected);
      for (const effect of effects) {
        usedEffects.push(effect);
        if (effect !== selected) recording.recordRejected(effect, "same_effect_max_suppressed");
      }
    } else {
      for (const effect of effects) recording.recordRejected(effect, "same_effect_max_superseded");
    }
  }
  function isTurnShield(effect) {
    return effect.kind === "shield" && effect.duration.turns !== void 0;
  }
  function applyTurnShield(buckets, round, damage, generatedHealthFactor, recording, usedEffects, primaryUsedEffects) {
    const selected = buckets.turnShield;
    if (!selected || damage <= 0) return 0;
    const healthFactor = selected.intent.value_formula?.source === "trigger.source_attack" ? generatedHealthFactor : 1;
    const budgetUsed = Math.min(selected.getCurrentValue(round), damage * healthFactor);
    const appliedValue = Math.min(damage, budgetUsed / healthFactor);
    if (appliedValue <= 0) return 0;
    applySelectedBucket(selected, appliedValue, buckets, recording);
    const group = buckets.turnShieldGroup;
    if (!group) {
      selected.initialValue = Math.max(0, selected.initialValue - budgetUsed);
      usedEffects.push(selected);
      if (primaryUsedEffects !== usedEffects && selected.triggerEffects?.length) primaryUsedEffects.push(selected);
      return appliedValue;
    }
    for (const effect of group) {
      effect.initialValue = Math.max(0, effect.initialValue - budgetUsed);
      usedEffects.push(effect);
      if (effect !== selected) recording.recordRejected(effect, "same_effect_max_suppressed");
    }
    if (primaryUsedEffects !== usedEffects && selected.triggerEffects?.length) primaryUsedEffects.push(selected);
    return appliedValue;
  }
  function ceilIgnoringFloatResidue(value) {
    if (value === 0) return 0;
    return Math.ceil(value - CEILING_EPSILON);
  }
  function compileDamageTerms(definitions) {
    return definitions.map((definition, bucket) => ({
      bucket,
      jobSide: definition.jobSide,
      placement: definition.placement
    }));
  }
  function compileDamageExpression(terms, selection) {
    const selected = terms.filter((term) => selection.jobSide === void 0 || term.jobSide === selection.jobSide);
    return {
      numeratorSlots: Int32Array.from(selected.filter((term) => term.placement === "numerator").map((term) => term.bucket)),
      denominatorSlots: Int32Array.from(selected.filter((term) => term.placement === "denominator").map((term) => term.bucket)),
      postSubtractSlots: Int32Array.from(selected.filter((term) => term.placement === "post_subtract").map((term) => term.bucket))
    };
  }
  function compileBucketUpdates(definitions) {
    return Uint8Array.from(
      definitions.map(({ update }) => update === "assign_factor" ? 0 : update === "multiply_pct_factor" ? 1 : update === "add_pct_factor" ? 2 : 3)
    );
  }
  function applyBucketValue(factors, bucket, value, updates) {
    const update = updates[bucket];
    if (update === 0) factors[bucket] = rawBucketFactor(value);
    else if (update === 1) factors[bucket] *= pctBucketFactor(value);
    else if (update === 2) factors[bucket] += pctBucketDelta(value);
    else factors[bucket] += value;
  }
  function applyDynamicDamageBucketValue(buckets, bucket, value) {
    const bucketIndex = DYNAMIC_BUCKET_INDEX[bucket];
    applyBucketValue(buckets.factors, bucketIndex, value, BUCKET_UPDATE_BY_INDEX);
    return buckets.factors[bucketIndex];
  }
  function multiplySlots(initial, factors, slots) {
    let product = initial;
    for (const slot of slots) product *= factors[slot];
    return product;
  }
  function sumSlots(values, slots) {
    let sum = 0;
    for (const slot of slots) sum += values[slot];
    return sum;
  }
  function createNumericDamageBuckets() {
    const factors = new Float64Array(DYNAMIC_BUCKETS.length);
    factors.set(DYNAMIC_NEUTRAL_VALUES);
    return { factors, turnShield: void 0, turnShieldGroup: void 0 };
  }
  function createDamageScratch() {
    return createNumericDamageBuckets();
  }
  function createStaticDamageBucketFactors() {
    const factors = new Float64Array(STATIC_BUCKETS.length);
    factors.set(STATIC_NEUTRAL_VALUES);
    return factors;
  }
  function applyStaticDamageBucketValue(factors, bucket, value) {
    const bucketIndex = STATIC_BUCKET_INDEX[bucket];
    applyBucketValue(factors, bucketIndex, value, STATIC_BUCKET_UPDATE_BY_INDEX);
    return factors[bucketIndex];
  }
  function staticDamageBucketSet(factors, jobSide) {
    return { factors, expression: STATIC_EXPRESSIONS[jobSide] };
  }
  function resetDamageScratch(buckets) {
    buckets.factors.set(DYNAMIC_NEUTRAL_VALUES);
    buckets.turnShield = void 0;
    buckets.turnShieldGroup = void 0;
    return buckets;
  }
  function evaluateDamageExpression(...inputs) {
    let factor = 1;
    for (const input of inputs) factor *= bucketSetValue(input);
    return createEvaluatedDamageBucket(factor);
  }
  function bucketSetValue(input) {
    return multiplySlots(1, input.factors, input.expression.numeratorSlots) / multiplySlots(1, input.factors, input.expression.denominatorSlots);
  }
  function createEvaluatedDamageBucket(factor) {
    return { factors: Float64Array.of(factor), expression: EVALUATED_EXPRESSION };
  }
  function evaluateDamageExpressionForJob(job, buckets, staticProfile) {
    const expression = DYNAMIC_EXPRESSION;
    const dynamicFactor = multiplySlots(1, buckets.factors, expression.numeratorSlots) / multiplySlots(1, buckets.factors, expression.denominatorSlots);
    return dynamicFactor * bucketSetValue(staticProfile[job.dealerSide][job.dealerUnit].dealerFactor) * bucketSetValue(staticProfile[job.takerSide][job.takerUnit].takerFactor) * bucketSetValue(DAMAGE_SCALE_BUCKET);
  }
  function totalTroops(troops) {
    return UNIT_TYPES.reduce((sum, unit) => sum + (troops[unit] ?? 0), 0);
  }

  // analysis/upstream-wos-simulator/simulator/src/staticDamageProfile.ts
  var DamageAggregationError = class extends Error {
    groupId;
    netPct;
    factor;
    contributors;
    constructor(args) {
      super(`Non-positive damage aggregation factor for ${args.groupId}: factor=${args.factor} netPct=${args.netPct}`);
      this.name = "DamageAggregationError";
      this.groupId = args.groupId;
      this.netPct = args.netPct;
      this.factor = args.factor;
      this.contributors = args.contributors;
    }
  };
  function buildStaticDamageBucketFactors(fighters, activeEffects) {
    const factors = {
      attacker: buildSideFactors(fighters.attacker),
      defender: buildSideFactors(fighters.defender)
    };
    for (const contribution of selectPassiveContributions(activeEffects)) {
      applyStaticDamageBucketValue(
        factors[contribution.side][contribution.unit],
        contribution.bucket,
        contribution.valuePct
      );
    }
    return factors;
  }
  function buildStaticDamageProfile(fighters, activeEffects) {
    const factors = buildStaticDamageBucketFactors(fighters, activeEffects);
    return {
      attacker: buildProfileSide(factors.attacker),
      defender: buildProfileSide(factors.defender)
    };
  }
  function buildProfileSide(factors) {
    return Object.fromEntries(
      UNIT_TYPES.map((unit) => [unit, {
        dealerFactor: evaluateDamageExpression(staticDamageBucketSet(factors[unit], "dealer")),
        takerFactor: evaluateDamageExpression(staticDamageBucketSet(factors[unit], "taker"))
      }])
    );
  }
  function applyPlayerBucket(factors, bucket, totalPct) {
    const factor = applyStaticDamageBucketValue(factors, bucket, totalPct);
    if (factor <= 0) {
      const stat = bucket.slice("player.".length);
      throw new DamageAggregationError({
        groupId: `player.${staticBucketDefinition(bucket).jobSide}.${stat}`,
        netPct: totalPct,
        factor,
        contributors: [{ effectId: `input:${stat}`, source: "input_stats", valuePct: totalPct, bucket }]
      });
    }
  }
  function selectPassiveContributions(activeEffects) {
    const contributions = [];
    for (const effect of activeEffects) {
      const bucket = effect.intent.type;
      if (bucket === void 0 || !isPassiveBucket(bucket)) continue;
      const jobSide = staticBucketDefinition(bucket).jobSide;
      const side = effect.appliesTo.side;
      for (const unit of UNIT_TYPES) {
        if (!unitMaskHas(effect.appliesTo.units, unit)) continue;
        const contribution = { jobSide, side, unit, bucket, effect, valuePct: effect.getCurrentValue(1) };
        contributions.push(contribution);
      }
    }
    return contributions;
  }
  function buildSideFactors(fighter) {
    return Object.fromEntries(
      UNIT_TYPES.map((unit) => {
        const factors = createStaticDamageBucketFactors();
        if (fighter.initialTroops[unit] <= 0) return [unit, factors];
        const stats2 = unitBaseStats(fighter, unit);
        const bonuses = unitPlayerBonuses(fighter, unit);
        applyStaticDamageBucketValue(factors, "troops.baseAttack", stats2.attack);
        applyStaticDamageBucketValue(factors, "troops.baseLethality", stats2.lethality);
        applyStaticDamageBucketValue(factors, "troops.baseHealth", stats2.health);
        applyStaticDamageBucketValue(factors, "troops.baseDefense", stats2.defense);
        applyPlayerBucket(factors, "player.attack", bonuses.attack);
        applyPlayerBucket(factors, "player.lethality", bonuses.lethality);
        applyPlayerBucket(factors, "player.health", bonuses.health);
        applyPlayerBucket(factors, "player.defense", bonuses.defense);
        return [unit, factors];
      })
    );
  }
  function unitBaseStats(fighter, unit) {
    const troop = fighter.troopDetails[unit];
    if (!troop) {
      throw new Error(`Resolved fighter ${fighter.side} has ${fighter.initialTroops[unit]} ${unit} troops but no troop details`);
    }
    return troop.stats;
  }
  function unitPlayerBonuses(fighter, unit) {
    const bonuses = fighter.statBonuses[unit];
    if (!bonuses) {
      throw new Error(`Resolved fighter ${fighter.side} has ${fighter.initialTroops[unit]} ${unit} troops but no stat bonuses`);
    }
    return bonuses;
  }

  // analysis/upstream-wos-simulator/simulator/src/recorder.ts
  var NO_ATTACKS = [];
  var NO_APPLIED_EFFECTS = [];
  var EMPTY_SKILL_REPORT = { attacker: [], defender: [] };
  var NULL_DAMAGE_JOB_RECORDER = {
    needsFactors: false,
    recordEffect() {
    },
    recordRejected() {
    },
    finish({ kills }) {
      return { kills };
    }
  };
  var NullRecorder = class {
    attacks = NO_ATTACKS;
    skillReport = EMPTY_SKILL_REPORT;
    trace = void 0;
    startDamageJob() {
      return NULL_DAMAGE_JOB_RECORDER;
    }
    recordStaticProfile() {
    }
    recordBattleOrder() {
    }
    recordSkillTriggerAttempt() {
    }
    recordSkillTriggered() {
    }
    recordSkillEffectActivated() {
    }
    recordSkillDamageJob() {
    }
    recordScheduledDamageJob() {
    }
    recordExtraAttack() {
    }
    recordDodged() {
    }
    recordCancelled() {
    }
    recordDamageJob() {
    }
    recordFinalKills() {
    }
    recordRound() {
    }
  };
  var NULL_RECORDER = new NullRecorder();
  function createRecorder(mode, fighters, makeResolved, detailedEffects = false) {
    if (mode === "fast") return NULL_RECORDER;
    if (mode === "trace") return new FullTraceRecorder(fighters, makeResolved);
    return new BasicInfoRecorder(fighters, detailedEffects);
  }
  var BasicInfoRecorder = class {
    constructor(fighters = [], detailedAttackEffects = false) {
      this.detailedAttackEffects = detailedAttackEffects;
      for (const fighter of fighters) {
        for (const skill of [...fighter.heroSkills ?? [], ...fighter.troopSkills]) {
          this.skillReports[fighter.side].set(skill, {
            sourceKind: skill.sourceKind,
            heroName: skill.heroName,
            troopType: skill.troopType,
            skillId: skill.id,
            skillName: skill.name,
            level: skill.level,
            triggersSeen: 0,
            skillActivations: 0,
            effectActivations: 0,
            skillKills: 0,
            unsupportedEffects: []
          });
        }
      }
    }
    attacks = [];
    traceCounters = false;
    staticApplied;
    orderEvents = /* @__PURE__ */ new Map();
    extraAttackEvents = /* @__PURE__ */ new Map();
    skillReports = {
      attacker: /* @__PURE__ */ new Map(),
      defender: /* @__PURE__ */ new Map()
    };
    skillDamageReports = /* @__PURE__ */ new Map();
    get trace() {
      return void 0;
    }
    get skillReport() {
      return {
        attacker: [...this.skillReports.attacker.values()],
        defender: [...this.skillReports.defender.values()]
      };
    }
    recordStaticProfile(fighters, setupEffects) {
      this.applyStaticDescription(buildStaticProfileDescription(fighters, setupEffects, this.detailedAttackEffects));
    }
    applyStaticDescription(description) {
      this.staticApplied = {
        dealer: staticAppliedFragments(description.dealer, this.detailedAttackEffects),
        taker: staticAppliedFragments(description.taker, this.detailedAttackEffects)
      };
    }
    startDamageJob() {
      return new BasicDamageJobRecorder(this.staticApplied, this.detailedAttackEffects);
    }
    recordSkillTriggerAttempt(_skill) {
    }
    recordSkillTriggered(skill) {
      this.incrementSkillReport(skill, "skillActivations");
    }
    recordSkillEffectActivated(skill) {
      this.incrementSkillReport(skill, "effectActivations");
    }
    recordSkillDamageJob(job, effect) {
      const skill = effect.sourceSkill;
      const report = skill && this.skillReports[skill.side].get(skill);
      if (report) this.skillDamageReports.set(job, report);
    }
    recordBattleOrder(intent, effect, chosenTarget) {
      this.orderEvents.set(intent, this.effectEvent(effect, intent.round, { kind: "battle_order", chosenTarget }));
    }
    recordScheduledDamageJob(_job) {
    }
    recordExtraAttack(normalJob2, effect, spawnedJobCount) {
      const event = this.effectEvent(effect, normalJob2.round, { kind: "extra_attack", spawnedJobCount });
      const events = this.extraAttackEvents.get(normalJob2);
      if (events) events.push(event);
      else this.extraAttackEvents.set(normalJob2, [event]);
    }
    recordCancelled(intent, effect, reason) {
      const order = this.orderEvents.get(intent);
      this.orderEvents.delete(intent);
      const control = this.effectEvent(effect, intent.round, { kind: "control", reason });
      const appliedEffects = order ? [order, control] : [control];
      this.attacks.push({
        round: intent.round,
        kind: "normal",
        dealerSide: intent.dealerSide,
        dealerUnit: intent.dealerUnit,
        takerSide: intent.takerSide,
        takerUnit: intent.takerUnit,
        kills: 0,
        ...this.traceCounters ? { counterDeltas: counterDeltas(intent, "normal_attack") } : {},
        appliedEffects,
        cancelReason: reason
      });
    }
    recordDodged(intent, normalJob2, effect) {
      const order = this.orderEvents.get(intent);
      this.orderEvents.delete(intent);
      const control = this.effectEvent(effect, intent.round, { kind: "control", reason: "dodge" });
      const extras = this.extraAttackEvents.get(normalJob2);
      this.extraAttackEvents.delete(normalJob2);
      const appliedEffects = [
        ...order ? [order] : [],
        control,
        ...extras ?? []
      ];
      this.attacks.push({
        round: intent.round,
        kind: "normal",
        dealerSide: intent.dealerSide,
        dealerUnit: intent.dealerUnit,
        takerSide: intent.takerSide,
        takerUnit: intent.takerUnit,
        kills: 0,
        ...this.traceCounters ? { counterDeltas: counterDeltas(intent, "normal_attack") } : {},
        appliedEffects,
        dodged: true
      });
    }
    recordDamageJob(job, result, intent) {
      const sourceSkillReport = this.skillDamageReports.get(job);
      this.skillDamageReports.delete(job);
      if (job.kind === "skill" && sourceSkillReport && result.kills > 0) {
        sourceSkillReport.skillKills += result.kills;
      }
      const order = intent && job.kind === "normal" ? this.orderEvents.get(intent) : void 0;
      if (intent && job.kind === "normal") this.orderEvents.delete(intent);
      const extras = this.extraAttackEvents.get(job);
      this.extraAttackEvents.delete(job);
      const appliedEffects = mergeAppliedEffects(result.appliedEffects, order, extras);
      this.attacks.push({
        round: job.round,
        ...job.calculationRound === void 0 ? {} : { calculationRound: job.calculationRound },
        kind: job.kind,
        sourceEffectId: job.sourceEffectId,
        dealerSide: job.dealerSide,
        dealerUnit: job.dealerUnit,
        takerSide: job.takerSide,
        takerUnit: job.takerUnit,
        kills: result.kills,
        ...this.traceCounters && job.kind === "normal" ? { counterDeltas: counterDeltas(job, "normal_attack") } : {},
        ...appliedEffects.length ? { appliedEffects } : {},
        trace: result.trace
      });
    }
    effectEvent(effect, round, detail) {
      const summary2 = appliedEffectSummary(effect, effect.getCurrentValue(round));
      return this.detailedAttackEffects ? { ...summary2, source: sourceLabel(effect), ...detail } : summary2;
    }
    recordFinalKills(_result) {
    }
    recordRound(_round, _roundStartTroops, _intents) {
      this.orderEvents.clear();
      this.extraAttackEvents.clear();
      this.skillDamageReports.clear();
    }
    incrementSkillReport(skill, field) {
      const report = this.skillReports[skill.side].get(skill);
      if (report) report[field] += 1;
    }
  };
  var FullTraceRecorder = class extends BasicInfoRecorder {
    constructor(fighters, makeResolved) {
      super(fighters, true);
      this.makeResolved = makeResolved;
    }
    traceCounters = true;
    rounds = [];
    roundJobs = [];
    staticDescription;
    applyStaticDescription(description) {
      super.applyStaticDescription(description);
      this.staticDescription = description;
    }
    startDamageJob() {
      return new FullDamageJobRecorder(this.staticApplied, this.staticDescription);
    }
    recordSkillTriggerAttempt(skill) {
      this.incrementSkillReport(skill, "triggersSeen");
    }
    recordScheduledDamageJob(job) {
      this.roundJobs.push(job);
    }
    recordFinalKills(result) {
      if (result.trace) result.trace.finalKills = result.kills;
    }
    recordRound(round, roundStartTroops, intents) {
      this.rounds.push({ round, roundStartTroops, intents, jobs: this.roundJobs.splice(0) });
      super.recordRound(round, roundStartTroops, intents);
    }
    get trace() {
      return { resolved: this.makeResolved(), rounds: this.rounds };
    }
  };
  var BasicDamageJobRecorder = class {
    constructor(staticApplied, detailedEffects = false) {
      this.staticApplied = staticApplied;
      this.detailedEffects = detailedEffects;
    }
    needsFactors = false;
    appliedEffects = [];
    recordEffect(effect, value) {
      if (value !== 0) this.appliedEffects.push(this.detailedEffects ? detailedDamageEffect(effect, value) : appliedEffectSummary(effect, value));
    }
    recordRejected(_effect, _reason) {
    }
    finish({ job, kills }) {
      const statics = this.staticApplied;
      if (!statics) return { kills, appliedEffects: this.appliedEffects };
      const dealer = statics.dealer[job.dealerSide][job.dealerUnit];
      const taker = statics.taker[job.takerSide][job.takerUnit];
      return { kills, appliedEffects: [...this.appliedEffects, ...dealer, ...taker] };
    }
  };
  var FullDamageJobRecorder = class {
    constructor(staticApplied, staticDescription) {
      this.staticApplied = staticApplied;
      this.staticDescription = staticDescription;
    }
    needsFactors = true;
    appliedEffects = [];
    contributors = Array.from(
      { length: DYNAMIC_BUCKETS.length },
      () => []
    );
    rejectedEffects = [];
    recordEffect(effect, value) {
      if (value === 0) return;
      const identity = {
        effectId: effectId(effect),
        source: sourceLabel(effect),
        sourceSide: effect.ownerSide,
        bucket: effect.intent.type ?? "(carrier)",
        sameEffectStacking: effect.sameEffectStacking
      };
      if (effect.kind === "shield") {
        this.contributors[effect.bucketIndex]?.push({ ...identity, value });
        this.appliedEffects.push({ kind: "shield", ...identity, value });
      } else {
        this.contributors[effect.bucketIndex]?.push({ ...identity, valuePct: value });
        this.appliedEffects.push({ kind: "modifier", ...identity, valuePct: value });
      }
    }
    recordRejected(effect, reason) {
      this.rejectedEffects.push({ effectId: effectId(effect), reason });
    }
    finish(result) {
      const job = result.job;
      const appliedEffects = this.appliedEffectsFor(job);
      const staticEntries = this.staticDescription ? [this.staticDescription.dealer[job.dealerSide][job.dealerUnit], this.staticDescription.taker[job.takerSide][job.takerUnit]] : [];
      return {
        kills: result.kills,
        appliedEffects,
        trace: {
          roundStartTroops: {
            attacker: { ...job.roundStartTroops.attacker },
            defender: { ...job.roundStartTroops.defender }
          },
          armyTerm: result.armyTerm,
          atomicBuckets: toTraceBuckets(result.factors, this.contributors, staticEntries),
          aggregationGroups: buildAggregationGroups(result.factors, this.contributors, staticEntries),
          appliedEffects,
          rejectedEffects: this.rejectedEffects,
          damageBeforeOffsets: result.damageBeforeOffsets,
          offsetDamage: result.offsetDamage,
          rawDamage: result.rawDamage,
          finalKills: result.kills
        }
      };
    }
    // Dynamic modifiers first, then the prebuilt static passive fragments for the job's
    // participants — the same order the per-job walk used to produce.
    appliedEffectsFor(job) {
      const statics = this.staticApplied;
      if (!statics) return this.appliedEffects;
      const dealer = statics.dealer[job.dealerSide][job.dealerUnit];
      const taker = statics.taker[job.takerSide][job.takerUnit];
      if (dealer.length === 0 && taker.length === 0) return this.appliedEffects;
      return [...this.appliedEffects, ...dealer, ...taker];
    }
  };
  var DEFAULT_FACTOR_TERMS = DYNAMIC_BUCKETS.map((definition) => factorTerm(definition.name));
  var DEFAULT_NUMERATOR_TERMS = DEFAULT_FACTOR_TERMS.filter((term) => term.placement === "numerator");
  var DEFAULT_DENOMINATOR_TERMS = DEFAULT_FACTOR_TERMS.filter((term) => term.placement === "denominator");
  var DEFAULT_OFFSET_TERMS = DEFAULT_FACTOR_TERMS.filter((term) => term.placement === "post_subtract");
  function factorTerm(bucket) {
    const definition = dynamicBucketDefinition(bucket);
    return {
      id: bucket,
      bucket: DYNAMIC_BUCKET_INDEX[bucket],
      bucketName: bucket,
      placement: definition.placement
    };
  }
  function buildStaticProfileDescription(fighters, setupEffects, detailed) {
    const description = {
      dealer: {
        attacker: buildSideEntries(fighters.attacker, "dealer"),
        defender: buildSideEntries(fighters.defender, "dealer")
      },
      taker: {
        attacker: buildSideEntries(fighters.attacker, "taker"),
        defender: buildSideEntries(fighters.defender, "taker")
      }
    };
    for (const contribution of selectPassiveContributions(setupEffects)) {
      addPassiveTerm(description[contribution.jobSide][contribution.side][contribution.unit], contribution, detailed);
    }
    return description;
  }
  function buildSideEntries(fighter, role) {
    return Object.fromEntries(UNIT_TYPES.map((unit) => [unit, buildStaticEntry(fighter, unit, role)]));
  }
  function buildStaticEntry(fighter, unit, role) {
    if (fighter.initialTroops[unit] <= 0) return { buckets: {} };
    const stats2 = unitBaseStats(fighter, unit);
    const bonuses = unitPlayerBonuses(fighter, unit);
    const buckets = {};
    if (role === "dealer") {
      setRawTerm(buckets, "troops.baseAttack", stats2.attack);
      setRawTerm(buckets, "troops.baseLethality", stats2.lethality);
      setPlayerTerm(buckets, "player.attack", bonuses.attack);
      setPlayerTerm(buckets, "player.lethality", bonuses.lethality);
    } else {
      setRawTerm(buckets, "troops.baseHealth", stats2.health);
      setRawTerm(buckets, "troops.baseDefense", stats2.defense);
      setPlayerTerm(buckets, "player.health", bonuses.health);
      setPlayerTerm(buckets, "player.defense", bonuses.defense);
    }
    return { buckets };
  }
  function setRawTerm(buckets, bucket, raw) {
    buckets[bucket] = { raw, factor: rawBucketFactor(raw), contributors: [] };
  }
  function setPlayerTerm(buckets, bucket, valuePct) {
    buckets[bucket] = {
      totalPct: valuePct,
      factor: pctBucketFactor(valuePct),
      contributors: [{ effectId: `input:${bucket.slice("player.".length)}`, source: "input_stats", valuePct, bucket }]
    };
  }
  function addPassiveTerm(entry, contribution, detailed) {
    const { bucket, effect, valuePct } = contribution;
    const contributor = {
      effectId: effectId(effect),
      source: detailed ? sourceLabel(effect) : "",
      sourceSide: effect.ownerSide,
      valuePct,
      bucket,
      ...detailed ? { sameEffectStacking: effect.sameEffectStacking } : {}
    };
    const existing = entry.buckets[bucket];
    if (existing) {
      existing.totalPct = (existing.totalPct ?? 0) + valuePct;
      existing.factor = pctBucketFactor(existing.totalPct);
      existing.contributors.push(contributor);
    } else {
      entry.buckets[bucket] = { totalPct: valuePct, factor: pctBucketFactor(valuePct), contributors: [contributor] };
    }
  }
  function staticAppliedFragments(entries, detailed) {
    return Object.fromEntries(
      Object.entries(entries).map(([side, units4]) => [
        side,
        Object.fromEntries(
          Object.entries(units4).map(([unit, entry]) => [unit, passiveAppliedEffects(entry, detailed)])
        )
      ])
    );
  }
  function passiveAppliedEffects(entry, detailed) {
    const applied = [];
    for (const [bucket, term] of Object.entries(entry.buckets)) {
      if (!bucket.startsWith("passive.") || !term) continue;
      for (const contributor of term.contributors) {
        const summary2 = {
          effectId: contributor.effectId,
          bucket,
          valuePct: contributor.valuePct,
          sourceSide: contributor.sourceSide
        };
        applied.push(detailed ? {
          ...summary2,
          kind: "modifier",
          source: contributor.source,
          sameEffectStacking: contributor.sameEffectStacking ?? "add"
        } : summary2);
      }
    }
    return applied;
  }
  function buildAggregationGroups(factors, contributors, staticEntries) {
    const groups = {};
    addStaticAggregationGroups(groups, staticEntries);
    for (const term of [...DEFAULT_NUMERATOR_TERMS, ...DEFAULT_DENOMINATOR_TERMS, ...DEFAULT_OFFSET_TERMS]) {
      const definition = dynamicBucketDefinition(term.bucketName);
      const factor = factors[term.bucket];
      groups[term.id] = definition.update === "add_raw" ? {
        id: term.id,
        mode: "sum_raw",
        placement: term.placement,
        inputBuckets: [term.bucketName],
        raw: factor,
        factor: 1,
        contributors: contributors[term.bucket] ?? []
      } : definition.update === "assign_factor" ? {
        id: term.id,
        mode: "raw",
        placement: term.placement,
        inputBuckets: [term.bucketName],
        factor,
        contributors: contributors[term.bucket] ?? []
      } : {
        id: term.id,
        mode: "sum_pct",
        placement: term.placement,
        inputBuckets: [term.bucketName],
        totalPct: pctFromFactor(factor),
        factor,
        contributors: contributors[term.bucket] ?? []
      };
    }
    return groups;
  }
  function addStaticAggregationGroups(groups, staticEntries) {
    const dealer = staticEntries[0];
    const taker = staticEntries[1];
    if (!dealer || !taker) return;
    addStaticRawGroup(groups, "troops.baseAttack", "numerator", dealer, "troops.baseAttack");
    addStaticRawGroup(groups, "troops.baseLethality", "numerator", dealer, "troops.baseLethality");
    addStaticPctGroup(groups, "player.dealer.attack", "numerator", dealer, "player.attack");
    addStaticPctGroup(groups, "player.dealer.lethality", "numerator", dealer, "player.lethality");
    addStaticPctGroup(groups, "passive.dealer.attack.up", "numerator", dealer, "passive.attack.up");
    addStaticPctGroup(groups, "passive.dealer.lethality.up", "numerator", dealer, "passive.lethality.up");
    addStaticPctGroup(groups, "passive.taker.health.down", "numerator", taker, "passive.health.down");
    addStaticPctGroup(groups, "passive.taker.defense.down", "numerator", taker, "passive.defense.down");
    addStaticRawGroup(groups, "troops.baseHealth", "denominator", taker, "troops.baseHealth");
    addStaticRawGroup(groups, "troops.baseDefense", "denominator", taker, "troops.baseDefense");
    addStaticPctGroup(groups, "player.taker.health", "denominator", taker, "player.health");
    addStaticPctGroup(groups, "player.taker.defense", "denominator", taker, "player.defense");
    addStaticPctGroup(groups, "passive.dealer.attack.down", "denominator", dealer, "passive.attack.down");
    addStaticPctGroup(groups, "passive.dealer.lethality.down", "denominator", dealer, "passive.lethality.down");
    addStaticPctGroup(groups, "passive.taker.health.up", "denominator", taker, "passive.health.up");
    addStaticPctGroup(groups, "passive.taker.defense.up", "denominator", taker, "passive.defense.up");
  }
  function addStaticRawGroup(groups, id, placement, entry, bucket) {
    const term = entry.buckets[bucket];
    groups[id] = {
      id,
      mode: "raw",
      placement,
      inputBuckets: [bucket],
      factor: term?.factor ?? 0,
      contributors: term?.contributors ?? []
    };
  }
  function addStaticPctGroup(groups, id, placement, entry, bucket) {
    const term = entry.buckets[bucket];
    groups[id] = {
      id,
      mode: "sum_pct",
      placement,
      inputBuckets: [bucket],
      totalPct: term?.totalPct ?? 0,
      factor: term?.factor ?? 1,
      contributors: term?.contributors ?? []
    };
  }
  function toTraceBuckets(factors, contributors, staticEntries) {
    const traced = Object.fromEntries(
      DYNAMIC_BUCKETS.map((definition, index) => {
        const bucket = definition.name;
        const factor = factors[index];
        const bucketContributors = contributors[index] ?? [];
        return definition.update === "add_raw" ? [bucket, { raw: factor, factor: 1, contributors: [...bucketContributors] }] : definition.update === "assign_factor" ? [bucket, { raw: factor, factor, contributors: [...bucketContributors] }] : [bucket, { totalPct: pctFromFactor(factor), factor, contributors: [...bucketContributors] }];
      })
    );
    for (const entry of staticEntries) {
      for (const [bucket, term] of Object.entries(entry.buckets)) {
        if (!term) continue;
        traced[bucket] = term.raw !== void 0 ? { raw: term.raw, factor: term.factor, contributors: [...term.contributors] } : { totalPct: term.totalPct ?? 0, factor: term.factor, contributors: [...term.contributors] };
      }
    }
    return traced;
  }
  function effectId(effect) {
    return effect.source.effectId ?? effect.intent.id;
  }
  function detailedDamageEffect(effect, value) {
    const identity = {
      effectId: effectId(effect),
      source: sourceLabel(effect),
      sourceSide: effect.ownerSide,
      bucket: effect.intent.type ?? "(carrier)",
      sameEffectStacking: effect.sameEffectStacking
    };
    return effect.kind === "shield" ? { kind: "shield", ...identity, value } : { kind: "modifier", ...identity, valuePct: value };
  }
  function appliedEffectSummary(effect, value) {
    const identity = {
      effectId: effectId(effect),
      sourceSide: effect.ownerSide,
      bucket: effect.intent.type ?? "(carrier)"
    };
    return effect.kind === "shield" ? { ...identity, value } : { ...identity, valuePct: value };
  }
  function counterDeltas(attack, cause) {
    return [
      { side: attack.dealerSide, unit: attack.dealerUnit, counter: "attacks", by: 1, cause },
      { side: attack.takerSide, unit: attack.takerUnit, counter: "received_attacks", by: 1, cause }
    ];
  }
  function mergeAppliedEffects(applied, order, extras) {
    if (!applied?.length && !order && !extras?.length) return NO_APPLIED_EFFECTS;
    if (!order && !extras?.length) return applied ?? NO_APPLIED_EFFECTS;
    if (!applied?.length && !extras?.length) return order ? [order] : NO_APPLIED_EFFECTS;
    if (!applied?.length && !order) return extras ?? NO_APPLIED_EFFECTS;
    return [...applied ?? [], ...order ? [order] : [], ...extras ?? []];
  }
  function pctFromFactor(factor) {
    return Number(((factor - 1) * 100).toFixed(12));
  }

  // analysis/upstream-wos-simulator/simulator/src/runtimeSkills.ts
  function buildRuntimeSkills(fighters) {
    const all = fighters.flatMap((fighter) => [...fighter.heroSkills ?? [], ...fighter.troopSkills]);
    const preBattle = [];
    const battleStart = [];
    const roundStart = [];
    const engagement = [];
    const attackDeclaredByJobShape = Array.from({ length: DAMAGE_JOB_SHAPE_SLOTS });
    const chanceSkillIds = { attacker: [], defender: [] };
    const effectGroups = [];
    const damageGroupsByJobShape = Array.from({ length: DAMAGE_JOB_SHAPE_SLOTS }, () => []);
    const groupMetadata = /* @__PURE__ */ new Map();
    const groupTablesByDefinition = {
      attacker: /* @__PURE__ */ new Map(),
      defender: /* @__PURE__ */ new Map()
    };
    const useContextIntentsBySkill = /* @__PURE__ */ new Map();
    for (const skill of all) {
      if (skill.trigger.type === "pre_battle") {
        preBattle.push(skill);
        continue;
      }
      const trigger = compiledTriggerForSkill(skill);
      if (trigger.probabilityPct > 0 && trigger.probabilityPct < 100) chanceSkillIds[skill.side].push(skill.id);
      if (skill.trigger.type === "battle_start") {
        battleStart.push(skill);
      } else if (skill.trigger.type === "turn") {
        roundStart.push({
          skill,
          probabilityPct: trigger.probabilityPct,
          ...skill.trigger.every === void 0 ? {} : {
            everyTurn: skill.trigger.every,
            firstTurn: skill.trigger.first ?? skill.trigger.every
          }
        });
      } else if (skill.trigger.type === "engagement") {
        engagement.push({ skill, probabilityPct: trigger.probabilityPct });
      } else if (skill.trigger.type === "attack") {
        const immediateEffects = [];
        const deferredIntents = skill.effects.filter((intent) => intent.value_formula !== void 0);
        for (const intent of skill.effects) {
          if (intent.value_formula !== void 0) continue;
          immediateEffects.push(intent);
        }
        const prepared = {
          skill,
          immediateEffects,
          probabilityPct: trigger.probabilityPct,
          ...skill.trigger.every === void 0 ? {} : {
            everyAttack: skill.trigger.every,
            firstAttack: skill.trigger.first ?? skill.trigger.every
          },
          ...deferredIntents.length > 0 ? { deferredEffects: deferredIntents.map((intent) => ({ skill, intent })) } : {}
        };
        for (const dealerUnit of unitsFromMask(trigger.source.units)) {
          for (const takerUnit of unitsFromMask(trigger.target.units)) {
            const slot = damageJobShapeSlot("normal", trigger.source.side, dealerUnit, trigger.target.side, takerUnit);
            const matching = attackDeclaredByJobShape[slot];
            if (matching) matching.push(prepared);
            else attackDeclaredByJobShape[slot] = [prepared];
          }
        }
      }
      for (const intent of walkEffects(skill.effects)) {
        const definition = intent.type === void 0 ? void 0 : dynamicBucketDefinition(intent.type);
        if (definition?.effectBucket !== true) continue;
        const existingTable = groupTablesByDefinition[skill.side].get(intent.sourceDefinition);
        if (existingTable) {
          intent.effectGroupsByScopeKey = existingTable;
          continue;
        }
        const groupsByScopeKey = [];
        const groupsForDefinition = [];
        const slotsForDefinition = [];
        for (const attackIntent of potentialActivationIntents(skill, intent, useContextIntentsBySkill)) {
          const effect = activateEffect(skill, intent, 1, attackIntent);
          const scopeKey = resolvedEffectScopeKey(effect.appliesTo, effect.appliesVs);
          if (groupsByScopeKey[scopeKey]) continue;
          const slots = damageShapeSlotsForEffect(effect, definition.name);
          if (slots.length === 0) continue;
          if (effect.sameEffectStacking === "max") assertDisjointResolvedGroupSlots(intent.id, slots, slotsForDefinition);
          const group = {
            ordinal: effectGroups.length,
            bucketIndex: damageBucketIndex(definition.name),
            sameEffectStacking: effect.sameEffectStacking,
            nextHit: effect.kind === "modifier" && effect.duration.attacks !== void 0 && definition.jobSide === "taker"
          };
          groupMetadata.set(group, {
            ownerSide: skill.side,
            effectId: intent.id,
            ...intent.requires_effect === void 0 ? {} : { requiresEffectId: intent.requires_effect }
          });
          groupsByScopeKey[scopeKey] = group;
          groupsForDefinition.push(group);
          slotsForDefinition.push(slots);
          effectGroups.push(group);
          for (const slot of slots) damageGroupsByJobShape[slot].push(group);
        }
        if (groupsForDefinition.length === 0) throw new Error(`Runtime effect ${intent.id} has no resolvable effect group`);
        groupTablesByDefinition[skill.side].set(intent.sourceDefinition, groupsByScopeKey);
        intent.effectGroupsByScopeKey = groupsByScopeKey;
      }
    }
    linkRequiredEffectGroups(effectGroups, damageGroupsByJobShape, groupMetadata);
    const heroShield = damageBucketIndex("active.hero.shield");
    const troopShield = damageBucketIndex("active.troop.shield");
    for (const groups of damageGroupsByJobShape) {
      for (let i = groups.length - 1; i >= 0; i -= 1) {
        const bucket = groups[i].bucketIndex;
        if (bucket === heroShield || bucket === troopShield) groups.splice(i, 1);
      }
    }
    return {
      preBattle,
      battleStart,
      roundStart,
      engagement,
      attackDeclaredByJobShape,
      effectGroups,
      damageGroupsByJobShape,
      randomness: {
        deterministic: chanceSkillIds.attacker.length === 0 && chanceSkillIds.defender.length === 0,
        chanceSkillIds
      }
    };
  }
  function linkRequiredEffectGroups(effectGroups, damageGroupsByJobShape, metadata) {
    for (const group of effectGroups) {
      const dependent = metadata.get(group);
      if (!dependent?.requiresEffectId) continue;
      const byJobShape = [];
      let linked = false;
      for (let slot = 0; slot < damageGroupsByJobShape.length; slot += 1) {
        const jobGroups = damageGroupsByJobShape[slot];
        if (!jobGroups.includes(group)) continue;
        const requiredOrdinals = jobGroups.filter((candidate) => {
          const required = metadata.get(candidate);
          return required?.ownerSide === dependent.ownerSide && required.effectId === dependent.requiresEffectId;
        }).map((candidate) => candidate.ordinal);
        if (requiredOrdinals.length === 0) continue;
        byJobShape[slot] = requiredOrdinals;
        linked = true;
      }
      if (!linked) {
        throw new Error(`Effect ${dependent.effectId} requires effect ${dependent.requiresEffectId}, but no applicable runtime effect group was prepared`);
      }
      group.requiredGroupOrdinalsByJobShape = byJobShape;
    }
  }
  function assertDisjointResolvedGroupSlots(effectId2, slots, existingGroups) {
    for (const existing of existingGroups) {
      for (const slot of slots) {
        if (existing.includes(slot)) {
          throw new Error(`Resolved scopes for max-stacking effect ${effectId2} overlap at damage job slot ${slot}`);
        }
      }
    }
  }
  function potentialActivationIntents(skill, effect, useContextIntentsBySkill) {
    const units4 = effect.units ?? {};
    const selectors = [units4.applies_to, units4.applies_vs];
    const needsUseContext = selectors.some(
      (selector) => selector === "trigger.source" || selector === "trigger" || selector === "trigger.target" || selector === "target" || selector === "parent.use.source" || selector === "parent.use.target"
    );
    if (!needsUseContext) return NO_USE_CONTEXT_INTENTS;
    const cached = useContextIntentsBySkill.get(skill);
    if (cached) return cached;
    if (skill.trigger.type === "battle_start" || skill.trigger.type === "turn") {
      const intents2 = allOwnerAttackIntents(skill.side);
      useContextIntentsBySkill.set(skill, intents2);
      return intents2;
    }
    const trigger = compiledTriggerForSkill(skill);
    const dealerSide = trigger.source.side;
    let takerSide = trigger.target.side;
    if (skill.trigger.type === "turn" && takerSide === dealerSide) takerSide = oppositeSide(dealerSide);
    if (takerSide === dealerSide) return [];
    const dealerUnits = unitsFromMask(trigger.source.units);
    const takerUnits = unitsFromMask(trigger.target.units);
    const intents = [];
    for (const dealerUnit of dealerUnits) {
      for (const takerUnit of takerUnits) {
        intents.push({
          round: 1,
          source: "normal",
          dealerSide,
          dealerUnit,
          takerSide,
          takerUnit,
          orderIndex: 0,
          previousAttackCount: 0,
          projectedAttackCount: 1,
          previousReceivedAttackCount: 0,
          projectedReceivedAttackCount: 1
        });
      }
    }
    useContextIntentsBySkill.set(skill, intents);
    return intents;
  }
  var NO_USE_CONTEXT_INTENTS = [void 0];
  function allOwnerAttackIntents(ownerSide) {
    const other = oppositeSide(ownerSide);
    const intents = [];
    for (const [dealerSide, takerSide] of [[ownerSide, other], [other, ownerSide]]) {
      for (const dealerUnit of unitsFromMask(7)) {
        for (const takerUnit of unitsFromMask(7)) {
          intents.push({
            round: 1,
            source: "normal",
            dealerSide,
            dealerUnit,
            takerSide,
            takerUnit,
            orderIndex: 0,
            previousAttackCount: 0,
            projectedAttackCount: 1,
            previousReceivedAttackCount: 0,
            projectedReceivedAttackCount: 1
          });
        }
      }
    }
    return intents;
  }
  function* walkEffects(effects) {
    for (const effect of effects) {
      yield effect;
      if (effect.triggerEffects) yield* walkEffects(effect.triggerEffects);
    }
  }

  // analysis/upstream-wos-simulator/simulator/src/fighterResolution.ts
  function resolveFighter(input, side, config2, engagementType) {
    const diagnostics = [];
    const initialTroops = emptyTroops();
    const troopDetails = {};
    const weightedStats = {};
    for (const [troopId, rawCount] of Object.entries(input.troops ?? {})) {
      const count = Number(rawCount) || 0;
      if (count <= 0) continue;
      const record = config2.troopStats[troopId];
      if (!record) {
        diagnostics.push(`Unsupported troop id ${troopId}`);
        continue;
      }
      const type = record.type;
      const stats2 = record.stats;
      initialTroops[type] += count;
      const existing = weightedStats[type] ?? { count: 0, stats: zeroStats(), tier: 0, fc: 0, ids: [] };
      existing.count += count;
      existing.stats = addStats(existing.stats, {
        attack: stats2.attack * count,
        defense: stats2.defense * count,
        lethality: stats2.lethality * count,
        health: stats2.health * count
      });
      existing.tier = Math.max(existing.tier, Number(record.tier) || 0);
      existing.fc = Math.max(existing.fc, Number(record.fc) || 0);
      existing.ids.push(troopId);
      weightedStats[type] = existing;
    }
    for (const [type, aggregate] of Object.entries(weightedStats)) {
      troopDetails[type] = {
        id: aggregate.ids.join("+"),
        type,
        tier: aggregate.tier,
        fc: aggregate.fc,
        count: aggregate.count,
        stats: {
          attack: aggregate.stats.attack / aggregate.count,
          defense: aggregate.stats.defense / aggregate.count,
          lethality: aggregate.stats.lethality / aggregate.count,
          health: aggregate.stats.health / aggregate.count
        }
      };
    }
    const statBonuses = resolveInputStatBonuses(input.stats);
    const { heroes, heroSkills } = resolveHeroesAndSkills(input, side, config2, diagnostics, engagementType);
    const troopSkills = resolveTroopSkills(side, troopDetails, config2, engagementType);
    return {
      side,
      name: input.name ?? side,
      initialTroops,
      troopDetails,
      statBonuses,
      heroes,
      heroSkills,
      troopSkills,
      diagnostics
    };
  }
  function emptyTroops() {
    return { infantry: 0, lancer: 0, marksman: 0 };
  }
  function resolveInputStatBonuses(stats2) {
    const byUnit = {
      infantry: zeroStats(),
      lancer: zeroStats(),
      marksman: zeroStats()
    };
    for (const [key, block] of Object.entries(stats2 ?? {})) {
      try {
        byUnit[normalizeUnitType(key)] = normalizeStatBlock(block);
      } catch {
      }
    }
    return byUnit;
  }
  function heroInputInstances(input) {
    return [...heroCollectionInstances(input.heroes, "main"), ...heroCollectionInstances(input.joiner_heroes, "joiner")];
  }
  function heroCollectionInstances(collection, role) {
    if (!collection) return [];
    const entries = Array.isArray(collection) ? collection.map((entry) => ({ name: entry.name, levels: entry.levels ?? {} })) : Object.entries(collection).map(([name, levels]) => ({ name, levels }));
    const counts = /* @__PURE__ */ new Map();
    return entries.map((entry) => {
      const key = `${role}:${normalizeHeroName(entry.name)}`;
      const index = counts.get(key) ?? 0;
      counts.set(key, index + 1);
      return {
        name: entry.name,
        levels: entry.levels,
        role,
        instanceId: `${role}:${normalizeHeroName(entry.name)}:${index}`
      };
    });
  }
  function resolveHeroesAndSkills(input, side, config2, diagnostics, engagementType) {
    const heroes = [];
    const heroSkills = [];
    for (const instance of heroInputInstances(input)) {
      const resolvedHeroName = resolveHeroDefinitionKey(instance.name, config2);
      const definition = resolvedHeroName ? config2.heroDefinitions[resolvedHeroName] : void 0;
      if (!definition) {
        diagnostics.push(`Missing hero definition for ${instance.name}`);
        heroes.push({
          name: instance.name,
          skillIds: [],
          instanceId: instance.instanceId,
          role: instance.role,
          missing: true
        });
        continue;
      }
      const skillIds = [];
      let index = 0;
      for (const [skillId, rawSkill] of Object.entries(definition.skills ?? {})) {
        index += 1;
        if (instance.role === "joiner" && index > 1) continue;
        const level = Number(instance.levels[`skill_${index}`] ?? instance.levels[skillId] ?? 0);
        if (level <= 0) continue;
        if (!heroRequirementsSatisfied(rawSkill.requirements, level, side, engagementType)) continue;
        skillIds.push(skillId);
        heroSkills.push(hydrateSkill(skillId, rawSkill, side, level, "hero_skill", definition.name ?? resolvedHeroName, void 0, instance.instanceId, instance.role));
      }
      heroes.push({
        name: definition.name ?? instance.name,
        heroGeneration: definition.hero_generation,
        skillIds,
        instanceId: instance.instanceId,
        role: instance.role
      });
    }
    return { heroes, heroSkills };
  }
  function resolveTroopSkills(side, troopDetails, config2, engagementType) {
    const skills = [];
    for (const [skillId, rawSkill] of Object.entries(config2.troopSkills.skills ?? {})) {
      let troopType;
      try {
        troopType = normalizeUnitType(String(rawSkill.troop_type));
      } catch {
        continue;
      }
      const troop = troopDetails[troopType];
      if (!troop) continue;
      const requirements = rawSkill.requirements ?? [];
      const troopRequirements = requirements.filter((req) => req.type === "tier" || req.type === "fc");
      const satisfied = troopRequirements.filter((req) => req.type === "tier" ? troop.tier >= Number(req.value) : req.type === "fc" ? troop.fc >= Number(req.value) : false).sort((a, b) => b.level - a.level)[0];
      if (!satisfied) continue;
      if (!battleRequirementsSatisfied(requirements, satisfied.level, engagementType)) continue;
      skills.push(hydrateSkill(skillId, rawSkill, side, satisfied.level, "troop_skill", void 0, troopType));
    }
    return skills;
  }
  function heroRequirementsSatisfied(requirements, level, side, engagementType) {
    return (requirements ?? []).every((requirement) => {
      if (requirement.type !== "engagement_type") return battleRequirementsSatisfied([requirement], level, engagementType);
      if (level < Number(requirement.level ?? 1)) return true;
      return heroEngagementRequirementSatisfied(requirement, side, engagementType);
    });
  }
  function battleRequirementsSatisfied(requirements, level, engagementType) {
    return requirements.every((requirement) => {
      if ((requirement.type === "tier" || requirement.type === "fc") && level < Number(requirement.level ?? 1)) return true;
      if (requirement.type !== "engagement_type") return true;
      if (level < Number(requirement.level ?? 1)) return true;
      return normalizeEngagementType(requirement.value) === normalizeEngagementType(engagementType);
    });
  }
  function heroEngagementRequirementSatisfied(requirement, side, engagementType) {
    const required = normalizeEngagementType(requirement.value);
    const current = normalizeEngagementType(engagementType);
    if (required === current) {
      if (current !== "rally") return true;
      return side === "attacker";
    }
    if (required === "garrison" && current === "rally") return side === "defender";
    return false;
  }
  function hydrateSkill(skillId, rawSkill, side, level, sourceKind, heroName, troopType, heroInstanceId, heroRole) {
    const effects = hydrateEffects(rawSkill.effects ?? {}, level);
    return {
      id: skillId,
      name: skillId,
      sourceKind,
      side,
      heroName,
      heroInstanceId,
      heroRole,
      troopType,
      level,
      trigger: rawSkill.trigger,
      effects
    };
  }
  function hydrateEffects(definitions, level) {
    const hydrated = [];
    for (const [effectId2, effect] of Object.entries(definitions)) {
      const resolved = {
        id: effectId2,
        ...effect,
        value: levelSelectPreservingOrder(effect.value, level),
        sourceDefinition: effect
      };
      if (effect.trigger_effects) resolved.triggerEffects = hydrateEffects(effect.trigger_effects, level);
      hydrated.push(resolved);
    }
    return hydrated;
  }
  function levelSelectPreservingOrder(value, level) {
    if (Array.isArray(value) && value.every((entry) => typeof entry === "string")) return value;
    return valueAtLevel(value, level);
  }
  function resolveHeroDefinitionKey(heroName, config2) {
    if (config2.heroDefinitions[heroName]) return heroName;
    const normalized = normalizeHeroName(heroName);
    const indexed = config2.heroAliasIndex?.[normalized];
    if (indexed && config2.heroDefinitions[indexed]) return indexed;
    for (const [key, definition] of Object.entries(config2.heroDefinitions)) {
      if (normalizeHeroName(key) === normalized || normalizeHeroName(definition.name ?? "") === normalized) return key;
    }
    return void 0;
  }
  function normalizeHeroName(name) {
    return name.toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  // analysis/upstream-wos-simulator/simulator/src/prepare.ts
  function prepareBattle(input, config2) {
    const attacker = resolveFighter(input.attacker, "attacker", config2, input.engagement_type);
    const defender = resolveFighter(input.defender, "defender", config2, input.engagement_type);
    const fighters = { attacker, defender };
    const runtimeSkills = buildRuntimeSkills([attacker, defender]);
    const resolved = buildResolved(attacker, defender);
    const preBattleEffects = activatePreBattleEffects(runtimeSkills, input);
    const staticProfile = buildStaticDamageProfile(fighters, preBattleEffects);
    return { input, config: config2, fighters, preBattleEffects, staticProfile, runtimeSkills, resolved };
  }
  function activatePreBattleEffects(runtimeSkills, input) {
    const effects = [];
    for (const skill of runtimeSkills.preBattle) {
      for (const intent of skill.effects) effects.push(activateEffect(skill, intent, 0));
    }
    effects.push(...createInputPassiveEffects(input.attacker.passive, "attacker"));
    effects.push(...createInputPassiveEffects(input.defender.passive, "defender"));
    return effects;
  }
  function createInputPassiveEffects(passive, side) {
    const effects = [];
    if (!passive) return effects;
    for (const stat of ["attack", "defense", "lethality", "health"]) {
      for (const direction of ["up", "down"]) {
        const valuePct = Number(passive[stat]?.[direction] ?? 0);
        if (!Number.isFinite(valuePct) || valuePct <= 0) continue;
        const bucket = `passive.${stat}.${direction}`;
        const effect = {
          source: {
            kind: "input_stat",
            side,
            effectId: `input:${bucket}`
          },
          intent: {
            id: `input:${bucket}`,
            type: bucket,
            value: valuePct
          },
          ownerSide: side,
          kind: "modifier",
          bucketIndex: -1,
          initialValue: valuePct,
          getCurrentValue: constantActiveEffectValue,
          appliesTo: { side, units: ALL_UNIT_MASK },
          appliesVs: { side: oppositeSide(side), units: ALL_UNIT_MASK },
          createdRound: 0,
          startRound: 0,
          duration: {},
          remainingAttackDelay: 0,
          uses: 0,
          sameEffectStacking: "add"
        };
        effects.push(effect);
      }
    }
    return effects;
  }
  function buildResolved(attacker, defender) {
    return {
      attacker: {
        troops: { ...attacker.initialTroops },
        heroes: attacker.heroes,
        troopSkillIds: attacker.troopSkills.map((skill) => skill.id),
        diagnostics: attacker.diagnostics
      },
      defender: {
        troops: { ...defender.initialTroops },
        heroes: defender.heroes,
        troopSkillIds: defender.troopSkills.map((skill) => skill.id),
        diagnostics: defender.diagnostics
      }
    };
  }

  // analysis/upstream-wos-simulator/simulator/src/runtime.ts
  function createRuntime(fighters, rng, skills, staticDamageProfile) {
    return {
      troops: {
        attacker: { ...fighters.attacker.initialTroops },
        defender: { ...fighters.defender.initialTroops }
      },
      effectIndex: createEffectIndex(
        skills.effectGroups,
        skills.damageGroupsByJobShape
      ),
      activateEffectsByRound: [],
      expireEffectsByRound: [],
      delayedDamageByRound: [],
      usedEffects: [],
      primaryUsedEffects: [],
      staticDamageProfile,
      damageScratch: createDamageScratch(),
      rng,
      skills,
      effectActivationCounts: { attacker: 0, defender: 0 },
      extraSkillAttackJobsByEffect: {},
      attackControlCounts: { dodge: 0, no_attack: 0 },
      counters: {
        attacks: { attacker: emptyTroops(), defender: emptyTroops() },
        received: { attacker: emptyTroops(), defender: emptyTroops() }
      }
    };
  }
  function addActiveEffect(runtime, effect) {
    if (!isRuntimeIndexableEffect(effect)) return;
    const window = effectRoundWindow(effect);
    if (!window) {
      indexEffect(runtime.effectIndex, effect);
      return;
    }
    if (window.expirationRound !== void 0) {
      if (window.expirationRound <= window.activationRound) {
        effect.expired = true;
        return;
      }
      scheduleEffect(runtime.expireEffectsByRound, window.expirationRound, effect);
    }
    if (window.activationRound <= effect.createdRound) indexEffect(runtime.effectIndex, effect);
    else scheduleEffect(runtime.activateEffectsByRound, window.activationRound, effect);
  }
  function scheduleEffect(schedule, round, effect) {
    const effects = schedule[round];
    if (effects) effects.push(effect);
    else schedule[round] = [effect];
  }
  function expireScheduledEffects(runtime, round) {
    const expiring = runtime.expireEffectsByRound[round];
    if (!expiring) return;
    for (const effect of expiring) expireActiveEffect(runtime, effect);
    runtime.expireEffectsByRound[round] = void 0;
  }
  function activateScheduledEffects(runtime, round) {
    const activating = runtime.activateEffectsByRound[round];
    if (activating) {
      const shields = [];
      for (const effect of activating) {
        if (effect.expired) continue;
        if (effect.kind === "shield") shields.push(effect);
        else indexEffect(runtime.effectIndex, effect);
      }
      runtime.activateEffectsByRound[round] = shields.length > 0 ? shields : void 0;
    }
  }
  function activateScheduledShields(runtime, round) {
    const shields = runtime.activateEffectsByRound[round];
    if (!shields) return;
    for (const effect of shields) {
      if (!effect.expired) indexEffect(runtime.effectIndex, effect);
    }
    runtime.activateEffectsByRound[round] = void 0;
  }
  function triggerSkills(triggerType, round, skills, runtime, recorder, intent) {
    const activated = [];
    for (const skill of skills) {
      if (!skillMatchesTrigger(skill, triggerType, round, intent)) continue;
      recorder.recordSkillTriggerAttempt(skill);
      if (!chancePasses(skill, runtime.rng)) continue;
      recorder.recordSkillTriggered(skill);
      for (const effectIntent of skill.effects) {
        const effect = activateEffect(skill, effectIntent, round, intent);
        addActiveEffect(runtime, effect);
        activated.push(effect);
        runtime.effectActivationCounts[skill.side] += 1;
        recorder.recordSkillEffectActivated(skill);
      }
    }
    return activated;
  }
  function countsOnDamageEmission(skill) {
    return skill.heroName === "Sonya" && skill.id === "TorrentialImpact" || skill.heroName === "Hendrik" && skill.id === "DragonsHeir" || skill.heroName === "Blanchette" && (skill.id === "BloodHunter" || skill.id === "CrimsonSniper");
  }
  function triggerAttackSkills(round, preparedSkills, runtime, recorder, intent) {
    let deferredEffects;
    for (const prepared of preparedSkills) {
      const { skill } = prepared;
      if (!preparedAttackFrequencyMatches(prepared, intent)) continue;
      recorder.recordSkillTriggerAttempt(skill);
      if (!preparedChancePasses(prepared.probabilityPct, runtime.rng)) continue;
      if (!countsOnDamageEmission(skill)) recorder.recordSkillTriggered(skill);
      for (const effectIntent of prepared.immediateEffects) {
        const effect = activateEffect(skill, effectIntent, round, intent);
        addActiveEffect(runtime, effect);
        runtime.effectActivationCounts[skill.side] += 1;
        recorder.recordSkillEffectActivated(skill);
      }
      if (prepared.deferredEffects) {
        if (deferredEffects) deferredEffects.push(...prepared.deferredEffects);
        else deferredEffects = prepared.deferredEffects.slice();
      }
    }
    return deferredEffects;
  }
  function preparedAttackFrequencyMatches(prepared, intent) {
    const every = prepared.everyAttack;
    if (every === void 0) return true;
    const count = intent.projectedAttackCount;
    const first = prepared.firstAttack ?? every;
    return count >= first && (count - first) % every === 0;
  }
  function preparedChancePasses(probabilityPct, rng) {
    if (probabilityPct <= 0) return false;
    if (probabilityPct >= 100) return true;
    return rng() < probabilityPct / 100;
  }
  function materializeDeferredEffects(plans, round, intent, normalKills, skillKills, sourceAttack, runtime, recorder) {
    if (!plans) return;
    for (const { skill, intent: effectIntent } of plans) {
      const formula = effectIntent.value_formula;
      const basis = formula.source === "trigger.source_attack" ? sourceAttack : formula.source === "trigger.normal_kills" ? normalKills : formula.source === "trigger.skill_kills" ? skillKills : normalKills + skillKills;
      const coefficientPct = Number(effectIntent.value);
      const resolvedValue = basis * coefficientPct / 100;
      if (!Number.isFinite(resolvedValue) || resolvedValue <= 0) continue;
      const effect = activateEffect(skill, effectIntent, round, intent, resolvedValue);
      addActiveEffect(runtime, effect);
      runtime.effectActivationCounts[skill.side] += 1;
      recorder.recordSkillEffectActivated(skill);
    }
  }
  function emptyRoundTargetDamage() {
    return { attacker: emptyTroops(), defender: emptyTroops() };
  }
  function targetExhausted(job, roundStartTroops, roundTargetDamage, ignoredTargetDamage) {
    const available = Math.max(0, roundStartTroops[job.takerSide][job.takerUnit] ?? 0);
    const damaged = roundTargetDamage[job.takerSide][job.takerUnit] - (ignoredTargetDamage?.[job.takerSide][job.takerUnit] ?? 0);
    return ceilIgnoringFloatResidue(Math.max(0, available - damaged)) === 0;
  }
  function capJobToRemainingTarget(result, job, roundStartTroops, roundTargetDamage, recorder) {
    const available = Math.max(0, roundStartTroops[job.takerSide][job.takerUnit] ?? 0);
    const alreadyDamaged = roundTargetDamage[job.takerSide][job.takerUnit];
    const remaining = Math.max(0, available - alreadyDamaged);
    result.kills = Math.min(result.kills, remaining);
    roundTargetDamage[job.takerSide][job.takerUnit] += result.kills;
    recorder.recordFinalKills(result);
  }
  function chargeUsedEffects(runtime) {
    if (runtime.usedEffects.length === 0) return;
    for (const effect of runtime.usedEffects) chargeEffectUse(runtime, effect);
    runtime.usedEffects.length = 0;
    runtime.primaryUsedEffects.length = 0;
  }
  function materializeTriggeredEffects(parent, round, useIntent, runtime, recorder) {
    const skill = parent.sourceSkill;
    if (!skill || !parent.triggerEffects?.length) return [];
    const children = [];
    for (const childIntent of parent.triggerEffects) {
      const child = activateEffect(skill, childIntent, round, useIntent);
      addActiveEffect(runtime, child);
      children.push(child);
      runtime.effectActivationCounts[skill.side] += 1;
      recorder.recordSkillEffectActivated(skill);
    }
    return children;
  }
  function chargeUsedEffectsForJob(runtime, job, recorder) {
    if (runtime.usedEffects.length === 0) return;
    if (runtime.primaryUsedEffects.length > 0) {
      const useIntent = effectUseIntent(job);
      for (const effect of runtime.primaryUsedEffects) {
        materializeTriggeredEffects(effect, job.round, useIntent, runtime, recorder);
      }
    }
    for (const effect of runtime.usedEffects) chargeEffectUse(runtime, effect);
    runtime.usedEffects.length = 0;
    runtime.primaryUsedEffects.length = 0;
  }
  function effectUseIntent(job) {
    return {
      round: job.round,
      source: "normal",
      dealerSide: job.dealerSide,
      dealerUnit: job.dealerUnit,
      takerSide: job.takerSide,
      takerUnit: job.takerUnit,
      orderIndex: 0,
      previousAttackCount: 0,
      projectedAttackCount: 0,
      previousReceivedAttackCount: 0,
      projectedReceivedAttackCount: 0
    };
  }
  function chargeEffectUse(runtime, effect) {
    effect.uses += 1;
    const limit = effectAttackUseLimit(effect);
    if (limit !== void 0 && effect.uses >= limit) expireActiveEffect(runtime, effect);
  }
  function expireActiveEffect(runtime, effect) {
    if (effect.expired) return;
    expireEffectIndex(runtime.effectIndex, effect);
  }

  // analysis/upstream-wos-simulator/simulator/src/extraAttacks.ts
  function countsOnDamageEmission2(skill) {
    return skill.heroName === "Sonya" && skill.id === "TorrentialImpact" || skill.heroName === "Hendrik" && skill.id === "DragonsHeir" || skill.heroName === "Blanchette" && (skill.id === "BloodHunter" || skill.id === "CrimsonSniper");
  }
  function processExtraAttacks(phase, normalAttack, intent, runtime, fighters, damageJobOptions, roundTargetDamage, loopOptions, results) {
    if (runtime.effectIndex.extraAttacks.length === 0) return { totalKills: 0, skillKills: 0 };
    const { round, roundStartTroops } = normalAttack;
    const recorder = damageJobOptions.recorder;
    let totalKills = 0;
    let skillKills = 0;
    let emittedSkills;
    const effects = runtime.effectIndex.extraAttacks.filter(
      (effect) => (phase !== "cancelled" || effect.sourceSkill?.trigger.type === "turn") && extraAttackEffectAppliesToNormalAttack(effect, normalAttack) && advanceEffectAttackDelay(effect)
    );
    for (const effect of effects) {
      const sourceEffectId = effect.source.effectId ?? effect.intent.id;
      let processedJobCount = 0;
      let firstProcessedJob;
      for (const definition of effect.triggerDamageJobs ?? []) {
        const sources = resolveTriggerJobSelector(definition.source, "source", effect, normalAttack, roundStartTroops);
        const targets = resolveTriggerJobSelector(definition.target, "target", effect, normalAttack, roundStartTroops);
        const multiplier = effect.getCurrentValue(round) / 100;
        if (multiplier <= 0) continue;
        for (const source of sources) {
          if (ceilIgnoringFloatResidue(roundStartTroops[source.side][source.unit] ?? 0) <= 0) continue;
          for (const target of targets) {
            if (ceilIgnoringFloatResidue(roundStartTroops[target.side][target.unit] ?? 0) <= 0) continue;
            const job = {
              round,
              kind: definition.damage_kind ?? "skill",
              roundStartTroops,
              dealerSide: source.side,
              dealerUnit: source.unit,
              takerSide: target.side,
              takerUnit: target.unit,
              sourceEffectId,
              sourceMultiplier: multiplier
            };
            if (loopOptions.capRoundKills && targetExhausted(job, roundStartTroops, roundTargetDamage)) continue;
            recorder.recordScheduledDamageJob(job);
            const generated = generateDamageJob(job, fighters, damageJobOptions);
            const result = deliverDamageJob(job, generated, damageJobOptions);
            if (job.kind === "skill") recorder.recordSkillDamageJob(job, effect);
            if (loopOptions.capRoundKills) {
              capJobToRemainingTarget(result, job, roundStartTroops, roundTargetDamage, recorder);
            }
            results.push({ job, result, intent });
            totalKills += result.kills;
            if (job.kind === "skill") {
              skillKills += result.kills;
              runtime.extraSkillAttackJobsByEffect[sourceEffectId] = (runtime.extraSkillAttackJobsByEffect[sourceEffectId] ?? 0) + 1;
            }
            processedJobCount += 1;
            firstProcessedJob ??= job;
            chargeUsedEffectsForJob(runtime, job, recorder);
          }
        }
      }
      if (processedJobCount > 0) {
        const skill = effect.sourceSkill;
        if (skill && effect.uses === 0 && countsOnDamageEmission2(skill)) {
          emittedSkills ??= /* @__PURE__ */ new Set();
          if (!emittedSkills.has(skill)) {
            emittedSkills.add(skill);
            recorder.recordSkillTriggered(skill);
          }
        }
        materializeTriggeredEffects(effect, round, effectUseIntent(firstProcessedJob), runtime, recorder);
        chargeEffectUse(runtime, effect);
        recorder.recordExtraAttack(normalAttack, effect, processedJobCount);
      }
    }
    return { totalKills, skillKills };
  }
  function calculateDelayedDamage(effects, parentUse, fighters, damageJobOptions, runtime, inheritedNextHit) {
    const { round, roundStartTroops } = parentUse;
    const calculateOptions = inheritedNextHit ? { ...damageJobOptions, inheritedNextHit } : damageJobOptions;
    for (const effect of effects) {
      if (effect.expired || effect.intent.type !== "extra_skill_attack") continue;
      const landingRound = Math.max(effect.startRound, round + 1);
      const multiplier = effect.getCurrentValue(round) / 100;
      for (const definition of multiplier > 0 ? effect.triggerDamageJobs ?? [] : []) {
        const sources = resolveTriggerJobSelector(definition.source, "source", effect, parentUse, roundStartTroops);
        const targets = resolveTriggerJobSelector(definition.target, "target", effect, parentUse, roundStartTroops);
        for (const source of sources) {
          if (ceilIgnoringFloatResidue(roundStartTroops[source.side][source.unit] ?? 0) <= 0) continue;
          for (const target of targets) {
            if (ceilIgnoringFloatResidue(roundStartTroops[target.side][target.unit] ?? 0) <= 0) continue;
            const job = {
              round,
              kind: definition.damage_kind ?? "skill",
              roundStartTroops,
              dealerSide: source.side,
              dealerUnit: source.unit,
              takerSide: target.side,
              takerUnit: target.unit,
              sourceEffectId: effect.source.effectId ?? effect.intent.id,
              sourceMultiplier: multiplier
            };
            const generated = detachGeneratedDamage(generateDamageJob(job, fighters, calculateOptions));
            chargeUsedEffectsForJob(runtime, job, damageJobOptions.recorder);
            const landing = runtime.delayedDamageByRound[landingRound];
            const pending = { job, generated, effect };
            if (landing) landing.push(pending);
            else runtime.delayedDamageByRound[landingRound] = [pending];
          }
        }
      }
      expireActiveEffect(runtime, effect);
    }
  }
  function landDelayedDamage(round, runtime, roundStartTroops, roundTargetDamage, loopOptions, damageJobOptions, results) {
    const landing = runtime.delayedDamageByRound[round];
    if (!landing) return;
    runtime.delayedDamageByRound[round] = void 0;
    const { recorder } = damageJobOptions;
    const deliverOptions = { ...damageJobOptions, capToTakerTroops: false };
    for (const { job, generated, effect } of landing) {
      const deliveryJob = { ...job, round, calculationRound: job.round, roundStartTroops };
      if (targetExhausted(deliveryJob, roundStartTroops, roundTargetDamage)) continue;
      recorder.recordScheduledDamageJob(deliveryJob);
      const result = deliverDamageJob(deliveryJob, generated, deliverOptions);
      chargeUsedEffectsForJob(runtime, deliveryJob, recorder);
      if (loopOptions.capRoundKills) {
        capJobToRemainingTarget(result, deliveryJob, roundStartTroops, roundTargetDamage, recorder);
      } else if (loopOptions.capJobKills) {
        result.kills = Math.min(result.kills, Math.max(0, roundStartTroops[deliveryJob.takerSide][deliveryJob.takerUnit] ?? 0));
        recorder.recordFinalKills(result);
      }
      if (deliveryJob.kind === "skill") {
        recorder.recordSkillDamageJob(deliveryJob, effect);
        const sourceEffectId = effect.source.effectId ?? effect.intent.id;
        runtime.extraSkillAttackJobsByEffect[sourceEffectId] = (runtime.extraSkillAttackJobsByEffect[sourceEffectId] ?? 0) + 1;
      }
      results.push({ job: deliveryJob, result, intent: effectUseIntent(deliveryJob) });
    }
  }
  function extraAttackEffectAppliesToNormalAttack(effect, normalAttack) {
    return effect.appliesTo.side === normalAttack.dealerSide && unitMaskHas(effect.appliesTo.units, normalAttack.dealerUnit) && effect.appliesVs.side === normalAttack.takerSide && unitMaskHas(effect.appliesVs.units, normalAttack.takerUnit);
  }
  function resolveTriggerJobSelector(selector, role, effect, normalAttack, roundStartTroops) {
    if (selector === "use.source" || selector === "parent.use.source") return [{ side: normalAttack.dealerSide, unit: normalAttack.dealerUnit }];
    if (selector === "use.target" || selector === "parent.use.target") return [{ side: normalAttack.takerSide, unit: normalAttack.takerUnit }];
    if (selector === "effect.applies_to") return unitsFromMask(effect.appliesTo.units).map((unit) => ({ side: effect.appliesTo.side, unit }));
    if (selector === "effect.applies_vs") return unitsFromMask(effect.appliesVs.units).map((unit) => ({ side: effect.appliesVs.side, unit }));
    if (selector === "enemy.living") return livingUnits(normalAttack.takerSide, roundStartTroops);
    if (selector === "self.living") return livingUnits(normalAttack.dealerSide, roundStartTroops);
    const units4 = unitListFromSelector(selector);
    if (!units4) {
      throw new Error(`trigger_damage_jobs ${role} selector is required and must be a supported selector, got ${JSON.stringify(selector)}`);
    }
    const fallbackSide = role === "source" ? normalAttack.dealerSide : normalAttack.takerSide;
    return units4.map((unit) => ({ side: fallbackSide, unit }));
  }
  function livingUnits(side, roundStartTroops) {
    return UNIT_TYPES.filter((unit) => ceilIgnoringFloatResidue(roundStartTroops[side][unit] ?? 0) > 0).map((unit) => ({ side, unit }));
  }
  function unitListFromSelector(selector) {
    if (Array.isArray(selector)) {
      try {
        return selector.map((entry) => normalizeUnitType(String(entry)));
      } catch {
        return void 0;
      }
    }
    if (typeof selector === "string") {
      try {
        return [normalizeUnitType(selector)];
      } catch {
        return void 0;
      }
    }
    return void 0;
  }

  // analysis/upstream-wos-simulator/simulator/src/simulator.ts
  var DEFAULT_MAX_ROUNDS = 1500;
  function runPreparedReference(compiled, seed, options = {}) {
    const runInput = seed === void 0 ? compiled.input : { ...compiled.input, seed };
    return buildBattleResult(runBattle(runInput, compiled.config, options, compiled), compiled.resolved);
  }
  function buildBattleResult(run, resolved) {
    const { fighters, runtime } = run;
    return {
      winner: run.winner,
      rounds: run.rounds,
      remaining: { attacker: ceilTroops(runtime.troops.attacker), defender: ceilTroops(runtime.troops.defender) },
      attacks: run.attacks,
      skillReport: run.skillReport,
      resolved: resolved ?? buildResolved(fighters.attacker, fighters.defender),
      effectActivationCounts: runtime.effectActivationCounts,
      extraSkillAttackJobsByEffect: runtime.extraSkillAttackJobsByEffect,
      attackControlCounts: runtime.attackControlCounts,
      randomness: runtime.skills.randomness,
      trace: run.trace
    };
  }
  function setupRuntime(fighters, seed, recorder, runtimeSkills, staticProfile, preBattleEffects, rng) {
    const runtime = createRuntime(fighters, rng ?? createSeededRng(seed), runtimeSkills, staticProfile);
    recorder.recordStaticProfile(fighters, preBattleEffects);
    recordPreBattleSkills(runtime, recorder);
    triggerSkills("battle_start", 0, runtime.skills.battleStart, runtime, recorder);
    return runtime;
  }
  function recordPreBattleSkills(runtime, recorder) {
    for (const skill of runtime.skills.preBattle) {
      recorder.recordSkillTriggerAttempt(skill);
      recorder.recordSkillTriggered(skill);
      for (const _effect of skill.effects) {
        runtime.effectActivationCounts[skill.side] += 1;
        recorder.recordSkillEffectActivated(skill);
      }
    }
  }
  function runBattle(input, config2, options, prepared, loopOptions = { capRoundKills: true, capJobKills: true, commitLosses: true }) {
    const attacker = prepared ? prepared.fighters.attacker : resolveFighter(input.attacker, "attacker", config2, input.engagement_type);
    const defender = prepared ? prepared.fighters.defender : resolveFighter(input.defender, "defender", config2, input.engagement_type);
    const fighters = { attacker, defender };
    const runtimeSkills = prepared?.runtimeSkills ?? buildRuntimeSkills([attacker, defender]);
    const preBattleEffects = prepared?.preBattleEffects ?? activatePreBattleEffects(runtimeSkills, input);
    const staticProfile = prepared?.staticProfile ?? buildStaticDamageProfile(fighters, preBattleEffects);
    const recorder = recorderFor(options, fighters);
    const runtime = setupRuntime(fighters, input.seed ?? "simulator-default", recorder, runtimeSkills, staticProfile, preBattleEffects, options.rng);
    return runLoop(input, fighters, runtime, recorder, options, loopOptions);
  }
  function recorderFor(options, fighters) {
    return createRecorder(
      options.mode ?? "standard",
      [fighters.attacker, fighters.defender],
      () => buildResolved(fighters.attacker, fighters.defender),
      options.detailedEffects
    );
  }
  function runLoop(input, fighters, runtime, recorder, options, loopOptions) {
    const maxRounds = input.maxRounds ?? DEFAULT_MAX_ROUNDS;
    const useEffectsOnCancel = {
      dodge: options.useEffectsOnDodge ?? true,
      no_attack: options.useEffectsOnNoAttack ?? true
    };
    const initialArmyCount = minInitialArmy(fighters);
    const damageJobOptions = {
      recorder,
      effectIndex: runtime.effectIndex,
      staticDamageProfile: runtime.staticDamageProfile,
      scratch: runtime.damageScratch,
      capToTakerTroops: loopOptions.capJobKills,
      usedEffects: runtime.usedEffects,
      primaryUsedEffects: runtime.primaryUsedEffects,
      minInitialArmy: initialArmyCount
    };
    let rounds = 0;
    let score = 0;
    for (let round = 1; round <= maxRounds; round += 1) {
      if (winnerFor(runtime.troops)) break;
      rounds = round;
      const roundStartTroops = snapshotTroops(runtime.troops);
      const intents = [];
      const results = [];
      const cancelled = [];
      const roundTargetDamage = emptyRoundTargetDamage();
      expireScheduledEffects(runtime, round);
      landDelayedDamage(round, runtime, roundStartTroops, roundTargetDamage, loopOptions, damageJobOptions, results);
      if (loopOptions.scoreSide) score += scoreFor(results, loopOptions.scoreSide);
      const landedTargetDamage = snapshotTroops(roundTargetDamage);
      activateScheduledEffects(runtime, round);
      triggerRoundStartSkills(round, runtime, recorder);
      activateEngagementSkills(round, runtime, recorder, roundStartTroops);
      fireTurnStartCarriers(round, fighters, runtime, recorder, damageJobOptions, roundStartTroops);
      activateScheduledShields(runtime, round);
      const orderIndexBySide = { attacker: 0, defender: 0 };
      for (const dealerUnit of UNIT_TYPES) {
        for (const side of ["attacker", "defender"]) {
          const takerSide = oppositeSide(side);
          if (ceilIgnoringFloatResidue(roundStartTroops[side][dealerUnit] ?? 0) <= 0) continue;
          const ordered = orderFromEffects(dealerUnit, side, runtime.effectIndex, true);
          const takerUnit = firstLivingUnit(ordered?.order ?? UNIT_TYPES, takerSide, roundStartTroops);
          if (!takerUnit) continue;
          const intent = makeNormalIntent(
            round,
            side,
            dealerUnit,
            takerSide,
            takerUnit,
            orderIndexBySide[side],
            runtime
          );
          intents.push(intent);
          orderIndexBySide[side] += 1;
          if (ordered) {
            materializeTriggeredEffects(ordered.effect, round, intent, runtime, recorder);
            chargeEffectUse(runtime, ordered.effect);
            recorder.recordBattleOrder(intent, ordered.effect, takerUnit);
          }
          const job = normalJob(intent, roundStartTroops);
          if (loopOptions.capRoundKills && targetExhausted(job, roundStartTroops, roundTargetDamage, landedTargetDamage)) continue;
          const noAttack = applicableControl(job, runtime, "no_attack");
          if (noAttack) {
            const control = noAttack;
            runtime.attackControlCounts.no_attack += 1;
            materializeTriggeredEffects(control.effect, round, intent, runtime, recorder);
            if (useEffectsOnCancel.no_attack) chargeCancelledAttack(job, control.effect, control.attackDurationEffects, runtime);
            cancelled.push({ intent, control });
            if (!control.blocksTurnAttacks) {
              const extraAttacks2 = processExtraAttacks("cancelled", job, intent, runtime, fighters, damageJobOptions, roundTargetDamage, loopOptions, results);
              if (loopOptions.scoreSide && job.dealerSide === loopOptions.scoreSide.dealerSide && job.takerSide === loopOptions.scoreSide.takerSide) {
                score += extraAttacks2.totalKills;
              }
            }
            continue;
          }
          const matchingTriggerSkills = runtime.skills.attackDeclaredByJobShape[damageJobShapeSlot("normal", intent.dealerSide, intent.dealerUnit, intent.takerSide, intent.takerUnit)];
          const deferredEffects = matchingTriggerSkills ? triggerAttackSkills(round, matchingTriggerSkills, runtime, recorder, intent) : void 0;
          const dodge = applicableControl(job, runtime, "dodge");
          const triggeredChildren = fireApplicableCarriers(round, job, intent, runtime, recorder);
          let normalKills = 0;
          let normalNextHit = [];
          if (dodge) {
            runtime.attackControlCounts.dodge += 1;
            materializeTriggeredEffects(dodge.effect, round, intent, runtime, recorder);
            if (useEffectsOnCancel.dodge) chargeCancelledAttack(job, dodge.effect, dodge.attackDurationEffects, runtime);
          } else {
            recorder.recordScheduledDamageJob(job);
            const generated = generateDamageJob(job, fighters, damageJobOptions);
            const normalResult = deliverDamageJob(job, generated, damageJobOptions);
            if (loopOptions.capRoundKills) capJobToRemainingTarget(normalResult, job, roundStartTroops, roundTargetDamage, recorder);
            normalKills = normalResult.kills;
            if (loopOptions.scoreSide && job.dealerSide === loopOptions.scoreSide.dealerSide && job.takerSide === loopOptions.scoreSide.takerSide) {
              score += normalResult.kills;
            }
            normalNextHit = appliedNextHitModifiers(runtime.usedEffects, round);
            chargeUsedEffectsForJob(runtime, job, recorder);
            results.push({ job, result: normalResult, intent });
          }
          calculateDelayedDamage(triggeredChildren, job, fighters, damageJobOptions, runtime, normalNextHit);
          advanceNormalAttackCounters(intent, runtime);
          const extraAttacks = processExtraAttacks("immediate", job, intent, runtime, fighters, damageJobOptions, roundTargetDamage, loopOptions, results);
          if (loopOptions.scoreSide && job.dealerSide === loopOptions.scoreSide.dealerSide && job.takerSide === loopOptions.scoreSide.takerSide) {
            score += extraAttacks.totalKills;
          }
          if (deferredEffects) {
            materializeDeferredEffects(
              deferredEffects,
              round,
              intent,
              normalKills,
              extraAttacks.skillKills,
              sourceAttackProtectionBasis(job, fighters, initialArmyCount),
              runtime,
              recorder
            );
          }
          if (dodge) recorder.recordDodged(intent, job, dodge.effect);
        }
      }
      if (loopOptions.commitLosses) commitRound(results, runtime);
      for (const entry of cancelled) recorder.recordCancelled(entry.intent, entry.control.effect, "no_attack");
      for (const entry of results) recorder.recordDamageJob(entry.job, entry.result, entry.intent);
      recorder.recordRound(round, roundStartTroops, intents);
    }
    const winner = winnerFor(runtime.troops) ?? "draw";
    return {
      fighters,
      runtime,
      winner,
      rounds,
      attacks: recorder.attacks,
      trace: recorder.trace,
      skillReport: recorder.skillReport,
      score
    };
  }
  function sourceAttackProtectionBasis(job, fighters, initialArmyCount) {
    const livingTroopCount = Math.min(
      ceilIgnoringFloatResidue(Math.max(0, job.roundStartTroops[job.dealerSide][job.dealerUnit] ?? 0)),
      initialArmyCount
    );
    const fighter = fighters[job.dealerSide];
    const base = unitBaseStats(fighter, job.dealerUnit);
    const bonuses = unitPlayerBonuses(fighter, job.dealerUnit);
    const attack = base.attack * (1 + bonuses.attack / 100);
    const health = base.health * (1 + bonuses.health / 100);
    return health > 0 ? Math.sqrt(livingTroopCount) * attack / health : 0;
  }
  var DREAM_MARK_SKILLS = /* @__PURE__ */ new Set(["NightmareTrace", "Dreamcatcher", "Dreamslice"]);
  function isDreamMarkSkill(skill) {
    return skill.heroName === "Renee" && DREAM_MARK_SKILLS.has(skill.id);
  }
  function countsOnDamageEmission3(skill) {
    return skill.heroName === "Sonya" && skill.id === "TorrentialImpact" || skill.heroName === "Hendrik" && skill.id === "DragonsHeir" || skill.heroName === "Blanchette" && (skill.id === "BloodHunter" || skill.id === "CrimsonSniper");
  }
  function triggerRoundStartSkills(round, runtime, recorder) {
    const activated = [];
    for (const prepared of runtime.skills.roundStart) {
      if (!preparedRoundFrequencyMatches(prepared, round)) continue;
      const { skill } = prepared;
      recorder.recordSkillTriggerAttempt(skill);
      if (!preparedChancePasses(prepared.probabilityPct, runtime.rng)) continue;
      if (!isDreamMarkSkill(skill) && !countsOnDamageEmission3(skill)) recorder.recordSkillTriggered(skill);
      for (const effectIntent of skill.effects) {
        const effect = activateEffect(skill, effectIntent, round);
        addActiveEffect(runtime, effect);
        activated.push(effect);
        runtime.effectActivationCounts[skill.side] += 1;
        recorder.recordSkillEffectActivated(skill);
      }
    }
    return activated;
  }
  function preparedRoundFrequencyMatches(prepared, round) {
    const every = prepared.everyTurn;
    if (every === void 0) return true;
    const first = prepared.firstTurn ?? every;
    return round >= first && (round - first) % every === 0;
  }
  function makeNormalIntent(round, dealerSide, dealerUnit, takerSide, takerUnit, orderIndex, runtime) {
    const previousAttackCount = runtime.counters.attacks[dealerSide][dealerUnit];
    const previousReceivedAttackCount = runtime.counters.received[takerSide][takerUnit];
    return {
      round,
      source: "normal",
      dealerSide,
      dealerUnit,
      takerSide,
      takerUnit,
      orderIndex,
      previousAttackCount,
      projectedAttackCount: previousAttackCount + 1,
      previousReceivedAttackCount,
      projectedReceivedAttackCount: previousReceivedAttackCount + 1
    };
  }
  function firstLivingUnit(order, side, roundStartTroops) {
    return order.find((unit) => ceilIgnoringFloatResidue(roundStartTroops[side][unit] ?? 0) > 0);
  }
  function orderFromEffects(dealerUnit, dealerSide, index, advanceAttackDelay) {
    for (const effect of index.battleOrder) {
      if (effect.appliesTo.side !== dealerSide || !unitMaskHas(effect.appliesTo.units, dealerUnit)) continue;
      const order = effect.attackOrder;
      if (!order) continue;
      if (advanceAttackDelay ? !advanceEffectAttackDelay(effect) : !isEffectAttackReady(effect)) continue;
      return { order, effect };
    }
    return void 0;
  }
  function applicableControl(job, runtime, reason) {
    const attackDurationEffects = [];
    let selected;
    let blocksTurnAttacks = false;
    for (const effect of runtime.effectIndex.controls) {
      if (controlType(effect) !== reason) continue;
      if (!controlEffectApplies(effect, job, reason)) continue;
      if (!advanceEffectAttackDelay(effect)) continue;
      if (hasAttackDurationConstraint(effect)) attackDurationEffects.push(effect);
      blocksTurnAttacks ||= reason === "no_attack" && effect.ownerSide !== job.dealerSide;
      selected = {
        effect,
        reason,
        attackDurationEffects,
        blocksTurnAttacks
      };
    }
    return selected;
  }
  function controlType(effect) {
    const type = effect.intent.type;
    if (type === "dodge" || type === "no_attack") return type;
    throw new Error(`control effect ${effect.intent.id} has unsupported type ${JSON.stringify(type)}`);
  }
  function controlEffectApplies(effect, job, control) {
    const appliesToSide = control === "no_attack" ? job.dealerSide : job.takerSide;
    const appliesToUnit = control === "no_attack" ? job.dealerUnit : job.takerUnit;
    if (effect.appliesTo.side !== appliesToSide || !unitMaskHas(effect.appliesTo.units, appliesToUnit)) return false;
    const appliesVsSide = control === "no_attack" ? job.takerSide : job.dealerSide;
    const appliesVsUnit = control === "no_attack" ? job.takerUnit : job.dealerUnit;
    return effect.appliesVs.side === appliesVsSide && unitMaskHas(effect.appliesVs.units, appliesVsUnit);
  }
  function fireApplicableCarriers(round, job, intent, runtime, recorder) {
    const carriers = runtime.effectIndex.carriers;
    const originalCount = carriers.length;
    const children = [];
    let index = 0;
    for (let inspected = 0; inspected < originalCount; inspected += 1) {
      const carrier = carriers[index];
      if (!carrier) break;
      const matches = carrier.appliesTo.side === job.dealerSide && unitMaskHas(carrier.appliesTo.units, job.dealerUnit) && carrier.appliesVs.side === job.takerSide && unitMaskHas(carrier.appliesVs.units, job.takerUnit) && advanceEffectAttackDelay(carrier);
      if (matches) {
        children.push(...materializeTriggeredEffects(carrier, round, intent, runtime, recorder));
        chargeEffectUse(runtime, carrier);
      }
      if (carriers[index] === carrier) index += 1;
    }
    return children;
  }
  function activateEngagementSkills(round, runtime, recorder, roundStartTroops) {
    for (const { skill, probabilityPct } of runtime.skills.engagement) {
      const trigger = compiledTriggerForSkill(skill);
      const side = trigger.source.side;
      for (const dealerUnit of UNIT_TYPES) {
        if (!unitMaskHas(trigger.source.units, dealerUnit)) continue;
        const takerUnit = engagedTarget(dealerUnit, side, runtime, roundStartTroops);
        if (!takerUnit || trigger.target.side !== oppositeSide(side) || !unitMaskHas(trigger.target.units, takerUnit)) continue;
        recorder.recordSkillTriggerAttempt(skill);
        if (!preparedChancePasses(probabilityPct, runtime.rng)) continue;
        recorder.recordSkillTriggered(skill);
        const intent = makeNormalIntent(round, side, dealerUnit, oppositeSide(side), takerUnit, 0, runtime);
        for (const effectIntent of skill.effects) {
          if (effectIntent.engaged_with && !effectIntent.engaged_with.includes(takerUnit)) continue;
          addActiveEffect(runtime, activateEffect(skill, effectIntent, round, intent));
          runtime.effectActivationCounts[skill.side] += 1;
          recorder.recordSkillEffectActivated(skill);
        }
      }
    }
  }
  function engagedTarget(dealerUnit, side, runtime, roundStartTroops) {
    if (ceilIgnoringFloatResidue(roundStartTroops[side][dealerUnit] ?? 0) <= 0) return void 0;
    const ordered = orderFromEffects(dealerUnit, side, runtime.effectIndex, false);
    return firstLivingUnit(ordered?.order ?? UNIT_TYPES, oppositeSide(side), roundStartTroops);
  }
  function fireTurnStartCarriers(round, fighters, runtime, recorder, damageJobOptions, roundStartTroops) {
    const carriers = runtime.effectIndex.carriers.filter(
      (carrier) => carrier.createdRound === round && carrier.sourceSkill?.trigger.type === "turn"
    );
    if (carriers.length === 0) return;
    const countedMarks = /* @__PURE__ */ new Set();
    for (const carrier of carriers) {
      const side = carrier.appliesTo.side;
      const dealerUnit = UNIT_TYPES.find(
        (unit) => unitMaskHas(carrier.appliesTo.units, unit) && ceilIgnoringFloatResidue(roundStartTroops[side][unit] ?? 0) > 0
      );
      const takerSide = oppositeSide(side);
      const takerUnit = dealerUnit ? engagedTarget(dealerUnit, side, runtime, roundStartTroops) : void 0;
      if (!dealerUnit || !takerUnit || !unitMaskHas(carrier.appliesVs.units, takerUnit) || blockedByEnemyControl(runtime, side, dealerUnit)) {
        expireActiveEffect(runtime, carrier);
        continue;
      }
      const intent = makeNormalIntent(round, side, dealerUnit, takerSide, takerUnit, 0, runtime);
      const children = materializeTriggeredEffects(carrier, round, intent, runtime, recorder);
      const skill = carrier.sourceSkill;
      if (skill && children.length > 0 && isDreamMarkSkill(skill) && !countedMarks.has(skill)) {
        recorder.recordSkillTriggered(skill);
        countedMarks.add(skill);
      }
      chargeEffectUse(runtime, carrier);
      calculateDelayedDamage(children, normalJob(intent, roundStartTroops), fighters, damageJobOptions, runtime);
    }
  }
  function blockedByEnemyControl(runtime, side, unit) {
    return runtime.effectIndex.controls.some(
      (effect) => controlType(effect) === "no_attack" && effect.ownerSide !== side && effect.appliesTo.side === side && unitMaskHas(effect.appliesTo.units, unit) && isEffectAttackReady(effect)
    );
  }
  function scoreFor(results, scoreSide) {
    let kills = 0;
    for (const { job, result } of results) {
      if (job.dealerSide === scoreSide.dealerSide && job.takerSide === scoreSide.takerSide) kills += result.kills;
    }
    return kills;
  }
  function advanceNormalAttackCounters(intent, runtime) {
    runtime.counters.attacks[intent.dealerSide][intent.dealerUnit] += 1;
    runtime.counters.received[intent.takerSide][intent.takerUnit] += 1;
  }
  function normalJob(intent, roundStartTroops) {
    return {
      round: intent.round,
      kind: "normal",
      roundStartTroops,
      dealerSide: intent.dealerSide,
      dealerUnit: intent.dealerUnit,
      takerSide: intent.takerSide,
      takerUnit: intent.takerUnit,
      sourceMultiplier: 1
    };
  }
  function commitRound(results, runtime) {
    const losses = { attacker: emptyTroops(), defender: emptyTroops() };
    for (const { job, result } of results) {
      losses[job.takerSide][job.takerUnit] += result.kills;
    }
    for (const side of ["attacker", "defender"]) {
      for (const unit of UNIT_TYPES) {
        const remaining = Math.max(0, runtime.troops[side][unit] - losses[side][unit]);
        runtime.troops[side][unit] = ceilIgnoringFloatResidue(remaining) === 0 ? 0 : remaining;
      }
    }
  }
  function chargeCancelledAttack(job, winningControl, controlEffects, runtime) {
    const used = runtime.usedEffects;
    for (const group of runtime.effectIndex.damageGroupsByJobShape[damageJobSlot(job)]) {
      for (const effect of runtime.effectIndex.liveEffectsByGroup[group.ordinal]) {
        if (!advanceEffectAttackDelay(effect)) continue;
        if (hasAttackDurationConstraint(effect)) used.push(effect);
      }
    }
    for (const effect of runtime.effectIndex.shields) {
      if (!shieldEffectApplies(effect, job) || !advanceEffectAttackDelay(effect)) continue;
      if (hasAttackDurationConstraint(effect)) used.push(effect);
    }
    for (const effect of controlEffects) used.push(effect);
    if (!controlEffects.includes(winningControl)) used.push(winningControl);
    chargeUsedEffects(runtime);
  }
  function winnerFor(troops) {
    const attackerAlive = UNIT_TYPES.some((unit) => ceilIgnoringFloatResidue(troops.attacker[unit]) > 0);
    const defenderAlive = UNIT_TYPES.some((unit) => ceilIgnoringFloatResidue(troops.defender[unit]) > 0);
    if (attackerAlive && !defenderAlive) return "attacker";
    if (defenderAlive && !attackerAlive) return "defender";
    if (!attackerAlive && !defenderAlive) return "draw";
    return void 0;
  }
  function snapshotTroops(troops) {
    return {
      attacker: { ...troops.attacker },
      defender: { ...troops.defender }
    };
  }
  function ceilTroops(troops) {
    return Object.fromEntries(
      UNIT_TYPES.map((unit) => [unit, ceilIgnoringFloatResidue(troops[unit] ?? 0)])
    );
  }

  // analysis/hero-browser-initial-pool-v5-20261118/generated-validation.mjs
  var catalog = { "Jeronimo": { "label": "\u8D6B\u7F57\u5C3C\u83AB", "aliases": ["\u5C3C\u83AB", "\u8D6B\u7F57\u5C3C\u83AB"], "skills": ["BattleManifesto", "Swordmentor", "EXpertSwordsmanship"], "evidence": "One approximate large-army user result; full mechanism unvalidated" }, "Alonso": { "label": "\u963F\u9686\u7D22", "aliases": ["\u963F\u9686\u7D22", "\u6E14\u592B"], "skills": ["Onslaught", "IronStrength", "PoisonHarpoon"], "evidence": "Five small-army trio reports; target/timing supplied by user; reduction formula unsettled" }, "Molly": { "label": "\u8309\u8389", "aliases": ["\u8309\u8389"], "skills": ["CallingOfTheStorm", "IceDominion", "YouthfulRage"], "evidence": "Five small-army trio reports; arbitrary combinations unvalidated" }, "Flint": { "label": "\u5F17\u6797\u7279", "aliases": ["\u5F17\u6797\u7279"], "skills": ["Pyromaniac", "BurningResolve", "Immolation"], "evidence": "Two fixed-hero reports plus five trio reports" }, "Patrick": { "label": "\u5E15\u7279\u91CC\u514B", "aliases": ["\u5E15\u7279\u91CC\u514B"], "skills": ["SuperNutrients", "CaloricBooster"], "evidence": "One fixed-hero small-army report" }, "Jessie": { "label": "\u6770\u897F", "aliases": ["\u6770\u897F"], "skills": ["StandOfArms", "Bulwarks"], "evidence": "Two fixed-hero small-army reports" }, "Seo-yoon": { "label": "\u4E66\u5141", "aliases": ["\u4E66\u5141"], "skills": ["RallyingBeat"], "evidence": "Two reports; hospital treatment-speed skill explicitly excluded from combat" }, "Jasser": { "label": "\u6770\u585E\u5C14", "aliases": ["\u6770\u585E\u5C14"], "skills": ["TacticalGenius"], "evidence": "Two reports; research-speed skill explicitly excluded from combat" }, "Bahiti": { "label": "\u5DF4\u5E0C\u63D0", "aliases": ["\u5DF4\u5E0C\u63D0"], "skills": ["SixthSense", "Fluorescence"], "evidence": "Eight solo and three dual-hero reports; Volley interaction and incremental credit remain imperfect" }, "Natalia": { "label": "\u5A1C\u5854\u8389\u4E9A", "aliases": ["\u5A1C\u5854\u8389\u4E9A", "\u718A\u59B9"], "skills": ["WildlingRoar", "QueenOfTheWild", "CallOfTheWild"], "evidence": "Five solo and three dual-hero reports" }, "Mia": { "label": "\u7C73\u5A05", "aliases": ["\u7C73\u5A05"], "skills": ["BadLuckStreak", "LuckyCharm", "RitualDeciphering"], "evidence": "Candidate-only addition: reference text/value audit; timing, stacking and combined damage not empirically validated" }, "Hector": { "label": "\u8D6B\u514B\u6258", "aliases": ["\u8D6B\u514B\u6258"], "skills": ["SurvivalInstincts", "Rampant", "Blitz"], "evidence": "Candidate-only addition: reference text/value audit; timing, stacking and combined damage not empirically validated" }, "Bradley": { "label": "\u5E03\u62C9\u5FB7\u5229", "aliases": ["\u5E03\u62C9\u5FB7\u5229"], "skills": ["VeteransMight", "PowerShot", "TacticalAssistance"], "evidence": "Candidate-only addition: reference text/value audit; timing, stacking and combined damage not empirically validated" }, "Cloris": { "label": "\u514B\u52B3\u745E\u65AF", "aliases": ["\u514B\u52B3\u745E\u65AF"], "skills": [], "native_hero_id": 50003, "rarity": "\u84DD", "generation": 0, "noncombat_skills": [{ "slot": 1, "native_skill_id": 500034, "name": "\u738B\u724C\u730E\u4EBA", "description": "\u514B\u52B3\u745E\u65AF\u662F\u51B0\u539F\u4E0A\u6700\u597D\u7684\u730E\u4EBA\uFF0C\u51ED\u501F\u5979\u7684\u6280\u827A\uFF0C\u57CE\u9547\u730E\u4EBA\u5C0F\u5C4B\u7684\u4EA7\u91CF\u63D0\u5347<color=#00f183>%{n1}%</color>\u3002", "values": [5, 10, 15, 20, 25], "included_in_damage": false }, { "slot": 2, "native_skill_id": 500035, "name": "\u8089\u98DF\u8005", "description": "\u514B\u52B3\u745E\u65AF\u5BF9\u51B0\u539F\u52A8\u7269\u7684\u4E60\u6027\u4E86\u5982\u6307\u638C\uFF0C\u51FA\u5F81\u65F6\u80FD\u4F7F\u751F\u8089\u91C7\u96C6\u901F\u5EA6\u63D0\u5347<color=#00f183>%{n1}%</color>\u3002", "values": [5, 10, 15, 20, 25], "included_in_damage": false }], "troop_type": "marksman", "evidence": "Archived reference and official-client values checked; no new isolated server-mechanism validation. Panel-only heroes add no combat effects." }, "Smith": { "label": "\u53F2\u5BC6\u65AF", "aliases": ["\u53F2\u5BC6\u65AF"], "skills": [], "native_hero_id": 50001, "rarity": "\u84DD", "generation": 0, "noncombat_skills": [{ "slot": 1, "native_skill_id": 500014, "name": "\u8D81\u70ED\u6253\u94C1", "description": "\u53F2\u5BC6\u65AF\u5C06\u5BF9\u953B\u9020\u7684\u70ED\u5FF1\u4F20\u9012\u7ED9\u5927\u5BB6\uFF0C\u4F7F\u57CE\u9547\u5185\u94C1\u77FF\u5382\u7684\u4EA7\u91CF\u63D0\u5347<color=#00f183>%{n1}%</color>\u3002", "values": [5, 10, 15, 20, 25], "included_in_damage": false }, { "slot": 2, "native_skill_id": 500015, "name": "\u94C1\u5320\u7CBE\u795E", "description": "\u53F2\u5BC6\u65AF\u4E0E\u94C1\u77FF\u4E4B\u95F4\u5B58\u5728\u7740\u67D0\u79CD\u795E\u5947\u7684\u201C\u4EB2\u548C\u5173\u7CFB\u201D\uFF0C\u51FA\u5F81\u65F6\u94C1\u77FF\u91C7\u96C6\u901F\u5EA6\u63D0\u5347<color=#00f183>%{n1}%</color>\u3002", "values": [5, 10, 15, 20, 25], "included_in_damage": false }], "troop_type": "infantry", "evidence": "Archived reference and official-client values checked; no new isolated server-mechanism validation. Panel-only heroes add no combat effects." }, "Eugene": { "label": "\u5C24\u91D1", "aliases": ["\u5C24\u91D1"], "skills": [], "native_hero_id": 5e4, "rarity": "\u84DD", "generation": 0, "noncombat_skills": [{ "slot": 1, "native_skill_id": 500004, "name": "\u7956\u4F20\u6280\u827A", "description": "\u5C24\u91D1\u51ED\u501F\u7CBE\u6E5B\u7684\u4F10\u6728\u6280\u5DE7\uFF0C\u4F7F\u57CE\u9547\u5185\u4F10\u6728\u573A\u7684\u4EA7\u91CF\u63D0\u5347<color=#00f183>%{n1}%</color>\u3002", "values": [5, 10, 15, 20, 25], "included_in_damage": false }, { "slot": 2, "native_skill_id": 500005, "name": "\u4F10\u6728\u5927\u5E08", "description": "\u5C24\u91D1\u603B\u80FD\u4E13\u6CE8\u4E8E\u6728\u6750\u7684\u780D\u4F10\u548C\u91C7\u96C6\u5DE5\u4F5C\uFF1B\u51FA\u5F81\u65F6\u6728\u6750\u91C7\u96C6\u901F\u5EA6\u63D0\u5347<color=#00f183>%{n1}%</color>\u3002", "values": [5, 10, 15, 20, 25], "included_in_damage": false }], "troop_type": "infantry", "evidence": "Archived reference and official-client values checked; no new isolated server-mechanism validation. Panel-only heroes add no combat effects." }, "Charlie": { "label": "\u67E5\u7406", "aliases": ["\u67E5\u7406"], "skills": [], "native_hero_id": 50002, "rarity": "\u84DD", "generation": 0, "noncombat_skills": [{ "slot": 1, "native_skill_id": 500024, "name": "\u7206\u7834\u4E13\u7CBE", "description": "\u67E5\u7406\u51ED\u501F\u4E30\u5BCC\u7684\u7ECF\u9A8C\u5BF9\u77FF\u533A\u8FDB\u884C\u7CBE\u51C6\u7206\u7834\uFF0C\u4F7F\u57CE\u9547\u5185\u7164\u77FF\u5382\u7684\u4EA7\u91CF\u63D0\u5347<color=#00f183>%{n1}%</color>\u3002", "values": [5, 10, 15, 20, 25], "included_in_damage": false }, { "slot": 2, "native_skill_id": 500025, "name": "\u7164\u77FF\u5F00\u91C7", "description": "\u67E5\u7406\u5F00\u91C7\u7164\u77FF\u7684\u6280\u672F\u65E9\u5DF2\u7089\u706B\u7EAF\u9752\uFF0C\u51FA\u5F81\u65F6\u7164\u77FF\u91C7\u96C6\u901F\u5EA6\u63D0\u5347<color=#00f183>%{n1}%</color>\u3002", "values": [5, 10, 15, 20, 25], "included_in_damage": false }], "troop_type": "lancer", "evidence": "Archived reference and official-client values checked; no new isolated server-mechanism validation. Panel-only heroes add no combat effects." }, "Sergey": { "label": "\u8C22\u5C14\u76D6", "aliases": ["\u8C22\u5C14\u76D6"], "skills": ["DefendersEdge", "Weaken"], "native_hero_id": 50004, "rarity": "\u7D2B", "generation": 0, "noncombat_skills": [], "troop_type": "infantry", "evidence": "Archived reference and official-client values checked; no new isolated server-mechanism validation. Panel-only heroes add no combat effects." }, "Ling": { "label": "\u51CC\u971C", "aliases": ["\u51CC\u971C"], "skills": ["FearsomeAura"], "native_hero_id": 50037, "rarity": "\u7D2B", "generation": 0, "noncombat_skills": [{ "slot": 2, "native_skill_id": 500375, "name": "\u6CBB\u5175\u632F\u65C5", "description": "\u5411\u58EB\u5175\u4F20\u6388\u7956\u4F20\u6B66\u827A\uFF0C\u4F7F\u8BAD\u7EC3\u901F\u5EA6\u63D0\u5347<color=#00f183>%{n1}%</color>\u3002", "values": [4, 8, 12, 16, 20], "included_in_damage": false }], "troop_type": "lancer", "evidence": "Archived reference and official-client values checked; no new isolated server-mechanism validation. Panel-only heroes add no combat effects." }, "Lumak": { "label": "\u5362\u59C6\xB7\u6CE2\u6839", "aliases": ["\u5362\u59C6\xB7\u6CE2\u6839"], "skills": ["TacticalDeception"], "native_hero_id": 50029, "rarity": "\u7D2B", "generation": 0, "noncombat_skills": [{ "slot": 2, "native_skill_id": 500295, "name": "\u7FE1\u7FE0\u52C7\u58EB", "description": "\u5362\u59C6\xB7\u6CE2\u6839\u5C06\u539F\u4F4F\u6C11\u7684\u72E9\u730E\u6280\u5DE7\u4F20\u6388\u7ED9\u58EB\u5175\u4EEC\uFF0C\u4F7F\u6253\u602A\u90E8\u961F\u7684\u51FA\u5F81\u901F\u5EA6\u63D0\u5347<color=#00f183>%{n1}%</color>\u3002", "values": [20, 40, 60, 80, 100], "included_in_damage": false }], "troop_type": "lancer", "evidence": "Archived reference and official-client values checked; no new isolated server-mechanism validation. Panel-only heroes add no combat effects." }, "Gina": { "label": "\u5409\u5A1C", "aliases": ["\u5409\u5A1C"], "skills": [], "native_hero_id": 50008, "rarity": "\u7D2B", "generation": 0, "noncombat_skills": [{ "slot": 1, "native_skill_id": 500084, "name": "\u5F3A\u52B2\u4F53\u9B44", "description": "\u5409\u5A1C\u5BF9\u9886\u4E3B\u8FDB\u884C\u4F53\u80FD\u8BAD\u7EC3\uFF0C\u4F7F\u9886\u4E3B\u4F53\u529B\u6D88\u8017\u51CF\u5C11<color=#00f183>%{n1}%</color>\u3002", "values": [10, 12, 15, 18, 20], "included_in_damage": false }, { "slot": 2, "native_skill_id": 500085, "name": "\u8FC5\u6377\u884C\u52A8", "description": "\u5409\u5A1C\u6765\u53BB\u5982\u98CE\uFF0C\u6253\u602A\u51FA\u5F81\u901F\u5EA6\u63D0\u5347<color=#00f183>%{n1}%</color>\u3002", "values": [20, 40, 60, 80, 100], "included_in_damage": false }], "troop_type": "marksman", "evidence": "Archived reference and official-client values checked; no new isolated server-mechanism validation. Panel-only heroes add no combat effects." }, "Zinman": { "label": "\u6D25\u66FC", "aliases": ["\u6D25\u66FC"], "skills": ["Implacable", "PositionalBattler"], "native_hero_id": 50017, "rarity": "\u6A59", "generation": 1, "troop_type": "marksman", "evidence": "Archived client categories and five skill-level values. No verified isolated battle." }, "Philly": { "label": "\u83F2\u5170\u5FB7", "aliases": ["\u83F2\u5170\u5FB7"], "skills": ["VigorTactics", "DosageBoost", "NumbingSpores"], "native_hero_id": 50013, "rarity": "\u6A59", "generation": 2, "troop_type": "lancer", "evidence": "Archived client values and qualified source/round conventions; actual packet inheritance and mitigation are unverified." }, "Logan": { "label": "\u7F57\u6839", "aliases": ["\u7F57\u6839"], "skills": ["LionStrike", "LionIntimidation", "LeaderInspiration"], "native_hero_id": 50010, "rarity": "\u6A59", "generation": 3, "troop_type": "infantry", "evidence": "Archived official-client category and level values. No isolated in-scope battle." }, "Greg": { "label": "\u683C\u96F7\u683C", "aliases": ["\u683C\u96F7\u683C"], "skills": ["SwordOfJustice", "DeterrenceOfLaw", "LawAndOrder"], "native_hero_id": 50020, "rarity": "\u6A59", "generation": 3, "troop_type": "marksman", "evidence": "Archived official-client category and level values. No isolated in-scope battle." }, "Ahmose": { "label": "\u963F\u8D6B\u6469\u65AF", "aliases": ["\u963F\u8D6B\u6469\u65AF"], "skills": ["ViperFormation", "PrayerOfFlame", "BladeOfLight"], "native_hero_id": 50023, "rarity": "\u6A59", "generation": 4, "troop_type": "infantry", "evidence": "Archived client categories and skill values; no in-scope report." }, "Reina": { "label": "\u73B2\u5948", "aliases": ["\u73B2\u5948"], "skills": ["AssassinsInstinct", "SwiftJive", "ShadowBlade"], "native_hero_id": 50014, "rarity": "\u6A59", "generation": 4, "troop_type": "lancer", "evidence": "Archived client categories and skill values; no in-scope report." }, "Lynn": { "label": "\u7433\u6069", "aliases": ["\u7433\u6069"], "skills": ["SongOfLion", "MelancholicBallad", "OonaiCadenza"], "native_hero_id": 50022, "rarity": "\u6A59", "generation": 4, "troop_type": "marksman", "evidence": "Archived client categories and skill values; no in-scope report." }, "Norah": { "label": "\u8BFA\u62C9", "aliases": ["\u8BFA\u62C9"], "skills": ["CombinedArms", "SneakStrike", "Momentum"], "native_hero_id": 50025, "rarity": "\u6A59", "generation": 5, "troop_type": "lancer", "evidence": "Archived official-client levels; packet timing, cadence and scope retain candidate assumptions." }, "Gwen": { "label": "\u683C\u6E29", "aliases": ["\u683C\u6E29"], "skills": ["EagleVision", "AirDominance", "Blastmaster"], "native_hero_id": 50026, "rarity": "\u6A59", "generation": 5, "troop_type": "marksman", "evidence": "Archived official-client levels; packet timing, cadence and scope retain candidate assumptions." }, "WuMing": { "label": "\u65E0\u540D", "aliases": ["\u65E0\u540D"], "skills": ["ShadowsEvasion", "CrescentUplift", "ElementalResonance"], "native_hero_id": 50019, "rarity": "\u6A59", "generation": 6, "troop_type": "infantry", "evidence": "Archived client values; damage classification, marking lifecycle and critical ratio remain candidate rules." }, "Renee": { "label": "\u82AE\u59AE", "aliases": ["\u82AE\u59AE"], "skills": ["NightmareTrace", "Dreamcatcher", "Dreamslice"], "native_hero_id": 50030, "rarity": "\u6A59", "generation": 6, "troop_type": "lancer", "evidence": "Archived client values; damage classification, marking lifecycle and critical ratio remain candidate rules." }, "Wayne": { "label": "\u97E6\u6069", "aliases": ["\u97E6\u6069"], "skills": ["ThunderStrike", "RoundaboutHit", "Fleet"], "native_hero_id": 50031, "rarity": "\u6A59", "generation": 6, "troop_type": "marksman", "evidence": "Archived client values; damage classification, marking lifecycle and critical ratio remain candidate rules." }, "Edith": { "label": "\u827E\u8FEA\u4E1D", "aliases": ["\u827E\u8FEA\u4E1D"], "skills": ["StrategicBalance", "Ironclad", "SteelSentinel"], "native_hero_id": 50032, "rarity": "\u6A59", "generation": 7, "troop_type": "infantry", "evidence": "Archived client values; mitigation and delayed packet timing remain candidate rules." }, "Gordon": { "label": "\u54E5\u987F", "aliases": ["\u54E5\u987F"], "skills": ["VenomInfusion", "ChemicalTerror", "ToxicRelease"], "native_hero_id": 50015, "rarity": "\u6A59", "generation": 7, "troop_type": "lancer", "evidence": "Archived client values; mitigation and delayed packet timing remain candidate rules." }, "Gatot": { "label": "\u52A0\u6258", "aliases": ["\u52A0\u6258"], "skills": ["GoldenGuard", "KingsBestowal", "RoyalLegion"], "native_hero_id": 50034, "rarity": "\u6A59", "generation": 8, "troop_type": "infantry", "evidence": "Archived client values; shield capacity, control duration and hit order are candidate mechanics." }, "Sonya": { "label": "\u7D22\u59AE\u5A05", "aliases": ["\u7D22\u59AE\u5A05", "\u7D22\u5C3C\u5A05"], "skills": ["TreasureHunter", "BountyTemptation", "TorrentialImpact"], "native_hero_id": 50035, "rarity": "\u6A59", "generation": 8, "troop_type": "lancer", "evidence": "Archived client values; shield capacity, control duration and hit order are candidate mechanics." }, "Hendrik": { "label": "\u4EA8\u5FB7\u91CC\u514B", "aliases": ["\u4EA8\u5FB7\u91CC\u514B"], "skills": ["WormsRavage", "ArmorOfBarnacles", "DragonsHeir"], "native_hero_id": 50036, "rarity": "\u6A59", "generation": 8, "troop_type": "marksman", "evidence": "Archived client values; shield capacity, control duration and hit order are candidate mechanics." }, "Magnus": { "label": "\u9A6C\u683C\u52AA\u65AF", "aliases": ["\u9A6C\u683C\u52AA\u65AF"], "skills": ["Rapacious", "IronPhalanx", "Iceman"], "native_hero_id": 50038, "rarity": "\u6A59", "generation": 9, "troop_type": "infantry", "evidence": "Archived client and screenshot ranks agree. Turn and damage resolution are model choices." }, "Fred": { "label": "\u5F17\u96F7\u5FB7", "aliases": ["\u5F17\u96F7\u5FB7"], "skills": ["HydraulicSuppression", "Acidification", "Floodbringer"], "native_hero_id": 50039, "rarity": "\u6A59", "generation": 9, "troop_type": "lancer", "evidence": "Archived client and screenshot ranks agree. Turn and damage resolution are model choices." }, "Xura": { "label": "\u4FEE\u62C9", "aliases": ["\u4FEE\u62C9"], "skills": ["FungalFog", "PiercingArrow", "Unorthodoxy"], "native_hero_id": 50040, "rarity": "\u6A59", "generation": 9, "troop_type": "marksman", "evidence": "Archived client and screenshot ranks agree. Turn and damage resolution are model choices." }, "Gregory": { "label": "\u683C\u91CC\u9AD8\u5229", "aliases": ["\u683C\u91CC\u9AD8\u5229"], "skills": ["LegionOfTheSun", "ChargedAssault", "Unbroken"], "native_hero_id": 50041, "rarity": "\u6A59", "generation": 10, "troop_type": "infantry", "evidence": "The published tiers are critical chance. A separate 100% skill damage job is the candidate critical effect." }, "Freya": { "label": "\u8299\u857E\u96C5", "aliases": ["\u8299\u857E\u96C5"], "skills": ["FogOfWar", "BloodMoonScythe", "NightsVengeance"], "native_hero_id": 50042, "rarity": "\u6A59", "generation": 10, "troop_type": "lancer", "evidence": "The archived client specifies friendly Lancers. The supplied image says after a normal attack without a unit." }, "Blanchette": { "label": "\u5E03\u5170\u742A", "aliases": ["\u5E03\u5170\u742A", "\u5E03\u5170\u5947"], "skills": ["ArmedToTheTeeth", "BloodHunter", "CrimsonSniper"], "native_hero_id": 50043, "rarity": "\u6A59", "generation": 10, "troop_type": "marksman", "evidence": "Crystal blade uses battle rounds. The two directed attacks can land while the normal target is Infantry." }, "Eleonora": { "label": "\u57C3\u83B1\u5965\u8BFA\u62C9", "aliases": ["\u57C3\u83B1\u5965\u8BFA\u62C9"], "skills": ["SolarMajesty", "SolarisPhalanx", "RadiantBlaze"], "native_hero_id": 50044, "rarity": "\u6A59", "generation": 11, "troop_type": "infantry", "evidence": "Radiant Blaze counts actual Infantry attacks. Both army modifiers start on the next turn." }, "Lloyd": { "label": "\u52B3\u57C3\u5FB7", "aliases": ["\u52B3\u57C3\u5FB7"], "skills": ["FlockDisruption", "IceFogBomb", "Contraptions"], "native_hero_id": 50045, "rarity": "\u6A59", "generation": 11, "troop_type": "lancer", "evidence": "Candidate: Ice Fog modifies Lancer damage on its scheduled turn. Enemy-wide suppression runs even with no Lancers. Contraptions has one shared army roll per turn." }, "Rufus": { "label": "\u9C81\u5F17\u65AF", "aliases": ["\u9C81\u5F17\u65AF"], "skills": ["FlameCompany", "ArmorShattering", "ViolentIntimidation"], "native_hero_id": 50046, "rarity": "\u6A59", "generation": 11, "troop_type": "marksman", "evidence": "Archived client says the struck target suffers the penetration debuff. The candidate tracks it by enemy troop type and refreshes the two-turn window without stacking." }, "Hervor": { "label": "\u8D6B\u5C14\u8587\u5C14", "aliases": ["\u8D6B\u5C14\u8587\u5C14"], "skills": ["WarCry", "UndyingArmy", "WillOfWar"], "native_hero_id": 50047, "rarity": "\u6A59", "generation": 12, "troop_type": "infantry", "evidence": "Infantry receive different normal and skill mitigation. The engine extra kind uses the normal mitigation branch." }, "Garrol": { "label": "\u52A0\u7F57\u5C14", "aliases": ["\u52A0\u7F57\u5C14"], "skills": ["GuardianWing", "FormationBreaker", "BannerOfGlory"], "native_hero_id": 50048, "rarity": "\u6A59", "generation": 12, "troop_type": "lancer", "evidence": "Formation Breaker checks the recipient of each packet, including each recipient of an area skill." }, "Ligeia": { "label": "\u4E3D\u59EC\u5A05", "aliases": ["\u4E3D\u59EC\u5A05"], "skills": ["SteelFangs", "CorrosiveVenom", "PoisonFang"], "native_hero_id": 50049, "rarity": "\u6A59", "generation": 12, "troop_type": "marksman", "evidence": "Both damage jobs use the actual second Marksman attack and resolve on that turn. The debuffs start next turn and bind to that enemy troop type. Poison Fang landing time is a candidate." }, "Gisela": { "label": "\u5409\u585E\u62C9", "aliases": ["\u5409\u585E\u62C9", "\u5409\u8D5B\u62C9"], "skills": ["AlloyShields", "TemporaryWorks", "PrototypeShield"], "native_hero_id": 50050, "rarity": "\u6A59", "generation": 13, "troop_type": "infantry", "evidence": "The client identifies Infantry attacks for Temporary Works. Prototype Shield is a reactive roll on one incoming normal attack in this candidate; the client does not specify that granularity." }, "Flora": { "label": "\u5F17\u6D1B\u62C9", "aliases": ["\u5F17\u6D1B\u62C9"], "skills": ["ThornDance", "BrambleWall", "ScentedFog"], "native_hero_id": 50051, "rarity": "\u6A59", "generation": 13, "troop_type": "lancer", "evidence": "Thorn Dance is tested as one roll and one normal hit. Bramble Wall increases friendly Lancer damage without requiring Infantry, consistent with client scope text." }, "Vulcanus": { "label": "\u4E4C\u5C14\u5361\u52AA\u65AF", "aliases": ["\u4E4C\u5C14\u5361\u52AA\u65AF", "\u5F17\u5C14\u5361\u52AA\u65AF"], "skills": ["TyrantsFury", "RendingBlade", "PiercingAccuracy"], "native_hero_id": 50052, "rarity": "\u6A59", "generation": 13, "troop_type": "marksman", "evidence": "The client specifies the attack after five, and every three rounds for one round. Repeating cadence and next-normal-hit consumption are candidates." } };
  var units = ["infantry", "lancer", "marksman"];
  var sides = ["attacker", "defender"];
  var stats = ["attack", "defense", "lethality", "health"];
  var aliases = Object.fromEntries(Object.entries(catalog).flatMap(([name, row]) => [name, ...row.aliases].map((alias) => [alias, name])));
  var assert = { ok(c, m) {
    if (!c) throw Error(m);
  }, equal(a, b, m) {
    if (a !== b) throw Error(m);
  }, notEqual(a, b, m) {
    if (a === b) throw Error(m);
  } };
  function keys(value, allowed, label) {
    assert.ok(value && typeof value === "object" && !Array.isArray(value), `${label} must be an object`);
    assert.ok(Object.keys(value).every((k) => allowed.includes(k)), `Unsupported field in ${label}`);
  }
  const beastPresets = {"beast645":{"label":"野兽 645 人（T2 / T3）","troops":{"infantry_t2":115,"infantry_t3":80,"lancer_t2":135,"lancer_t3":90,"marksman_t2":135,"marksman_t3":90},"panel":5.3},"beast3740":{"label":"野兽 3,740 人（T5）","troops":{"infantry_t5":1120,"lancer_t5":1310,"marksman_t5":1310},"panel":26.5}};
  const beastTroopTypes = ['infantry', 'lancer', 'marksman'];

  function beastForDefender(army, troops = army.troops) {
    if (!Array.isArray(army.heroes) || army.heroes.length || !army.stats) return null;
    for (const [key, preset] of Object.entries(beastPresets)) {
      const lines = Object.entries(preset.troops);
      if (Object.keys(troops).length !== lines.length || !lines.every(([id, count]) => troops[id] === count)) continue;
      if (beastTroopTypes.every(type => ['attack','defense','lethality','health']
        .every(attr => army.stats[type]?.[attr] === preset.panel))) return key;
    }
    return null;
  }

  function beastGradeSummary(input, readLosses) {
    if (input.engagement_type !== 'monster') return {};
    const beastPreset = beastForDefender(input.defender);
    if (!beastPreset) return {};
    const lossesForAllPaths = readLosses();
    const troops = input.defender.troops;
    const defenderByGrade = {};
    for (const [k, type] of beastTroopTypes.entries()) {
      const grades = Object.keys(troops).filter(id => id.startsWith(type + '_t'))
        .sort((a,b) => Number(a.split('_t')[1]) - Number(b.split('_t')[1]));
      const [low,high] = grades;
      // The fixed templates have either one grade or two grades in every line.
      const total = troops[low] + (high ? troops[high] : 0);
      const losses = lossesForAllPaths.map(row => row[k]);
      const highLosses = high ? losses.map(n => Number(BigInt(n) * BigInt(troops[high]) / BigInt(total))) : [];
      for (const grade of grades) {
        const initial = troops[grade];
        const values = grade === high ? highLosses : high ? losses.map((n, i) => n-highLosses[i]) : losses;
        defenderByGrade[grade] = {initial, losses:summary(values), remaining:summary(values.map(n => initial-n))};
      }
    }
    return {beastPreset,defenderByGrade};
  }

  function countRearAmbushHits(rounds) {
    const counts = {attacker:0,defender:0};
    for (const turn of rounds) for (const attack of turn.attacks) {
      if (attack.kind !== 'normal' || attack.dealerUnit !== 'lancer' || attack.takerUnit !== 'marksman' ||
          attack.fractionalCasualties <= 0) continue;
      const front = turn.before[attack.takerSide === 'attacker' ? 0 : 1];
      if (!front[0] && !front[1]) continue;
      if (attack.appliedEffects.some(effect => effect.kind === 'battle_order' &&
          effect.effectId?.startsWith('Ambusher/'))) counts[attack.dealerSide]++;
    }
    return counts;
  }

  function normalizeInput(input) {
    keys(input, ["attacker", "defender", "engagement_type", "maxRounds"], "input");
    assert.ok(["monster", "labyrinth"].includes(input.engagement_type), "Choose ordinary monster or Labyrinth");
    const normalized = { engagement_type: input.engagement_type, maxRounds: input.maxRounds ?? 1500 };
    assert.ok(Number.isInteger(normalized.maxRounds) && normalized.maxRounds >= 1 && normalized.maxRounds <= 1500, "maxRounds must be 1\u20131500");
    for (const side of sides) {
      const party = input[side];
      keys(party, ["troops", "stats", "heroes"], side);
      keys(party.troops, Object.keys(party.troops ?? {}), `${side}.troops`);
      const troops = {};
      let total2 = 0;
      for (const [id, n] of Object.entries(party.troops)) {
        assert.ok(/^(infantry|lancer|marksman)_t([1-9]|10|11)$/.test(id), "Only T1\u2013T11, zero fire crystal troop IDs are accepted");
        assert.ok(Number.isSafeInteger(n) && n >= 0, "Troop counts must be nonnegative safe integers");
        total2 += n;
        if (n) troops[id] = n;
      }
      assert.ok(Number.isSafeInteger(total2) && total2 > 0, "Each army needs a positive total");
      const typesPresent = Object.keys(troops).map(id => id.split("_t")[0]);
      const mixedWithinType = new Set(typesPresent).size !== typesPresent.length;
      const knownMixedNpc = mixedWithinType && side === "defender" && normalized.engagement_type === "monster" &&
        beastForDefender(party, troops) === "beast645";
      assert.ok(!mixedWithinType || knownMixedNpc, "每个兵种请选择一个兵级。645 人野兽预设可录入同兵种混级。");
      keys(party.stats, units, `${side}.stats`);
      assert.equal(Object.keys(party.stats).length, 3, "Provide all three troop panels");
      for (const u of units) {
        keys(party.stats[u], stats, `${side}.${u}`);
        assert.equal(Object.keys(party.stats[u]).length, 4, "Provide attack, defense, lethality, health");
        assert.ok(stats.every((s) => Number.isFinite(party.stats[u][s]) && party.stats[u][s] > -100), "Attributes must be finite displayed percentage bonuses above -100");
      }
      assert.ok(Array.isArray(party.heroes) && party.heroes.length <= 3, "Provide an explicit hero list of up to three heroes");
      const heroes = party.heroes.map((h) => {
        keys(h, ["name", "levels", "skillLevels"], "hero");
        const name = aliases[h.name];
        assert.ok(name, `Unsupported hero: ${h.name}`);
        const spec = catalog[name];
        assert.notEqual(h.levels === void 0, h.skillLevels === void 0, "Supply either levels or skillLevels, never both");
        let levels;
        if (h.skillLevels !== void 0) {
          assert.ok(Array.isArray(h.skillLevels) && h.skillLevels.length === spec.skills.length, `Provide ${spec.skills.length} actual combat skill levels for ${name}`);
          levels = Object.fromEntries(spec.skills.map((s, i) => [s, h.skillLevels[i]]));
        } else {
          keys(h.levels, spec.skills, `${name}.levels`);
          assert.equal(Object.keys(h.levels).length, spec.skills.length, `Missing actual skill level for ${name}`);
          levels = { ...h.levels };
        }
        assert.ok(Object.values(levels).every((n) => Number.isInteger(n) && n >= 0 && n <= 5), "Skill levels must be explicit integers 0\u20135");
        return { name, levels };
      });
      assert.equal(new Set(heroes.map((h) => h.name)).size, heroes.length, "Duplicate hero in one army");
      if (Object.keys(troops).some((id) => id.endsWith("_t11"))) normalized.engagement_type = "labyrinth";
      normalized[side] = { troops, stats: structuredClone(party.stats), heroes };
    }
    return normalized;
  }
  function summary(values) {
    const a = [...values].sort((x, y) => x - y), q = (p) => a[Math.floor(p * (a.length - 1))];
    return { mean: a.reduce((x, y) => x + y, 0) / a.length, median: q(0.5), interval90: [q(0.05), q(0.95)], min: a[0], max: a.at(-1) };
  }

  // analysis/hero-browser-initial-pool-v5-20261118/generated-config.json
  var generated_config_default = { heroGenerationStats: { SR: { attack: 140.11, defense: 140.11 }, S1: { attack: 200.16, defense: 200.16, lethality: 50, health: 50 }, S1_natalia: { attack: 200.16, defense: 200.16, lethality: 55.5, health: 55.5 }, S1_jeronimo: { attack: 260.2, defense: 260.2, lethality: 62.5, health: 62.5 }, S2: { attack: 240.19, defense: 240.19, lethality: 60, health: 60 }, S3: { attack: 290.23, defense: 290.23, lethality: 70, health: 70 }, S4: { attack: 370.29, defense: 370.29, lethality: 92.5, health: 92.5 }, S5: { attack: 444.35, defense: 444.35, lethality: 111, health: 111 }, S6: { attack: 540.43, defense: 540.43, lethality: 133.5, health: 133.5 }, S7: { attack: 650.52, defense: 650.52, lethality: 160.5, health: 160.5 }, S8: { attack: 780.62, defense: 780.62, lethality: 193, health: 193 }, S9: { attack: 940.75, defense: 940.75, lethality: 232, health: 232 }, S10: { attack: 1110.88, defense: 1110.88, lethality: 277.5, health: 277.5 } }, troopSkills: { name: "Troop Skills", skills: { MasterBrawler: { description: "Increase Attack Damage to Lancers by 10%", troop_type: "infantry", requirements: [{ level: 1, type: "tier", value: 0 }], trigger: { type: "engagement", source: "infantry", target: "lancer" }, effects: { "MasterBrawler/1": { type: "type.single_target.damage.up", value: [10], units: { applies_to: "trigger.source" }, duration: { turns: { count: 1 } } } } }, BandsOfSteel: { description: "Increase Defense against Lancers by 10%", troop_type: "infantry", requirements: [{ level: 1, type: "tier", value: 7 }], trigger: { type: "battle_start" }, effects: { "BandsOfSteel/1": { type: "active.troop.defense.up", value: [10], units: { applies_to: ["infantry"], applies_vs: ["lancer"] } } } }, CrystalShield: { description: "The fire crystal energy attached to the surface makes the shield impregnable and grants it X% chance of offsetting 36 damage", troop_type: "infantry", requirements: [{ level: 1, type: "fc", value: 3 }, { level: 2, type: "fc", value: 5 }], trigger: { type: "attack", probability: [25, 37.5], source: "enemy.any", target: "self.infantry" }, effects: { "CrystalShield/1": { type: "active.troop.damageTaken.down", value: [36, 36], units: { applies_to: "trigger.target", applies_vs: "trigger.source" }, duration: { attacks: { count: 1 } } } } }, BodyOfLight: { description: "Increase Infantry Defense by X%, and reduce an extra Y% damage while Crystal Shield is active.", troop_type: "infantry", requirements: [{ level: 1, type: "fc", value: 8 }, { level: 2, type: "fc", value: 10 }], trigger: { type: "battle_start" }, effects: { "BodyOfLight/1": { type: "active.troop.defense.up", value: [4, 6], units: { applies_to: ["infantry"], applies_vs: "any" } }, "BodyOfLight/2": { type: "active.troop.damageTaken.down", value: [10, 15], requires_effect: "CrystalShield/1", units: { applies_to: ["infantry"], applies_vs: "any" } } } }, Charge: { description: "Increase Attack Damage to Marksmen by 10%", troop_type: "lancer", requirements: [{ level: 1, type: "tier", value: 0 }], trigger: { type: "engagement", source: "lancer", target: "marksman" }, effects: { "Charge/1": { type: "type.single_target.damage.up", value: [10], units: { applies_to: "trigger.source" }, duration: { turns: { count: 1 } } } } }, Ambusher: { description: "Lancer attacks have a chance to strike Marksmen behind Infantry.", troop_type: "lancer", requirements: [{ level: 1, type: "tier", value: 7 }], trigger: { type: "turn", probability: [20] }, effects: { "Ambusher/1": { type: "attack_order", value: ["marksman", "infantry", "lancer"], units: { applies_to: ["lancer"], applies_vs: ["marksman"] }, duration: { turns: { count: 1 } } } } }, CrystalLance: { description: "Lancers have a chance to make an extra skill attack for 100% damage.", troop_type: "lancer", requirements: [{ level: 1, type: "fc", value: 3 }, { level: 2, type: "fc", value: 5 }], trigger: { type: "attack", probability: [10, 15], source: "lancer" }, effects: { "CrystalLance/1": { type: "extra_skill_attack", value: [100, 100], units: { applies_to: ["lancer"], applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "effect.applies_vs" }] } } }, IncandescentField: { description: "Lancers have a chance to take half damage when under attack.", troop_type: "lancer", requirements: [{ level: 1, type: "fc", value: 8 }, { level: 2, type: "fc", value: 10 }], trigger: { type: "attack", probability: [10, 15], source: "enemy.any", target: "self.lancer" }, effects: { "IncandescentField/1": { type: "active.troop.defense.up", value: [100, 100], units: { applies_to: "trigger.target", applies_vs: "trigger.source" }, duration: { attacks: { count: 1 } } } } }, RangedStrike: { description: "Increase Attack Damage to Infantry by 10%", troop_type: "marksman", requirements: [{ level: 1, type: "tier", value: 0 }], trigger: { type: "engagement", source: "marksman", target: "infantry" }, effects: { "RangedStrike/1": { type: "type.single_target.damage.up", value: [10], units: { applies_to: "trigger.source" }, duration: { turns: { count: 1 } } } } }, Volley: { description: "Marksman attacks have a chance to make an extra skill attack for 100% damage.", troop_type: "marksman", requirements: [{ level: 1, type: "tier", value: 7 }], trigger: { type: "attack", probability: [10], source: "marksman" }, effects: { "Volley/1": { type: "active.troop.damage.up", value: [100], units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, duration: { attacks: { count: 1 } } } } }, CrystalGunpowder: { description: "Marksmen have a chance to make an extra skill attack for 50% damage, increased to 75% at FC8 and 87.5% at FC10.", troop_type: "marksman", requirements: [{ level: 1, type: "fc", value: 3 }, { level: 2, type: "fc", value: 5 }, { level: 3, type: "fc", value: 8 }, { level: 4, type: "fc", value: 10 }], trigger: { type: "attack", probability: [20, 30, 30, 30], source: "marksman" }, effects: { "CrystalGunpowder/1": { type: "extra_skill_attack", value: [50, 50, 75, 87.5], units: { applies_to: ["marksman"], applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "effect.applies_vs" }] } } }, FlameCharge: { description: "Increase Marksmen's basic Attack by 4% at FC8 and 6% at FC10; also increases Crystal Gunpowder's extra attack damage.", troop_type: "marksman", requirements: [{ level: 1, type: "fc", value: 8 }, { level: 2, type: "fc", value: 10 }], trigger: { type: "battle_start" }, effects: { "FlameCharge/1": { type: "active.troop.attack.up", value: [4, 6], units: { applies_to: ["marksman"], applies_vs: "any" } } } } } }, heroDefinitions: { Jeronimo: { name: "Jeronimo", hero_generation: "S1_jeronimo", troop_type: "infantry", skills: { BattleManifesto: { description: "Increasing damage dealt by X% for all troops", trigger: { type: "battle_start" }, effects: { "BattleManifesto/1": { type: "active.hero.lethality.up", value: [5, 10, 15, 20, 25] } } }, Swordmentor: { description: "Increasing Attack by X% for all troops", trigger: { type: "battle_start" }, effects: { "Swordmentor/1": { type: "active.hero.attack.up", value: [5, 10, 15, 20, 25] } } }, EXpertSwordsmanship: { description: "Increasing Damage Dealt by X% for all troops for 2 turns every 4 turns", trigger: { type: "turn", every: 4 }, effects: { "EXpertSwordsmanship/1": { type: "active.hero.damage.up", value: [6, 12, 18, 24, 30], units: { applies_to: "all", applies_vs: "any" }, duration: { turns: { count: 2 } } } } }, BattleStance: { description: "Widget bonus: Increase Attack by X% for all troops when attacking", trigger: { type: "pre_battle" }, requirements: [{ level: 1, type: "engagement_type", value: "rally" }], effects: { "BattleStance/1": { type: "passive.attack.up", value: [5, 7.5, 10, 12.5, 15] } } } } }, Alonso: { name: "Alonso", hero_generation: "S2", troop_type: "marksman", skills: { Onslaught: { description: "Granting a 40% chance of increasing all troop's Lethality by X%", trigger: { type: "turn", probability: [40, 40, 40, 40, 40] }, effects: { "Onslaught/1": { type: "active.hero.lethality.up", value: [10, 20, 30, 40, 50], duration: { turns: { count: 1 } } } } }, IronStrength: { description: "Grants all troops' attack a 20% chance of reducing damage dealt by X% for all enemy troops for 2 turns", trigger: { type: "attack", probability: [20, 20, 20, 20, 20] }, effects: { "IronStrength/1": { type: "active.hero.damage.down", value: [10, 20, 30, 40, 50], units: { applies_to: "target", applies_vs: "any" }, duration: { turns: { count: 2, delay: 1 } }, same_effect_stacking: "max" } } }, PoisonHarpoon: { description: "Grants all troops attack a 50% chance of dealing X% more damage", trigger: { type: "attack", probability: [50, 50, 50, 50, 50] }, effects: { "PoisonHarpoon/1": { type: "extra_skill_attack", value: [10, 20, 30, 40, 50], units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "effect.applies_vs" }] } } }, RazorVolley: { description: "Widget bonus: Increase Lethality by X% for all troops when attacking", trigger: { type: "pre_battle" }, requirements: [{ level: 1, type: "engagement_type", value: "rally" }], effects: { "RazorVolley/1": { type: "passive.lethality.up", value: [5, 7.5, 10, 12.5, 15] } } } } }, Molly: { name: "Molly", hero_generation: "S1", troop_type: "lancer", skills: { CallingOfTheStorm: { description: "granting a 40% chance of reducing all troops' Damage taken by X%", trigger: { type: "turn", probability: [40, 40, 40, 40, 40] }, effects: { "CallingOfTheStorm/1": { type: "active.hero.damageTaken.down", value: [10, 20, 30, 40, 50], units: { applies_to: "all" }, duration: { turns: { count: 1 } } } } }, IceDominion: { description: "Granting all troops' attack a 50% chance of increasing damage dealt by X%", trigger: { type: "attack", probability: [50, 50, 50, 50, 50] }, effects: { "IceDominion/1": { type: "extra_skill_attack", value: [10, 20, 30, 40, 50], units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "effect.applies_vs" }] } } }, YouthfulRage: { description: "Increasing damage dealt by X% for all troops", trigger: { type: "battle_start" }, effects: { "YouthfulRage/1": { type: "active.hero.lethality.up", value: [5, 10, 15, 20, 25] } } }, WinterFang: { description: "Widget bonus: Increase Lethality by X% for all troops when defending", trigger: { type: "pre_battle" }, requirements: [{ level: 1, type: "engagement_type", value: "garrison" }], effects: { "WinterFang/1": { type: "passive.lethality.up", value: [5, 7.5, 10, 12.5, 15] } } } } }, Flint: { name: "Flint", hero_generation: "S2", troop_type: "infantry", skills: { Pyromaniac: { description: "increases his Infantry's Damage Dealt by X%", trigger: { type: "battle_start" }, effects: { "Pyromaniac/1": { type: "active.hero.damage.up", value: [20, 40, 60, 80, 100], units: { applies_to: ["infantry"], applies_vs: "any" } } } }, BurningResolve: { description: "Increasing Attack by X% for all troops", trigger: { type: "battle_start" }, effects: { "BurningResolve/1": { type: "active.hero.attack.up", value: [5, 10, 15, 20, 25] } } }, Immolation: { description: "Increasing all troops' Lethality by X%", trigger: { type: "battle_start" }, effects: { "Immolation/1": { type: "active.hero.lethality.up", value: [5, 10, 15, 20, 25] } } }, FortressSpear: { description: "Widget bonus: Increase Attack by X% for all troops when defending", trigger: { type: "pre_battle" }, requirements: [{ level: 1, type: "engagement_type", value: "garrison" }], effects: { "FortressSpear/1": { type: "passive.attack.up", value: [5, 7.5, 10, 12.5, 15] } } } } }, Patrick: { name: "Patrick", hero_generation: "SR", troop_type: "lancer", skills: { SuperNutrients: { description: "Increasing Health by X% for all troop", trigger: { type: "battle_start" }, effects: { "SuperNutrients/1": { type: "active.hero.health.up", value: [5, 10, 15, 20, 25] } } }, CaloricBooster: { description: "Increasing Attack by X% for all troops", trigger: { type: "battle_start" }, effects: { "CaloricBooster/1": { type: "active.hero.attack.up", value: [5, 10, 15, 20, 25] } } } } }, Jessie: { name: "Jessie", hero_generation: "SR", troop_type: "lancer", skills: { StandOfArms: { description: "Increasing damage dealt by X% for all troops", trigger: { type: "battle_start" }, effects: { "StandOfArms/1": { type: "active.hero.lethality.up", value: [5, 10, 15, 20, 25] } } }, Bulwarks: { description: "Reducing damage taken by X% for all troops", trigger: { type: "battle_start" }, effects: { "Bulwarks/1": { type: "active.hero.damageTaken.down", value: [4, 8, 12, 16, 20] } } } } }, "Seo-yoon": { name: "Seo-yoon", hero_generation: "SR", troop_type: "marksman", skills: { RallyingBeat: { description: "Increasing all Troops Attack by X%", trigger: { type: "battle_start" }, effects: { "RallyingBeat/1": { type: "active.hero.attack.up", value: [5, 10, 15, 20, 25] } } }, NonCombatPlaceholder: { description: "Placeholder skill to satisfy simulator config for non-combat hero data", trigger: { type: "battle_start" }, effects: {} } } }, Jasser: { name: "Jasser", hero_generation: "SR", troop_type: "marksman", skills: { TacticalGenius: { description: "Increasing damage dealt by X% for all troops", trigger: { type: "battle_start" }, effects: { "TacticalGenius/1": { type: "active.hero.lethality.up", value: [5, 10, 15, 20, 25] } } }, NonCombatPlaceholder: { description: "Placeholder skill to satisfy simulator config for non-combat hero data", trigger: { type: "battle_start" }, effects: {} } } }, Bahiti: { name: "Bahiti", hero_generation: "SR", troop_type: "marksman", skills: { SixthSense: { description: "Reducing damage taken by X% for all troops", trigger: { type: "battle_start" }, effects: { "SixthSense/1": { type: "active.hero.damageTaken.down", value: [4, 8, 12, 16, 20] } } }, Fluorescence: { description: "Grants all troops' attack a 50% chance of increasing damage dealt by X%", trigger: { type: "attack", probability: [50, 50, 50, 50, 50] }, effects: { "Fluorescence/1": { type: "active.hero.lethality.up", value: [10, 20, 30, 40, 50], units: { applies_to: "trigger.source" }, duration: { attacks: { count: 1 } } } } } } }, Natalia: { name: "Natalia", hero_generation: "S1_natalia", troop_type: "infantry", skills: { WildlingRoar: { description: "granting a 40% chance of reducing all troops' Damage taken by X%", trigger: { type: "turn", probability: [40, 40, 40, 40, 40] }, effects: { "WildlingRoar/1": { type: "active.hero.damageTaken.down", value: [10, 20, 30, 40, 50], units: { applies_to: "all" }, duration: { turns: { count: 1 } } } } }, QueenOfTheWild: { description: "Increasing Attack by X% for all troops", trigger: { type: "battle_start" }, effects: { "QueenOfTheWild/1": { type: "active.hero.attack.up", value: [5, 10, 15, 20, 25] } } }, CallOfTheWild: { description: "Increasing damage dealt by X% for all troops", trigger: { type: "battle_start" }, effects: { "CallOfTheWild/1": { type: "active.hero.lethality.up", value: [5, 10, 15, 20, 25] } } }, GaleForce: { description: "Widget bonus: Increase Lethality by X% for all troops when defending", trigger: { type: "pre_battle" }, requirements: [{ level: 1, type: "engagement_type", value: "rally" }], effects: { "GaleForce/1": { type: "passive.lethality.up", value: [5, 7.5, 10, 12.5, 15] } } } } }, Mia: { name: "Mia", hero_generation: "S3", troop_type: "lancer", skills: { BadLuckStreak: { description: "Grants all troops attack a 50% chance of cursing the target, increasing their damage taken by X%", trigger: { type: "attack", probability: [50, 50, 50, 50, 50] }, effects: { "BadLuckStreak/1": { type: "active.hero.damageTaken.up", value: [10, 20, 30, 40, 50], units: { applies_to: "target" }, duration: { turns: { count: 1, delay: 1 } }, same_effect_stacking: "max" } } }, LuckyCharm: { description: "Grants a 50% chance of boosting troops' Attack by X%", trigger: { type: "attack", probability: [50, 50, 50, 50, 50] }, effects: { "LuckyCharm/1": { type: "extra_skill_attack", value: [10, 20, 30, 40, 50], units: { applies_to: "trigger.source", applies_vs: "any" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }] } } }, RitualDeciphering: { description: "Grants a 40% chance of reducing damage taken by X% for all troops", trigger: { type: "turn", probability: [40, 40, 40, 40, 40] }, effects: { "RitualDeciphering/1": { type: "active.hero.damageTaken.down", value: [10, 20, 30, 40, 50], duration: { turns: { count: 1 } }, same_effect_stacking: "max" } } }, PrecisionDrive: { description: "Widget bonus: Increase Attack by X% for all troops when attacking", trigger: { type: "pre_battle" }, requirements: [{ level: 1, type: "engagement_type", value: "rally" }], effects: { "PrecisionDrive/1": { type: "passive.attack.up", value: [5, 7.5, 10, 12.5, 15] } } } } }, Hector: { name: "Hector", hero_generation: "S5", troop_type: "infantry", skills: { SurvivalInstincts: { description: "Hector's presence grants a 40% chance of reducing damage taken by X% for all troops", trigger: { type: "turn", probability: [40, 40, 40, 40, 40] }, effects: { "SurvivalInstincts/1": { type: "active.hero.damageTaken.down", value: [10, 20, 30, 40, 50], duration: { turns: { count: 1 } }, same_effect_stacking: "max" } } }, Rampant: { description: "Increases infantry's damage dealt by X% and marksmen's damage dealt by X%, it is effective for 10 attacks, with each attack's damage boost being 85% of the previous one.", trigger: { type: "battle_start" }, effects: { "Rampant/1": { type: "active.hero.damage.up", value: [100, 125, 150, 175, 200], units: { applies_to: ["infantry"], applies_vs: "any" }, duration: { attacks: { count: 10 } }, value_evolution: { type: "pct_decay", step: "attack", value: 15 } }, "Rampant/2": { type: "active.hero.damage.up", value: [20, 40, 60, 80, 100], units: { applies_to: ["marksman"], applies_vs: "any" }, duration: { attacks: { count: 10 } }, value_evolution: { type: "pct_decay", step: "attack", value: 15 } } } }, Blitz: { description: "Grants all troops' attack a 25% chance of dealing X% damage", trigger: { type: "attack", probability: [25, 25, 25, 25, 25] }, effects: { "Blitz/1": { type: "extra_skill_attack", value: [20, 40, 60, 80, 100], units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "effect.applies_vs" }] } } }, BulwarkCommander: { description: "Widget bonus: Increase Attack by X% for all troops when defending", trigger: { type: "pre_battle" }, requirements: [{ level: 1, type: "engagement_type", value: "garrison" }], effects: { "BulwarkCommander/1": { type: "passive.attack.up", value: [5, 7.5, 10, 12.5, 15] } } } } }, Bradley: { name: "Bradley", hero_generation: "S7", troop_type: "marksman", skills: { VeteransMight: { description: "Bradley's years of combat experience enables him to destroy enemies efficiently, increasing Attack by X% for all troops.", trigger: { type: "battle_start" }, effects: { "VeteransMight/1": { type: "active.hero.attack.up", value: [5, 10, 15, 20, 25] } } }, PowerShot: { description: "Bradley uses his expertise in suppressive artillery against the enemy vanguard, increasing Damage Dealt to Lancers by X% and to Infantry by Y% for all troops.", trigger: { type: "engagement", source: "any", target: ["lancer", "infantry"] }, effects: { "PowerShot/1": { type: "type.single_target.damage.up", value: [6, 12, 18, 24, 30], engaged_with: ["lancer"], units: { applies_to: "trigger.source" }, duration: { turns: { count: 1 } } }, "PowerShot/2": { type: "type.single_target.damage.up", value: [5, 10, 15, 20, 25], engaged_with: ["infantry"], units: { applies_to: "trigger.source" }, duration: { turns: { count: 1 } } } } }, TacticalAssistance: { description: "Bradley will press every advantage against a beleaguered enemy, increasing Damage Dealt by X% for all troops for 2 turns every 4 turns.", trigger: { type: "turn", every: 4 }, effects: { "TacticalAssistance/1": { type: "active.hero.damage.up", value: [6, 12, 18, 24, 30], duration: { turns: { count: 2 } }, same_effect_stacking: "max" } } }, SiegeInsight: { description: "Widget bonus: Increase Attack by X% for all troops when defending", trigger: { type: "pre_battle" }, requirements: [{ level: 1, type: "engagement_type", value: "garrison" }], effects: { "SiegeInsight/1": { type: "passive.attack.up", value: [5, 7.5, 10, 12.5, 15] } } } } }, Cloris: { name: "Cloris", troop_type: "marksman", skills: {} }, Smith: { name: "Smith", troop_type: "infantry", skills: {} }, Eugene: { name: "Eugene", troop_type: "infantry", skills: {} }, Charlie: { name: "Charlie", troop_type: "lancer", skills: {} }, Sergey: { name: "Sergey", hero_generation: "SR", troop_type: "infantry", skills: { DefendersEdge: { description: "Reduces damage taken by X% for all troops", trigger: { type: "battle_start" }, effects: { "DefendersEdge/1": { type: "active.hero.damageTaken.down", value: [4, 8, 12, 16, 20] } } }, Weaken: { description: "Reduces Attack by X% for all enemy troops", trigger: { type: "battle_start" }, effects: { "Weaken/1": { type: "active.hero.attack.down", value: [4, 8, 12, 16, 20], units: { applies_to: "enemy.any" } } } } } }, Ling: { name: "Ling", aliases: ["Ling Xue"], hero_generation: "SR", troop_type: "lancer", skills: { FearsomeAura: { description: "Reducing all enemy Troops' Attack by X%", trigger: { type: "battle_start" }, effects: { "FearsomeAura/1": { type: "active.hero.attack.down", value: [4, 8, 12, 16, 20], units: { applies_to: "enemy.any" } } } } } }, Lumak: { name: "Lumak", aliases: ["Lumak Bokan"], hero_generation: "SR", troop_type: "lancer", skills: { TacticalDeception: { description: "Reduces all enemy troops lethality by X%; archived official-client category.", trigger: { type: "battle_start" }, effects: { "TacticalDeception/1": { type: "active.hero.lethality.down", value: [4, 8, 12, 16, 20], units: { applies_to: "enemy.any" } } } } } }, Gina: { name: "Gina", troop_type: "marksman", skills: {} }, Zinman: { name: "Zinman", hero_generation: "S1", troop_type: "marksman", skills: { Implacable: { description: "Increasing all troops' Defense by X% and Health by X%", trigger: { type: "battle_start" }, effects: { "Implacable/1": { type: "active.hero.defense.up", value: [2, 4, 6, 8, 10] }, "Implacable/2": { type: "active.hero.health.up", value: [2, 4, 6, 8, 10] } } }, PositionalBattler: { description: "All friendly troops gain lethality. Archived official-client category.", trigger: { type: "battle_start" }, effects: { "PositionalBattler/1": { type: "active.hero.lethality.up", value: [5, 10, 15, 20, 25] } } } } }, Philly: { name: "Philly", hero_generation: "S2", troop_type: "lancer", skills: { VigorTactics: { description: "Increasing Attack by X% and Defense by X% for all troops", trigger: { type: "battle_start" }, effects: { "VigorTactics/1": { type: "active.hero.attack.up", value: [3, 6, 9, 12, 15] }, "VigorTactics/2": { type: "active.hero.defense.up", value: [2, 4, 6, 8, 10] } } }, DosageBoost: { description: "Granting all troops' attack a 25% chance of dealing X% damage", trigger: { type: "attack", probability: [25, 25, 25, 25, 25] }, effects: { "DosageBoost/1": { type: "extra_skill_attack", value: [20, 40, 60, 80, 100], units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "effect.applies_vs" }] } } }, NumbingSpores: { description: "granting a 40% chance of reducing all troops' Damage taken by X%", trigger: { type: "turn", probability: [40, 40, 40, 40, 40] }, effects: { "NumbingSpores/1": { type: "active.hero.damageTaken.down", value: [10, 20, 30, 40, 50], units: { applies_to: "all" }, duration: { turns: { count: 1 } } } } } } }, Logan: { name: "Logan", hero_generation: "S3", troop_type: "infantry", skills: { LionStrike: { description: "Reducing all enemy Troops' Attack by X%", trigger: { type: "battle_start" }, effects: { "LionStrike/1": { type: "active.hero.attack.down", value: [4, 8, 12, 16, 20], units: { applies_to: "enemy.any" } } } }, LionIntimidation: { description: "Reducing damage taken by X% for all troops", trigger: { type: "battle_start" }, effects: { "LionIntimidation/1": { type: "active.hero.damageTaken.down", value: [4, 8, 12, 16, 20] } } }, LeaderInspiration: { description: "Increasing Health by X% for all troops", trigger: { type: "battle_start" }, effects: { "LeaderInspiration/1": { type: "active.hero.health.up", value: [5, 10, 15, 20, 25] } } } } }, Greg: { name: "Greg", hero_generation: "S3", troop_type: "marksman", skills: { SwordOfJustice: { description: "Granting a 20% chance of increasing damage dealt by X% for all troops for 3 turns", trigger: { type: "turn", probability: [20, 20, 20, 20, 20] }, effects: { "SwordOfJustice/1": { type: "active.hero.damage.up", value: [8, 16, 24, 32, 40], same_effect_stacking: "max", units: { applies_to: "all", applies_vs: "any" }, duration: { turns: { count: 3 } } } } }, DeterrenceOfLaw: { description: "20% chance on attack to reduce the target troop type's lethality for two turns. Archived official-client category.", trigger: { type: "attack", probability: [20, 20, 20, 20, 20] }, effects: { "DeterrenceOfLaw/1": { type: "active.hero.lethality.down", value: [10, 20, 30, 40, 50], same_effect_stacking: "max", units: { applies_to: "trigger.target", applies_vs: "self.any" }, duration: { turns: { count: 2, delay: 1 } } } } }, LawAndOrder: { description: "Increasing Health by X% for all troops", trigger: { type: "battle_start" }, effects: { "LawAndOrder/2": { type: "active.hero.health.up", value: [5, 10, 15, 20, 25] } } } } }, Ahmose: { name: "Ahmose", hero_generation: "S4", troop_type: "infantry", skills: { ViperFormation: { description: "His infantry pauses the attack once every 4 times reducing damage taken by Lancers and Marksmen by X% and Infantry by X% for 2 turns", trigger: { type: "attack", every: 4, source: "infantry" }, effects: { "ViperFormation/1": { type: "no_attack", units: { applies_to: ["infantry"] }, duration: { turns: { count: 1, delay: 1 } }, reason: "Protection starts when the Infantry pause is used, with no additional turn delay." }, "ViperFormation/2": { type: "active.hero.damageTaken.down", value: [10, 15, 20, 25, 30], units: { applies_to: ["lancer", "marksman"] }, duration: { turns: { count: 2, delay: 1 } } }, "ViperFormation/3": { type: "active.hero.damageTaken.down", value: [10, 25, 40, 55, 70], units: { applies_to: ["infantry"] }, duration: { turns: { count: 2, delay: 1 } } } } }, PrayerOfFlame: { description: "Ahmose amplifies the combat spirit of friendly infantry with the power of Fire Crystal, increasing their damage dealt by X%", trigger: { type: "battle_start" }, effects: { "PrayerOfFlame/1": { type: "active.hero.damage.up", value: [20, 40, 60, 80, 100], units: { applies_to: ["infantry"] } } } }, BladeOfLight: { description: "Increases his infantries' damage dealt per attack by X% and the target's damage taken by X% for 1 turn", trigger: { type: "attack", source: "infantry" }, effects: { "BladeOfLight/1": { type: "extra_skill_attack", value: [12, 24, 36, 48, 60], units: { applies_to: ["infantry"] }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }] }, "BladeOfLight/2": { type: "active.hero.damageTaken.up", value: [5, 10, 15, 20, 25], units: { applies_to: "target" }, duration: { turns: { delay: 1, count: 1 } }, same_effect_stacking: "add" } } } } }, Reina: { name: "Reina", hero_generation: "S4", troop_type: "lancer", skills: { AssassinsInstinct: { description: "Increasing normal attack damage by X% for all troops", trigger: { type: "battle_start" }, effects: { "AssassinsInstinct/1": { type: "type.normal.damage.up", applies_to_damage_kinds: ["normal"], value: [10, 15, 20, 25, 30], units: { applies_to: "all", applies_vs: "any" } } } }, SwiftJive: { description: "TBD dodge semantics: Grants all troops a X% chance of dodging normal attacks", status: "tbd", notes: "Modeled as an enemy attack trigger with trigger-level probability. Exact dodge response timing remains TBD for implementation.", trigger: { type: "attack", probability: [4, 8, 12, 16, 20], source: "enemy.any", target: "self.any" }, effects: { "SwiftJive/1": { type: "dodge", units: { applies_to: "target", applies_vs: "trigger.source" }, duration: { attacks: { count: 1 } } } } }, ShadowBlade: { description: "With Reina's clever tactics, her Lancers have a 25% chance of performing an extra attack, dealing X% damage", trigger: { type: "attack", probability: [25, 25, 25, 25, 25], source: "lancer" }, effects: { "ShadowBlade/1": { type: "extra_skill_attack", value: [120, 140, 160, 180, 200], units: { applies_to: ["lancer"], applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "effect.applies_vs" }] } } } } }, Lynn: { name: "Lynn", hero_generation: "S4", troop_type: "marksman", skills: { SongOfLion: { description: "Granting a 40% chance of increasing damage dealt by X% for all troops", trigger: { type: "turn", probability: [40, 40, 40, 40, 40] }, effects: { "SongOfLion/1": { type: "active.hero.lethality.up", value: [10, 20, 30, 40, 50], duration: { turns: { count: 1 } }, same_effect_stacking: "max" } } }, MelancholicBallad: { description: "Reduces enemy lethality for all enemy troops. Archived official-client category.", trigger: { type: "battle_start" }, effects: { "MelancholicBallad/1": { type: "active.hero.lethality.down", value: [4, 8, 12, 16, 20], units: { applies_to: "enemy.any" } } } }, OonaiCadenza: { description: "Increases her marksmen attack by X% for every 3 attacks. Stackable, and lasts until the end of battle", trigger: { type: "attack", every: 3, source: "marksman" }, effects: { "OonaiCadenza/1": { type: "active.hero.attack.up", value: [1, 2, 3, 4, 5], units: { applies_to: ["marksman"] }, same_effect_stacking: "add" } } } } }, Norah: { name: "Norah", hero_generation: "S5", troop_type: "lancer", skills: { CombinedArms: { description: "Decreasing damage taken by X% and boosting damage dealt by X% for infantry and marksmen", trigger: { type: "battle_start" }, effects: { "CombinedArms/1": { type: "active.hero.damageTaken.down", value: [3, 6, 9, 12, 15], units: { applies_to: ["infantry", "marksman"] } }, "CombinedArms/2": { type: "active.hero.damage.up", value: [3, 6, 9, 12, 15], units: { applies_to: ["infantry", "marksman"], applies_vs: "any" } } } }, SneakStrike: { description: "Granting her lancers a 20% chance of dealing X% extra damage to all enemies on attack", trigger: { type: "attack", probability: [20, 20, 20, 20, 20], source: "lancer" }, effects: { "SneakStrike/1": { type: "extra_skill_attack", value: [20, 40, 60, 80, 100], units: { applies_to: ["lancer"], applies_vs: "any" }, duration: { turns: { count: 1 } }, trigger_damage_jobs: [{ source: "use.source", target: "enemy.living" }] } } }, Momentum: { description: "Increasing all troops damage dealt by X% and reducing their damage taken by X%, every five attacks made by lancers for 2 turns", trigger: { type: "attack", every: 5, source: "lancer" }, effects: { "Momentum/1": { type: "active.hero.damage.up", value: [5, 10, 15, 20, 25], units: { applies_to: "all", applies_vs: "any" }, duration: { turns: { count: 2, delay: 1 } } }, "Momentum/2": { type: "active.hero.damageTaken.down", value: [5, 10, 15, 20, 25], duration: { turns: { count: 2, delay: 1 } } } } } } }, Gwen: { name: "Gwen", hero_generation: "S5", troop_type: "marksman", skills: { EagleVision: { description: "Increasing target's damage taken by X%", trigger: { type: "attack", source: "self.any" }, effects: { "EagleVision/1": { type: "active.hero.damageTaken.up", value: [5, 10, 15, 20, 25], units: { applies_to: "trigger.target" }, duration: { attacks: { count: 1, delay: 1 } } } } }, AirDominance: { description: "Grants all troops' attack X% extra damage after every 5 attacks and causes the target to receive X% extra damage for its next attack received", trigger: { type: "attack", every: 6, source: "self.any" }, effects: { "AirDominance/1": { type: "extra_skill_attack", value: [20, 40, 60, 80, 100], units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }], trigger_effects: { "AirDominance/2": { type: "active.hero.damageTaken.up", value: [5, 7.5, 10, 12.5, 15], units: { applies_to: "parent.use.target" }, same_effect_stacking: "max", duration: { attacks: { count: 1 } } } } } } }, Blastmaster: { description: "Gwen equips her Marksmen with grenades, dealing X% extra damage to all enemies on the next attack of every 4 attacks", trigger: { type: "attack", every: 5, source: "marksman" }, effects: { "Blastmaster/1": { type: "extra_skill_attack", value: [10, 20, 30, 40, 50], units: { applies_to: ["marksman"] }, trigger_damage_jobs: [{ source: "use.source", target: "enemy.living" }] } } } } }, WuMing: { name: "Wu Ming", hero_generation: "S6", troop_type: "infantry", skills: { ShadowsEvasion: { description: "Reducing troops' damage taken from normal attacks by X% and from skill attacks by Y%", trigger: { type: "battle_start" }, effects: { "ShadowsEvasion/1": { type: "type.normal.damageTaken.down", applies_to_damage_kinds: ["normal", "extra"], value: [5, 10, 15, 20, 25], units: { applies_to: ["infantry"] } }, "ShadowsEvasion/2": { type: "type.skill.damageTaken.down", applies_to_damage_kinds: ["skill"], value: [6, 12, 18, 24, 30], units: { applies_to: ["infantry"] } } } }, CrescentUplift: { description: "Increasing all troops' damage dealt by X%", trigger: { type: "battle_start" }, effects: { "CrescentUplift/1": { type: "active.hero.damage.up", value: [4, 8, 12, 16, 20] } } }, ElementalResonance: { description: "Increasing skill damage dealt by X% for all troops", trigger: { type: "battle_start" }, effects: { "ElementalResonance/1": { type: "type.skill.damage.up", applies_to_damage_kinds: ["skill"], value: [5, 10, 15, 20, 25] } } } } }, Renee: { name: "Renee", hero_generation: "S6", troop_type: "lancer", skills: { NightmareTrace: { description: "Troops place Dream Marks on targets every two turns, dealing extra Lancer damage once next turn", trigger: { type: "turn", every: 2 }, effects: { "NightmareTrace/mark": { units: { applies_to: "self.lancer", applies_vs: "enemy.any" }, duration: { turns: { count: 1 }, attacks: { count: 1 } }, trigger_effects: { "NightmareTrace/1": { type: "extra_skill_attack", value: [40, 80, 120, 160, 200], units: { applies_to: "self.any", applies_vs: "parent.use.target" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target", damage_kind: "extra" }], duration: { turns: { delay: 1, count: 1 }, attacks: { count: 1 } } } } } } }, Dreamcatcher: { description: "Dream Marks highlight enemy vulnerabilities, increasing damage dealt by Lancers to marked targets", trigger: { type: "turn", every: 2 }, effects: { "Dreamcatcher/mark": { units: { applies_to: "self.lancer", applies_vs: "enemy.any" }, duration: { turns: { count: 1 }, attacks: { count: 1 } }, trigger_effects: { "Dreamcatcher/1": { type: "active.hero.damageTaken.up", applies_to_damage_kinds: ["normal", "extra"], value: [30, 60, 90, 120, 150], units: { applies_to: "parent.use.target", applies_vs: "parent.use.source" }, duration: { turns: { delay: 1, count: 1 } }, same_effect_stacking: "max" } } } } }, Dreamslice: { description: "Dream Marks expose enemy weaknesses, increasing damage taken by marked targets for all troops", trigger: { type: "turn", every: 2 }, effects: { "Dreamslice/mark": { units: { applies_to: "self.lancer", applies_vs: "enemy.any" }, duration: { turns: { count: 1 }, attacks: { count: 1 } }, trigger_effects: { "Dreamslice/1": { type: "active.hero.damageTaken.up", value: [15, 30, 45, 60, 75], units: { applies_to: "parent.use.target", applies_vs: "any" }, duration: { turns: { delay: 1, count: 1 } }, same_effect_stacking: "max" } } } } } } }, Wayne: { name: "Wayne", hero_generation: "S6", troop_type: "marksman", skills: { ThunderStrike: { description: "Wayne's brilliant battle planning allows all troops to launch an extra attack every 4 turns, dealing X% damage.", trigger: { type: "turn", every: 4 }, effects: { "ThunderStrike/1": { type: "extra_skill_attack", value: [20, 40, 60, 80, 100], units: { applies_to: "self.any", applies_vs: "enemy.any" }, duration: { turns: { count: 1 } }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }] } } }, RoundaboutHit: { description: "Wayne's stratagems can pierce the thickest of defenses. On every other attack, his Marksmen deal X% extra damage to enemy Lancers and Y% extra damage to enemy Marksmen.", trigger: { type: "attack", every: 2, source: "marksman" }, effects: { "RoundaboutHit/1": { type: "extra_skill_attack", value: [8, 16, 24, 32, 40], units: { applies_to: "trigger.source", applies_vs: "any" }, trigger_damage_jobs: [{ source: "use.source", target: ["lancer"] }] }, "RoundaboutHit/2": { type: "extra_skill_attack", value: [4, 8, 12, 16, 20], units: { applies_to: "trigger.source", applies_vs: "any" }, trigger_damage_jobs: [{ source: "use.source", target: ["marksman"] }] } } }, Fleet: { description: "Wayne ensures no misstep goes unpunished with an eagle's eye for weakness, granting all troops' attacks a X% Crit Rate.", trigger: { type: "attack", probability: [5, 10, 15, 20, 25] }, effects: { "Fleet/1": { type: "extra_skill_attack", value: [100, 100, 100, 100, 100], units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }] } } } } }, Edith: { name: "Edith", hero_generation: "S7", troop_type: "infantry", skills: { StrategicBalance: { description: "Mr. Tin's colossal presence automatically shields friendly ranged units, reducing damage taken by X% for Marksmen, and suppresses the enemy, increasing damage dealt by Y% for Lancers.", trigger: { type: "battle_start" }, effects: { "StrategicBalance/1": { type: "active.hero.damageTaken.down", value: [4, 8, 12, 16, 20], units: { applies_to: ["marksman"] } }, "StrategicBalance/2": { type: "active.hero.damage.up", value: [4, 8, 12, 16, 20], units: { applies_to: ["lancer"], applies_vs: "any" } } } }, Ironclad: { description: "Mr. Tin's metallic body functions as a fortified wall on the field, reducing damage taken by X% for Infantry.", trigger: { type: "battle_start" }, effects: { "Ironclad/1": { type: "active.hero.damageTaken.down", value: [4, 8, 12, 16, 20], units: { applies_to: ["infantry"] } } } }, SteelSentinel: { description: "Edith's mobile defense system is reliable, increasing Health by X% for all troops.", trigger: { type: "battle_start" }, effects: { "SteelSentinel/1": { type: "active.hero.health.up", value: [5, 10, 15, 20, 25] } } } } }, Gordon: { name: "Gordon", hero_generation: "S7", troop_type: "lancer", skills: { VenomInfusion: { description: "Every 2 attacks, Lancers deal X% extra damage and apply poison to the target for 1 turn. Poisoned enemies deal Y% less damage.", trigger: { type: "attack", every: 2, source: "lancer" }, effects: { "VenomInfusion/mark": { units: { applies_to: "self.lancer", applies_vs: "enemy.any" }, duration: { turns: { count: 1 }, attacks: { count: 1 } }, trigger_effects: { "VenomInfusion/1": { type: "extra_skill_attack", value: [20, 40, 60, 80, 100], units: { applies_to: "self.any", applies_vs: "parent.use.target" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target", damage_kind: "extra" }], duration: { turns: { delay: 1, count: 1 }, attacks: { count: 1 } } } } }, "VenomInfusion/2": { type: "active.hero.damage.down", value: [4, 8, 12, 16, 20], units: { applies_to: "trigger.target" }, duration: { turns: { count: 1, delay: 1 } } } } }, ChemicalTerror: { description: "Gordon's envenomed weapons terrorizes the field, increasing Lancers' Damage Dealt by X% and reducing Damage Dealt by enemy troops by Y% for 1 turn every 3 turns.", trigger: { type: "turn", every: 3 }, effects: { "ChemicalTerror/1": { type: "active.hero.damage.up", value: [30, 60, 90, 120, 150], units: { applies_to: ["lancer"] }, duration: { turns: { count: 1 } }, same_effect_stacking: "max" }, "ChemicalTerror/2": { type: "active.hero.damage.down", value: [6, 12, 18, 24, 30], units: { applies_to: "enemy.any", applies_vs: "self.any" }, duration: { turns: { count: 1 } }, same_effect_stacking: "max" } } }, ToxicRelease: { description: "Gordon generates a defensive bio-toxic fog, increasing Damage Taken by enemy Infantry by X% while reducing Damage Dealt by enemy Marksmen by Y% for 2 turns every 4 turns.", trigger: { type: "turn", every: 4 }, effects: { "ToxicRelease/1": { type: "active.hero.damageTaken.up", value: [6, 12, 18, 24, 30], units: { applies_to: "enemy.infantry" }, duration: { turns: { count: 2 } }, same_effect_stacking: "max" }, "ToxicRelease/2": { type: "active.hero.damage.down", value: [6, 12, 18, 24, 30], units: { applies_to: "enemy.marksman" }, duration: { turns: { count: 2 } }, same_effect_stacking: "max" } } } } }, Gatot: { name: "Gatot", hero_generation: "S8", troop_type: "infantry", skills: { GoldenGuard: { description: "Gatot commands his troops with imperial guard tactics, increasing his Infantry's Defense by X%.", trigger: { type: "battle_start" }, effects: { "GoldenGuard/1": { type: "active.hero.defense.up", value: [6, 12, 18, 24, 30], units: { applies_to: ["infantry"] } } } }, KingsBestowal: { description: "The great kings bless Gatot's Infantry, granting Infantry a Shield with protection equal to Attack * X% each time they attack, for 1 turn.", trigger: { type: "attack", source: "infantry" }, effects: { "KingsBestowal/1": { type: "active.hero.shield", value: [6, 12, 18, 24, 30], value_formula: { type: "percent_of", source: "trigger.source_attack" }, units: { applies_to: "trigger.source", applies_vs: "enemy.any" }, duration: { turns: { delay: 1, count: 1 } }, same_effect_stacking: "max" } } }, RoyalLegion: { description: "Gatot's formidable legion instills fear in enemies, reducing their Attack by X%.", trigger: { type: "battle_start" }, effects: { "RoyalLegion/1": { type: "active.hero.attack.down", value: [5, 10, 15, 20, 25], units: { applies_to: "enemy.any" } } } } } }, Sonya: { name: "Sonya", hero_generation: "S8", troop_type: "lancer", skills: { TreasureHunter: { description: "Everyone has a share when the legendary ocean treasure is found! Sonya's promise inspires everyone, increasing Damage by X% for all troops.", trigger: { type: "battle_start" }, effects: { "TreasureHunter/1": { type: "active.hero.damage.up", value: [4, 8, 12, 16, 20] } } }, BountyTemptation: { description: "Sonya motivates her Troops with bounty, making her Lancers deal X% more damage every 2 attacks and increasing Attack by Y% for all troops for 1 turn.", trigger: { type: "attack", every: 2, source: "lancer" }, effects: { "BountyTemptation/1": { type: "extra_skill_attack", value: [15, 30, 45, 60, 75], units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }] }, "BountyTemptation/2": { type: "active.hero.attack.up", value: [5, 10, 15, 20, 25], duration: { turns: { count: 1, delay: 1 } }, same_effect_stacking: "max" } } }, TorrentialImpact: { description: "Sonya's Lancers will seize every chance to launch a surprise raid like underwater currents. Her Lancers deal X% damage every 5 turns and stun the target for 1 turn.", trigger: { type: "turn", every: 5 }, effects: { "TorrentialImpact/1": { type: "extra_skill_attack", value: [50, 100, 150, 200, 250], units: { applies_to: "self.lancer", applies_vs: "enemy.any" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }], trigger_effects: { "TorrentialImpact/2": { type: "no_attack", units: { applies_to: "parent.use.target", applies_vs: "any" }, duration: { turns: { count: 1, delay: 1 } } } } } } } } }, Hendrik: { name: "Hendrik", hero_generation: "S8", troop_type: "marksman", skills: { WormsRavage: { description: "Captain Hendrik commands a gigantic naval shipworm to gnaw at the enemies' armor, reducing all enemy troops' Defense by X%.", trigger: { type: "battle_start" }, effects: { "WormsRavage/1": { type: "active.hero.defense.down", value: [5, 10, 15, 20, 25], units: { applies_to: "enemy.any" } } } }, ArmorOfBarnacles: { description: "Hendrik covers all friendly Troops with a layer of hard-shelled barnacles every 4 turns, increasing their Defense by X% for 2 turns.", trigger: { type: "turn", every: 4 }, effects: { "ArmorOfBarnacles/1": { type: "active.hero.defense.up", value: [6, 12, 18, 24, 30], duration: { turns: { count: 2 } } } } }, DragonsHeir: { description: "Every 3 turns, the ancient abyssal spirit's descendants will work together with Hendrik's Marksmen to launch an attack, dealing X% damage to all enemies.", trigger: { type: "turn", every: 3 }, effects: { "DragonsHeir/1": { type: "extra_skill_attack", value: [8, 16, 24, 32, 40], units: { applies_to: "marksman", applies_vs: "any" }, trigger_damage_jobs: [{ source: "use.source", target: "enemy.living" }] } } } } }, Magnus: { name: "Magnus", hero_generation: "S9", troop_type: "infantry", skills: { Rapacious: { description: "Magnus rouses his troops with brutal intensity, boosting friendly Troop Attack by X%.", trigger: { type: "battle_start" }, effects: { "Rapacious/1": { type: "active.hero.attack.up", value: [5, 10, 15, 20, 25] } } }, IronPhalanx: { description: "Infantry attacks have a 40% chance to increase all friendly troop Defense for one turn.", trigger: { type: "attack", probability: [40, 40, 40, 40, 40], source: "infantry" }, effects: { "IronPhalanx/1": { type: "active.hero.defense.up", value: [10, 20, 30, 40, 50], units: { applies_to: "self.any" }, duration: { turns: { delay: 1, count: 1 } }, same_effect_stacking: "max" } } }, Iceman: { description: "Magnus reduces damage taken by friendly Infantry by X% while boosting friendly Marksmen damage by X%.", trigger: { type: "battle_start" }, effects: { "Iceman/1": { type: "active.hero.damageTaken.down", value: [2, 4, 6, 8, 10], units: { applies_to: ["infantry"] } }, "Iceman/2": { type: "active.hero.damage.up", value: [2, 4, 6, 8, 10], units: { applies_to: ["marksman"] } } } } } }, Fred: { name: "Fred", hero_generation: "S9", troop_type: "lancer", skills: { HydraulicSuppression: { description: "Fred's water volleys destroy opponent momentum, reducing all enemy troops' Lethality by X%.", trigger: { type: "battle_start" }, effects: { "HydraulicSuppression/1": { type: "active.hero.lethality.down", value: [4, 8, 12, 16, 20], units: { applies_to: "enemy.any" } } } }, Acidification: { description: "Fred coats enemy Infantry shields with a special acidic blend, amplifying their damage taken by X%.", trigger: { type: "battle_start" }, effects: { "Acidification/1": { type: "active.hero.damageTaken.up", value: [4, 8, 12, 16, 20], units: { applies_to: "enemy.infantry" } } } }, Floodbringer: { description: "Fred's Lancers deal X% additional damage every 4 strikes and reduce enemy troop damage dealt by Y% on the next turn.", trigger: { type: "attack", every: 4, source: "lancer" }, effects: { "Floodbringer/1": { type: "extra_skill_attack", value: [40, 80, 120, 160, 200], units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }] }, "Floodbringer/2": { type: "active.hero.damage.down", value: [4, 8, 12, 16, 20], units: { applies_to: "enemy.any" }, duration: { turns: { delay: 1, count: 1 } }, same_effect_stacking: "max" } } } } }, Xura: { name: "Xura", hero_generation: "S9", troop_type: "marksman", skills: { FungalFog: { description: "Xura releases an underground fungi that quickly multiplies to block enemy vision, reducing damage dealt to friendly troops by X%.", trigger: { type: "battle_start" }, effects: { "FungalFog/1": { type: "active.hero.damageTaken.down", value: [4, 8, 12, 16, 20], units: { applies_to: "self.any" } } } }, PiercingArrow: { description: "Xura's Marksmen deal X% additional damage every 2 strikes and make their target take Y% more damage for 1 turn.", trigger: { type: "attack", every: 2, source: "marksman" }, effects: { "PiercingArrow/1": { type: "extra_skill_attack", value: [20, 40, 60, 80, 100], units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }] }, "PiercingArrow/2": { type: "active.hero.damageTaken.up", value: [5, 10, 15, 20, 25], units: { applies_to: "trigger.target", applies_vs: "any" }, duration: { turns: { count: 1, delay: 1 } }, same_effect_stacking: "max" } } }, Unorthodoxy: { description: "Xura increases Marksmen damage dealt by X% while reducing their damage taken by Y%.", trigger: { type: "battle_start" }, effects: { "Unorthodoxy/1": { type: "active.hero.damageTaken.down", value: [3, 6, 9, 12, 15], units: { applies_to: ["marksman"] } }, "Unorthodoxy/2": { type: "active.hero.damage.up", value: [2, 4, 6, 8, 10], units: { applies_to: ["marksman"] } } } } } }, Gregory: { name: "Gregory", hero_generation: "S10", troop_type: "infantry", skills: { LegionOfTheSun: { description: "Gregory increases Attack by X% and Defense by Y% for all troops.", trigger: { type: "battle_start" }, effects: { "LegionOfTheSun/1": { type: "active.hero.attack.up", value: [3, 6, 9, 12, 15] }, "LegionOfTheSun/2": { type: "active.hero.defense.up", value: [2, 4, 6, 8, 10] } } }, ChargedAssault: { description: "Gregory grants all troops' normal attacks an X% chance of dealing critical damage.", trigger: { type: "attack", probability: [5, 10, 15, 20, 25] }, effects: { "ChargedAssault/1": { type: "extra_skill_attack", value: [100, 100, 100, 100, 100], units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }] } } }, Unbroken: { description: "Gregory reduces Infantry Damage Taken by X%.", trigger: { type: "battle_start" }, effects: { "Unbroken/1": { type: "active.hero.damageTaken.down", value: [4, 8, 12, 16, 20], units: { applies_to: ["infantry"] } } } } } }, Freya: { name: "Freya", hero_generation: "S10", troop_type: "lancer", skills: { FogOfWar: { description: "Freya reduces all enemy Troops' Attack by X%.", trigger: { type: "battle_start" }, effects: { "FogOfWar/1": { type: "active.hero.attack.down", value: [4, 8, 12, 16, 20], units: { applies_to: "enemy.any" } } } }, BloodMoonScythe: { description: "After her Lancers launch a normal attack, Freya has a 50% chance of performing Reap for X% damage.", trigger: { type: "attack", probability: [50, 50, 50, 50, 50], source: "lancer" }, effects: { "BloodMoonScythe/1": { type: "extra_skill_attack", value: [20, 40, 60, 80, 100], units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }] } } }, NightsVengeance: { description: "Freya reduces damage taken by X% and increases damage dealt by X% for friendly Infantry and Marksmen.", trigger: { type: "battle_start" }, effects: { "NightsVengeance/1": { type: "active.hero.damageTaken.down", value: [3, 6, 9, 12, 15], units: { applies_to: ["infantry", "marksman"] } }, "NightsVengeance/2": { type: "active.hero.damage.up", value: [3, 6, 9, 12, 15], units: { applies_to: ["infantry", "marksman"] } } } } } }, Blanchette: { name: "Blanchette", hero_generation: "S10", troop_type: "marksman", skills: { ArmedToTheTeeth: { description: "Blanchette increases all Troops' Lethality by X%.", trigger: { type: "battle_start" }, effects: { "ArmedToTheTeeth/1": { type: "active.hero.lethality.up", value: [5, 10, 15, 20, 25] } } }, BloodHunter: { description: "Blanchette's Marksmen fire a crystal blade every 3 rounds, dealing X% extra damage to their target.", trigger: { type: "turn", every: 3 }, effects: { "BloodHunter/1": { type: "extra_skill_attack", value: [15, 30, 45, 60, 75], units: { applies_to: "self.marksman", applies_vs: "enemy.any" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }] } } }, CrimsonSniper: { description: "Every 2 strikes, Blanchette's Marksmen deal X% extra damage to enemy Lancers and Y% extra damage to enemy Marksmen.", trigger: { type: "attack", every: 2, source: "marksman" }, effects: { "CrimsonSniper/1": { type: "extra_skill_attack", value: [8, 16, 24, 32, 40], units: { applies_to: "trigger.source", applies_vs: "any" }, trigger_damage_jobs: [{ source: "use.source", target: ["lancer"] }] }, "CrimsonSniper/2": { type: "extra_skill_attack", value: [4, 8, 12, 16, 20], units: { applies_to: "trigger.source", applies_vs: "any" }, trigger_damage_jobs: [{ source: "use.source", target: ["marksman"] }] } } } } }, Eleonora: { name: "Eleonora", hero_generation: "S11", troop_type: "infantry", skills: { SolarMajesty: { description: "\u6211\u519B\u5168\u4F53\u90E8\u961F\u751F\u547D\u503C\u63D0\u53475/10/15/20/25%\u3002", trigger: { type: "battle_start" }, effects: { "SolarMajesty/1": { type: "active.hero.health.up", value: [5, 10, 15, 20, 25] } } }, SolarisPhalanx: { description: "\u6211\u65B9\u76FE\u5175\u53D7\u5230\u7684\u4F24\u5BB3\u964D\u4F4E2/4/6/8/10%\uFF0C\u6211\u65B9\u5C04\u624B\u9020\u6210\u7684\u4F24\u5BB3\u63D0\u53472/4/6/8/10%\u3002", trigger: { type: "battle_start" }, effects: { "SolarisPhalanx/1": { type: "active.hero.damageTaken.down", units: { applies_to: ["infantry"] }, value: [2, 4, 6, 8, 10] }, "SolarisPhalanx/2": { type: "active.hero.damage.up", units: { applies_to: ["marksman"] }, value: [2, 4, 6, 8, 10] } } }, RadiantBlaze: { description: "\u76FE\u5175\u6BCF5\u6B21\u653B\u51FB\uFF0C\u6211\u519B\u5168\u4F53\u90E8\u961F\u9020\u6210\u7684\u4F24\u5BB3\u63D0\u53475/10/15/20/25%\uFF0C\u53D7\u5230\u7684\u4F24\u5BB3\u964D\u4F4E5/10/15/20/25%\uFF0C\u6301\u7EED2\u56DE\u5408\u3002", trigger: { type: "attack", source: "infantry", every: 5 }, effects: { "RadiantBlaze/1": { type: "active.hero.damage.up", units: { applies_to: "self.any" }, duration: { turns: { count: 2, delay: 1 } }, same_effect_stacking: "max", value: [5, 10, 15, 20, 25] }, "RadiantBlaze/2": { type: "active.hero.damageTaken.down", units: { applies_to: "self.any" }, duration: { turns: { count: 2, delay: 1 } }, same_effect_stacking: "max", value: [5, 10, 15, 20, 25] } } } } }, Lloyd: { name: "Lloyd", hero_generation: "S11", troop_type: "lancer", skills: { FlockDisruption: { description: "\u654C\u65B9\u5168\u4F53\u90E8\u961F\u7A7F\u900F\u529B\u964D\u4F4E4/8/12/16/20%\u3002", trigger: { type: "battle_start" }, effects: { "FlockDisruption/1": { type: "active.hero.lethality.down", units: { applies_to: "enemy.any" }, value: [4, 8, 12, 16, 20] } } }, IceFogBomb: { description: "\u6BCF3\u56DE\u5408\u7206\u70B8\u4E00\u6B21\uFF0C\u77DB\u5175\u4F24\u5BB3\u63D0\u534730/60/90/120/150%\uFF0C\u4F7F\u654C\u519B\u7A7F\u900F\u529B\u964D\u4F4E6/12/18/24/30%\uFF0C\u6301\u7EED1\u56DE\u5408\u3002", trigger: { type: "turn", every: 3 }, effects: { "IceFogBomb/1": { type: "active.hero.damage.up", units: { applies_to: "self.lancer" }, duration: { turns: { count: 1, delay: 0 } }, same_effect_stacking: "max", value: [30, 60, 90, 120, 150] }, "IceFogBomb/2": { type: "active.hero.lethality.down", units: { applies_to: "enemy.any" }, duration: { turns: { count: 1, delay: 0 } }, same_effect_stacking: "max", value: [6, 12, 18, 24, 30] } } }, Contraptions: { description: "\u670940%\u6982\u7387\u4F7F\u6211\u519B\u5168\u4F53\u90E8\u961F\u7A7F\u900F\u529B\u63D0\u534710/20/30/40/50%\u3002", trigger: { type: "turn", probability: [40, 40, 40, 40, 40] }, effects: { "Contraptions/1": { type: "active.hero.lethality.up", units: { applies_to: "self.any" }, duration: { turns: { count: 1, delay: 0 } }, same_effect_stacking: "max", value: [10, 20, 30, 40, 50] } } } } }, Rufus: { name: "Rufus", hero_generation: "S11", troop_type: "marksman", skills: { FlameCompany: { description: "\u6211\u519B\u5168\u4F53\u90E8\u961F\u653B\u51FB\u529B\u63D0\u53475/10/15/20/25%\u3002", trigger: { type: "battle_start" }, effects: { "FlameCompany/1": { type: "active.hero.attack.up", value: [5, 10, 15, 20, 25] } } }, ArmorShattering: { description: "\u5C04\u624B\u6BCF\u6B21\u653B\u51FB\u5BF9\u76EE\u6807\u9020\u621012/24/36/48/60%\u7684\u989D\u5916\u4F24\u5BB3\uFF0C\u5E76\u4F7F\u5176\u53D7\u5230\u7684\u4F24\u5BB3\u63D0\u53475/10/15/20/25%\uFF0C\u6301\u7EED1\u56DE\u5408\u3002", trigger: { type: "attack", source: "marksman" }, effects: { "ArmorShattering/1": { type: "extra_skill_attack", units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }], value: [12, 24, 36, 48, 60] }, "ArmorShattering/2": { type: "active.hero.damageTaken.up", units: { applies_to: "trigger.target", applies_vs: "any" }, duration: { turns: { count: 1, delay: 1 } }, same_effect_stacking: "max", value: [5, 10, 15, 20, 25] } } }, ViolentIntimidation: { description: "\u6211\u519B\u5168\u4F53\u90E8\u961F\u653B\u51FB\u65F6\u670920%\u6982\u7387\u4F7F\u76EE\u6807\u7A7F\u900F\u529B\u964D\u4F4E10/20/30/40/50%\uFF0C\u6301\u7EED2\u56DE\u5408\u3002", trigger: { type: "attack", probability: [20, 20, 20, 20, 20] }, effects: { "ViolentIntimidation/1": { type: "active.hero.lethality.down", units: { applies_to: "trigger.target", applies_vs: "any" }, duration: { turns: { count: 2, delay: 1 } }, same_effect_stacking: "max", value: [10, 20, 30, 40, 50] } } } } }, Hervor: { name: "Hervor", hero_generation: "S12", troop_type: "infantry", skills: { WarCry: { description: "\u6211\u519B\u5168\u4F53\u90E8\u961F\u7A7F\u900F\u529B\u63D0\u53475/10/15/20/25%\u3002", trigger: { type: "battle_start" }, effects: { "WarCry/1": { type: "active.hero.lethality.up", value: [5, 10, 15, 20, 25] } } }, UndyingArmy: { description: "\u76FE\u5175\u53D7\u5230\u666E\u901A\u653B\u51FB\u7684\u4F24\u5BB3\u964D\u4F4E5/10/15/20/25%\uFF0C\u53D7\u5230\u6280\u80FD\u4F24\u5BB3\u964D\u4F4E6/12/18/24/30%\u3002", trigger: { type: "battle_start" }, effects: { "UndyingArmy/1": { type: "type.normal.damageTaken.down", units: { applies_to: ["infantry"] }, applies_to_damage_kinds: ["normal", "extra"], value: [5, 10, 15, 20, 25] }, "UndyingArmy/2": { type: "type.skill.damageTaken.down", units: { applies_to: ["infantry"] }, applies_to_damage_kinds: ["skill"], value: [6, 12, 18, 24, 30] } } }, WillOfWar: { description: "\u76FE\u5175\u53D7\u5230\u7684\u4F24\u5BB3\u964D\u4F4E3/6/9/12/15%\uFF0C\u9020\u6210\u7684\u4F24\u5BB3\u63D0\u53472/4/6/8/10%\u3002", trigger: { type: "battle_start" }, effects: { "WillOfWar/1": { type: "active.hero.damageTaken.down", units: { applies_to: ["infantry"] }, value: [3, 6, 9, 12, 15] }, "WillOfWar/2": { type: "active.hero.damage.up", units: { applies_to: ["infantry"] }, value: [2, 4, 6, 8, 10] } } } } }, Garrol: { name: "Garrol", hero_generation: "S12", troop_type: "lancer", skills: { GuardianWing: { description: "\u6211\u519B\u5168\u4F53\u90E8\u961F\u53D7\u5230\u7684\u4F24\u5BB3\u964D\u4F4E4/8/12/16/20%\u3002", trigger: { type: "battle_start" }, effects: { "GuardianWing/1": { type: "active.hero.damageTaken.down", value: [4, 8, 12, 16, 20] } } }, FormationBreaker: { description: "\u6211\u519B\u5168\u4F53\u90E8\u961F\u5BF9\u77DB\u5175\u7684\u4F24\u5BB3\u63D0\u53476/12/18/24/30%\uFF0C\u5BF9\u76FE\u5175\u7684\u4F24\u5BB3\u63D0\u53475/10/15/20/25%\u3002", trigger: { type: "battle_start" }, effects: { "FormationBreaker/1": { type: "active.hero.damage.up", units: { applies_to: "self.any", applies_vs: "enemy.lancer" }, value: [6, 12, 18, 24, 30] }, "FormationBreaker/2": { type: "active.hero.damage.up", units: { applies_to: "self.any", applies_vs: "enemy.infantry" }, value: [5, 10, 15, 20, 25] } } }, BannerOfGlory: { description: "\u6211\u519B\u5168\u4F53\u90E8\u961F\u653B\u51FB\u529B\u63D0\u53473/6/9/12/15%\uFF0C\u9632\u5FA1\u529B\u63D0\u53472/4/6/8/10%\u3002", trigger: { type: "battle_start" }, effects: { "BannerOfGlory/1": { type: "active.hero.attack.up", value: [3, 6, 9, 12, 15] }, "BannerOfGlory/2": { type: "active.hero.defense.up", value: [2, 4, 6, 8, 10] } } } } }, Ligeia: { name: "Ligeia", hero_generation: "S12", troop_type: "marksman", skills: { SteelFangs: { description: "\u654C\u519B\u5168\u4F53\u90E8\u961F\u9632\u5FA1\u529B\u964D\u4F4E5/10/15/20/25%\u3002", trigger: { type: "battle_start" }, effects: { "SteelFangs/1": { type: "active.hero.defense.down", units: { applies_to: "enemy.any" }, value: [5, 10, 15, 20, 25] } } }, CorrosiveVenom: { description: "\u5C04\u624B\u6BCF2\u6B21\u653B\u51FB\u5BF9\u76EE\u6807\u9020\u621020/40/60/80/100%\u989D\u5916\u4F24\u5BB3\uFF0C\u4F7F\u76EE\u6807\u53D7\u5230\u7684\u4F24\u5BB3\u63D0\u53475/10/15/20/25%\uFF0C\u6301\u7EED1\u56DE\u5408\u3002", trigger: { type: "attack", source: "marksman", every: 2 }, effects: { "CorrosiveVenom/1": { type: "extra_skill_attack", units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }], value: [20, 40, 60, 80, 100] }, "CorrosiveVenom/2": { type: "active.hero.damageTaken.up", units: { applies_to: "trigger.target", applies_vs: "any" }, duration: { turns: { count: 1, delay: 1 } }, same_effect_stacking: "max", value: [5, 10, 15, 20, 25] } } }, PoisonFang: { description: "\u5C04\u624B\u6BCF\u653B\u51FB2\u6B21\u53EF\u4F7F\u76EE\u6807\u4E2D\u6BD2\uFF0C\u989D\u5916\u9020\u621020/40/60/80/100%\u7684\u4F24\u5BB3\uFF0C\u5E76\u4F7F\u76EE\u6807\u9020\u6210\u7684\u4F24\u5BB3\u964D\u4F4E4/8/12/16/20%\uFF0C\u6301\u7EED1\u56DE\u5408\u3002", trigger: { type: "attack", source: "marksman", every: 2 }, effects: { "PoisonFang/1": { type: "extra_skill_attack", units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }], value: [20, 40, 60, 80, 100] }, "PoisonFang/2": { type: "active.hero.damage.down", units: { applies_to: "trigger.target", applies_vs: "any" }, duration: { turns: { count: 1, delay: 1 } }, same_effect_stacking: "max", value: [4, 8, 12, 16, 20] } } } } }, Gisela: { name: "Gisela", hero_generation: "S13", troop_type: "infantry", skills: { AlloyShields: { description: "\u7528\u5965\u65AF\u7279\u66FC\u5DE5\u827A\u6539\u826F\u76FE\u724C\uFF0C\u4F7F\u6211\u65B9\u76FE\u5175\u7684\u9632\u5FA1\u529B\u63D0\u5347<color=#00f183>%{n1}%</color>\u3002", trigger: { type: "battle_start" }, effects: { "AlloyShields/1": { type: "active.hero.defense.up", units: { applies_to: ["infantry"] }, value: [6, 12, 18, 24, 30] } } }, TemporaryWorks: { description: "\u5409\u585E\u62C9\u64C5\u957F\u7528\u6218\u573A\u4E0A\u9057\u843D\u7684\u6750\u6599\u642D\u5EFA\u7B80\u6613\u5DE5\u4E8B\u3002\u5979\u9EBE\u4E0B\u7684\u76FE\u5175\u653B\u51FB\u65F6\u670940%\u51E0\u7387\u4F7F\u6211\u65B9\u5168\u4F53\u90E8\u961F\u9632\u5FA1\u529B\u63D0\u5347<color=#00f183>%{n1}%</color>\uFF0C\u6301\u7EED1\u56DE\u5408\u3002", trigger: { type: "attack", source: "infantry", probability: [40, 40, 40, 40, 40] }, effects: { "TemporaryWorks/1": { type: "active.hero.defense.up", units: { applies_to: "self.any" }, duration: { turns: { count: 1, delay: 1 } }, same_effect_stacking: "max", value: [10, 20, 30, 40, 50] } } }, PrototypeShield: { description: "\u4E3A\u6211\u519B\u5168\u4F53\u90E8\u961F\u88C5\u5907\u519B\u56E2\u62A4\u76FE\u8BD5\u4F5C\u578B\uFF0C\u670940%\u51E0\u7387\u4F7F\u5176\u53D7\u5230\u7684\u4F24\u5BB3\u964D\u4F4E<color=#00f183>%{n1}%</color>\u3002", trigger: { type: "attack", source: "enemy.any", target: "self.any", probability: [40, 40, 40, 40, 40] }, effects: { "PrototypeShield/1": { type: "active.hero.damageTaken.down", units: { applies_to: "trigger.target", applies_vs: "trigger.source" }, applies_to_damage_kinds: ["normal"], duration: { attacks: { count: 1 } }, value: [10, 20, 30, 40, 50] } } } } }, Flora: { name: "Flora", hero_generation: "S13", troop_type: "lancer", skills: { ThornDance: { description: "\u53EC\u5524\u957F\u6709\u950B\u5229\u68D8\u523A\u7684\u85E4\u8513\u4E0E\u6218\u58EB\u4EEC\u5171\u821E\uFF0C\u4F7F\u6211\u519B\u5168\u4F53\u90E8\u961F\u653B\u51FB\u65F6\u670950%\u51E0\u7387\u8BA9\u654C\u65B9\u53D7\u5230\u7684\u4F24\u5BB3\u63D0\u5347<color=#00f183>%{n1}%</color>\u3002", trigger: { type: "attack", probability: [50, 50, 50, 50, 50] }, effects: { "ThornDance/1": { type: "active.hero.damageTaken.up", units: { applies_to: "trigger.target", applies_vs: "trigger.source" }, applies_to_damage_kinds: ["normal"], duration: { attacks: { count: 1 } }, value: [10, 20, 30, 40, 50] } } }, BrambleWall: { description: "\u7528\u5F3A\u52B2\u7684\u6839\u830E\u7B51\u8D77\u9632\u7EBF\uFF0C\u4F7F\u6211\u65B9\u76FE\u5175\u53D7\u5230\u7684\u4F24\u5BB3\u964D\u4F4E<color=#00f183>%{n1}%</color>\uFF1B\u6B64\u5916\uFF0C\u827E\u591A\u8389\u96C5\u73AB\u7470\u55B7\u5C04\u7684\u6BD2\u523A\u5C06\u534F\u540C\u6211\u65B9\u77DB\u5175\u5171\u540C\u653B\u51FB\uFF0C\u4F7F\u4ED6\u4EEC\u9020\u6210\u7684\u4F24\u5BB3\u63D0\u5347<color=#00f183>%{n2}%</color>\u3002", trigger: { type: "battle_start" }, effects: { "BrambleWall/1": { type: "active.hero.damageTaken.down", units: { applies_to: ["infantry"] }, value: [5, 10, 15, 20, 25] }, "BrambleWall/2": { type: "active.hero.damage.up", units: { applies_to: ["lancer"] }, value: [5, 10, 15, 20, 25] } } }, ScentedFog: { description: "\u4EE5\u6270\u4E71\u5FC3\u667A\u7684\u5947\u5F02\u82B1\u9999\u524A\u5F31\u654C\u4EBA\u7684\u6218\u610F\u3002\u6BCF4\u56DE\u5408\uFF0C\u4F7F\u654C\u65B9\u76FE\u5175\u53D7\u5230\u7684\u4F24\u5BB3\u63D0\u5347<color=#00f183>%{n1}%</color>\uFF0C\u4F7F\u654C\u65B9\u5C04\u624B\u9020\u6210\u7684\u4F24\u5BB3\u964D\u4F4E<color=#00f183>%{n2}%</color>\uFF0C\u6301\u7EED2\u56DE\u5408\u3002", trigger: { type: "turn", every: 4 }, effects: { "ScentedFog/1": { type: "active.hero.damageTaken.up", units: { applies_to: "enemy.infantry" }, duration: { turns: { count: 2, delay: 0 } }, same_effect_stacking: "max", value: [6, 12, 18, 24, 30] }, "ScentedFog/2": { type: "active.hero.damage.down", units: { applies_to: "enemy.marksman" }, duration: { turns: { count: 2, delay: 0 } }, same_effect_stacking: "max", value: [6, 12, 18, 24, 30] } } } } }, Vulcanus: { name: "Vulcanus", hero_generation: "S13", troop_type: "marksman", skills: { TyrantsFury: { description: "\u4E4C\u5C14\u5361\u52AA\u65AF\u5584\u4E8E\u8FD0\u7528\u6050\u60E7\u9707\u6151\u5BF9\u624B\uFF0C\u4ED6\u7684\u6012\u706B\u4F7F\u654C\u65B9\u5168\u4F53\u90E8\u961F\u653B\u51FB\u529B\u964D\u4F4E<color=#00f183>%{n1}%</color>\u3002", trigger: { type: "battle_start" }, effects: { "TyrantsFury/1": { type: "active.hero.attack.down", units: { applies_to: "enemy.any" }, value: [4, 8, 12, 16, 20] } } }, RendingBlade: { description: "\u5728\u6B66\u5668\u4E0A\u9644\u52A0\u524A\u94C1\u5982\u6CE5\u7684\u94A2\u5203\uFF0C\u4F7F\u6211\u519B\u5168\u4F53\u90E8\u961F\u6BCF5\u6B21\u653B\u51FB\u540E\uFF0C\u4E0B\u6B21\u653B\u51FB\u5BF9\u76EE\u6807\u9020\u6210<color=#00f183>%{n1}%</color>\u7684\u989D\u5916\u4F24\u5BB3\uFF1B\u5229\u5203\u635F\u574F\u4E86\u7532\u80C4\uFF0C\u4F7F\u76EE\u6807\u5728\u4E0B\u6B21\u88AB\u653B\u51FB\u65F6\u53D7\u5230<color=#00f183>%{n2}%</color>\u989D\u5916\u4F24\u5BB3\u3002", trigger: { type: "attack", every: 6 }, effects: { "RendingBlade/1": { type: "extra_skill_attack", units: { applies_to: "trigger.source", applies_vs: "trigger.target" }, trigger_damage_jobs: [{ source: "use.source", target: "use.target" }], value: [20, 40, 60, 80, 100], trigger_effects: { "RendingBlade/2": { type: "active.hero.damageTaken.up", units: { applies_to: "parent.use.target", applies_vs: "any" }, applies_to_damage_kinds: ["normal"], duration: { attacks: { count: 1 } }, same_effect_stacking: "max", value: [5, 7.5, 10, 12.5, 15] } } } } }, PiercingAccuracy: { description: "\u6539\u826F\u7BAD\u77E2\uFF0C\u4F7F\u5176\u62E5\u6709\u66F4\u5F3A\u7684\u5A01\u529B\u548C\u7834\u7532\u6027\u80FD\u3002\u6BCF3\u56DE\u5408\uFF0C\u964D\u4F4E\u654C\u65B9\u76FE\u5175\u548C\u77DB\u5175<color=#00f183>%{n1}%</color>\u7684\u9632\u5FA1\u529B\uFF1B\u540C\u65F6\u63D0\u5347\u6211\u65B9\u5C04\u624B<color=#00f183>%{n2}%</color>\u7684\u653B\u51FB\u529B\uFF0C\u6301\u7EED1\u56DE\u5408\u3002", trigger: { type: "turn", every: 3 }, effects: { "PiercingAccuracy/1": { type: "active.hero.defense.down", units: { applies_to: "enemy.infantry" }, duration: { turns: { count: 1, delay: 0 } }, same_effect_stacking: "max", value: [12, 24, 36, 48, 60] }, "PiercingAccuracy/2": { type: "active.hero.attack.up", units: { applies_to: "self.marksman" }, duration: { turns: { count: 1, delay: 0 } }, same_effect_stacking: "max", value: [12, 24, 36, 48, 60] }, "PiercingAccuracy/lancer": { type: "active.hero.defense.down", units: { applies_to: "enemy.lancer" }, duration: { turns: { count: 1, delay: 0 } }, same_effect_stacking: "max", value: [12, 24, 36, 48, 60] } } } } } } };

  // analysis/mail-db-20261116/hero_effect_overrides.json
  var hero_effect_overrides_default = {
    version: "local-native-category-overrides-v1",
    overrides: [
      {
        hero: "Alonso",
        skill: "IronStrength",
        effect: "IronStrength/1",
        expectedOriginalType: "active.hero.damage.down",
        type: "active.hero.lethality.down",
        nativeSkillId: 500185
      },
      {
        hero: "Bahiti",
        skill: "Fluorescence",
        effect: "Fluorescence/1",
        expectedOriginalType: "active.hero.lethality.up",
        type: "active.hero.damage.up",
        nativeSkillId: 500065
      }
    ],
    basis: "Native text categories, user independent-category rule; Bahiti also supported by archived dual-hero controls.",
    unresolved: [
      "Percentage-to-factor mapping, especially reduction.",
      "Multiple sources in one category.",
      "Attack-attached damage packet inheritance and rounding."
    ],
    audit: "F:\\Programme\\python\\wjdr\\analysis\\mail-db-20261116\\hero-effect-categories-20261117\\audit.json",
    auditSha256: "d80f14b1f48ad767ae106b7c2b8af05982cb219b77267ed2334cabcb08d2c244"
  };

  // analysis/mail-db-20261116/explain_attack_factors.mjs
  var fields = ["attack", "penetration", "amplification", "defense", "health", "mitigation"];
  var denominators = /* @__PURE__ */ new Set(["defense", "health", "mitigation"]);
  function requireCondition(ok, message) {
    if (!ok) throw new Error(message);
  }
  function finite(value, label) {
    requireCondition(Number.isFinite(value) && value >= 0, `${label} must be finite and nonnegative`);
    return value;
  }
  function close(actual, expected, label) {
    requireCondition(Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(expected)), `${label} does not reconstruct the trace`);
  }
  function category(name, placement) {
    if (name === "troops.count" || name === "source.multiplier") return "scale";
    if (name === "troops.baseAttack" || /\.attack(?:\.|$)/.test(name)) return "attack";
    if (name === "troops.baseLethality" || /\.lethality(?:\.|$)/.test(name)) return "penetration";
    if (name === "troops.baseDefense" || /\.defense(?:\.|$)/.test(name)) return "defense";
    if (name === "troops.baseHealth" || /\.health(?:\.|$)/.test(name)) return "health";
    if (/\.damage(?:Taken)?\.(up|down)$/.test(name)) return placement === "numerator" ? "amplification" : "mitigation";
    throw new Error(`Unclassified damage bucket: ${name}`);
  }
  function explainAttackFactors(attack, { bucketDefinitions, damageScale } = {}) {
    requireCondition(attack && !attack.cancelReason && !attack.dodged, "Cancelled or dodged attacks require a separate explanation");
    const trace = attack.trace;
    requireCondition(trace?.aggregationGroups, "A full engine damage trace is required");
    requireCondition(Array.isArray(bucketDefinitions) && bucketDefinitions.length > 0, "Supply the producing engine bucket definitions");
    finite(damageScale, "damageScale");
    requireCondition(damageScale > 0, "damageScale must be positive");
    const definitions = new Map(bucketDefinitions.map((row) => [row.name, row]));
    requireCondition(definitions.size === bucketDefinitions.length, "Duplicate bucket definitions");
    const factors = Object.fromEntries(fields.map((field) => [field, 1]));
    let scale = damageScale;
    const groups = [], offsets = [], seen = /* @__PURE__ */ new Set(), metadataWarnings = [];
    for (const [id, group] of Object.entries(trace.aggregationGroups)) {
      requireCondition(group.id === id && group.inputBuckets?.length === 1, `Unsupported aggregation group: ${id}`);
      const name = group.inputBuckets[0], definition = definitions.get(name);
      requireCondition(definition && !seen.has(name), `Unknown or repeated bucket: ${name}`);
      seen.add(name);
      requireCondition(group.placement === definition.placement, `Placement changed for ${name}`);
      const factor = finite(group.factor, `${name}.factor`);
      const row = {
        id,
        bucket: name,
        placement: group.placement,
        factor,
        recordedMode: group.mode,
        engineUpdateRule: definition.update,
        contributors: structuredClone(group.contributors ?? [])
      };
      if (group.totalPct !== void 0) row.equivalentTotalPct = group.totalPct;
      if (group.raw !== void 0) row.raw = group.raw;
      if (definition.update === "multiply_pct_factor" && group.mode === "sum_pct") {
        metadataWarnings.push({
          bucket: name,
          recordedMode: group.mode,
          engineUpdateRule: definition.update,
          meaning: "Trace mode label does not describe the actual multiplication rule; equivalentTotalPct is not a sum of contributions."
        });
      }
      if (group.placement === "post_subtract") {
        requireCondition(definition.update === "add_raw", `Unsupported offset: ${name}`);
        offsets.push(row);
        continue;
      }
      const field = category(name, group.placement);
      const naturalPlacement = denominators.has(field) ? "denominator" : "numerator";
      const divide = group.placement !== naturalPlacement;
      requireCondition(!divide || factor > 0, `Cannot invert zero factor: ${name}`);
      row.category = field;
      row.operationWithinCategory = divide ? "divide" : "multiply";
      row.effectiveFactor = divide ? 1 / factor : factor;
      if (field === "scale") scale *= row.effectiveFactor;
      else factors[field] *= row.effectiveFactor;
      groups.push(row);
    }
    requireCondition(seen.size === definitions.size, "Incomplete trace: one or more engine buckets are missing");
    for (const field of fields) finite(factors[field], field);
    const denominator = factors.defense * factors.health * factors.mitigation;
    requireCondition(Number.isFinite(denominator) && denominator > 0, "Invalid defensive product");
    const beforeOffsets = scale * factors.attack * factors.penetration * factors.amplification / denominator;
    finite(beforeOffsets, "Reconstructed damage");
    finite(trace.damageBeforeOffsets, "trace.damageBeforeOffsets");
    finite(trace.offsetDamage, "trace.offsetDamage");
    finite(trace.rawDamage, "trace.rawDamage");
    finite(trace.finalKills, "trace.finalKills");
    close(beforeOffsets, trace.damageBeforeOffsets, "Six-factor product");
    const afterOffsets = Math.max(0, beforeOffsets - trace.offsetDamage);
    close(afterOffsets, trace.rawDamage, "Shield/offset subtraction");
    close(finite(attack.kills, "attack.kills"), trace.finalKills, "Delivered attack");
    requireCondition(trace.finalKills <= trace.rawDamage + 1e-9 * Math.max(1, trace.rawDamage), "Delivered damage exceeds raw damage");
    return {
      schema: "attack-six-factor-explanation-v1",
      classification: "local_model_arithmetic_only",
      attack: Object.fromEntries(["round", "kind", "dealerSide", "dealerUnit", "takerSide", "takerUnit", "sourceEffectId"].filter((key) => attack[key] !== void 0).map((key) => [key, attack[key]])),
      equation: "scale * attack * penetration * amplification / (defense * health * mitigation)",
      damageScale,
      scale,
      factors,
      groups,
      offsets,
      metadataWarnings,
      reconstruction: {
        beforeOffsets,
        offsetDamage: trace.offsetDamage,
        afterOffsets,
        deliveredFractionalCasualties: trace.finalKills,
        clippedFractionalCasualties: Math.max(0, afterOffsets - trace.finalKills),
        absoluteError: Math.abs(beforeOffsets - trace.damageBeforeOffsets)
      },
      semantics: {
        baseAttributes: "engine_effective_basis_not_verified_barracks_attributes",
        skillPercentages: "follow_engine_bucket_rules_not_independent_products_for_every_skill",
        appliedEffectsOutsideFactors: "extra attack triggers and control effects require their own packet/timing records",
        offsets: "actual trace offset is used; shield contributor values are not re-summed as delivered absorption",
        deliveredFractionalCasualties: "not integer troop exits, native kill credit, or post-battle injury categories",
        serverFormulaVerified: false
      }
    };
  }

  // analysis/hero-browser-initial-pool-v5-20261118/replay-adapter.mjs
  var sides2 = ["attacker", "defender"];
  var units2 = ["infantry", "lancer", "marksman"];
  var matrix = (counts) => sides2.map((s) => units2.map((u) => counts[s][u]));
  var integer = (rows) => rows.map((row) => row.map((n) => Math.max(0, ceilIgnoringFloatResidue(n))));
  var check = (ok, message) => {
    if (!ok) throw Error(message);
  };
  var near = (a, b) => Math.abs(a - b) <= 1e-8 * Math.max(1, Math.abs(b));
  function describeReplay(battle, normalizedInput, { seed, sampleSeed }) {
    check(battle.trace?.rounds?.length === battle.rounds, "Missing complete round trace");
    return buildReplay(battle, normalizedInput, { seed, sampleSeed });
  }
  function buildReplay(battle, normalizedInput, { seed, sampleSeed }) {
    const initial = sides2.map((s) => units2.map((u) => battle.resolved[s].troops[u]));
    const remaining = matrix(battle.remaining), packetsByRound = /* @__PURE__ */ new Map();
    for (const packet of battle.attacks) {
      check(Number.isInteger(packet.round) && packet.round >= 1 && packet.round <= battle.rounds, "Invalid packet round");
      check(Number.isFinite(packet.kills) && packet.kills >= 0, "Invalid packet damage");
      if (!packetsByRound.has(packet.round)) packetsByRound.set(packet.round, []);
      packetsByRound.get(packet.round).push(packet);
    }
    let packetCount = 0, explainedPackets = 0, controlledPackets = 0;
    const roundList = [];
    for (let index = 0; index < battle.trace.rounds.length; index++) {
      const record = battle.trace.rounds[index], floatBefore = matrix(record.roundStartTroops);
      check(record.round === index + 1, "Round trace must be consecutive");
      const before = integer(floatBefore), incoming = [[0, 0, 0], [0, 0, 0]];
      const attacks = (packetsByRound.get(record.round) || []).map((packet, packetIndex) => {
        const side = sides2.indexOf(packet.takerSide), kind = units2.indexOf(packet.takerUnit);
        check(side >= 0 && kind >= 0 && sides2.includes(packet.dealerSide) && packet.dealerSide !== packet.takerSide && units2.includes(packet.dealerUnit), "Unknown attack participants");
        incoming[side][kind] += packet.kills;
        let factors = null;
        if (packet.cancelReason || packet.dodged) {
          check(packet.kills === 0, "Cancelled or dodged attack must not deal damage");
          controlledPackets++;
        } else {
          const full = explainAttackFactors(packet, { bucketDefinitions: [...STATIC_BUCKETS, ...DYNAMIC_BUCKETS], damageScale: 0.01 });
          factors = {
            scale: full.scale,
            factors: full.factors,
            reconstruction: full.reconstruction,
            groups: full.groups.filter((g) => g.factor !== 1 || g.contributors.length),
            offsets: full.offsets.filter((g) => g.raw || g.contributors.length),
            metadataWarnings: full.metadataWarnings
          };
          explainedPackets++;
        }
        packetCount++;
        return {
          packetIndex,
          kind: packet.kind,
          dealerSide: packet.dealerSide,
          dealerUnit: packet.dealerUnit,
          takerSide: packet.takerSide,
          takerUnit: packet.takerUnit,
          sourceEffectId: packet.sourceEffectId ?? null,
          calculationRound: packet.calculationRound ?? packet.round,
          cancelReason: packet.cancelReason ?? null,
          dodged: !!packet.dodged,
          fractionalCasualties: packet.kills,
          appliedEffects: structuredClone(packet.appliedEffects || []),
          explanation: factors
        };
      });
      const floatAfter = floatBefore.map((row, s) => row.map((n, k) => {
        check(incoming[s][k] <= n + 1e-7, "Round packets exceed target capacity");
        const rest = Math.max(0, n - incoming[s][k]);
        return ceilIgnoringFloatResidue(rest) === 0 ? 0 : rest;
      }));
      const after = integer(floatAfter), losses2 = before.map((row, s) => row.map((n, k) => n - after[s][k]));
      check(losses2.flat().every((n) => Number.isSafeInteger(n) && n >= 0), "Round integer casualties must be nonnegative");
      if (index === 0) for (let s = 0; s < 2; s++) for (let k = 0; k < 3; k++) check(before[s][k] === initial[s][k], "Initial troops mismatch");
      if (index + 1 < battle.trace.rounds.length) {
        const next = matrix(battle.trace.rounds[index + 1].roundStartTroops);
        for (let s = 0; s < 2; s++) for (let k = 0; k < 3; k++) check(near(floatAfter[s][k], next[s][k]) && after[s][k] === integer(next)[s][k], "Round carry mismatch");
      } else for (let s = 0; s < 2; s++) for (let k = 0; k < 3; k++) check(after[s][k] === remaining[s][k], "Final troops mismatch");
      roundList.push({ round: record.round, before, after, losses: losses2, floatBefore, floatAfter, incoming, attacks });
    }
    const losses = initial.map((row, s) => row.map((n, k) => n - remaining[s][k]));
    for (let s = 0; s < 2; s++) for (let k = 0; k < 3; k++) check(roundList.reduce((n, r) => n + r.losses[s][k], 0) === losses[s][k], "Cumulative losses do not conserve");
    check(packetCount === battle.attacks.length, "Missing attacks");
    const outcome = battle.winner === "draw" ? remaining.flat().some((n) => n > 0) ? "round_limit" : "mutual_elimination" : battle.winner;
    return {
      type: "replay",
      schema: "hero-single-path-replay-v1",
      model: "hero-zero-fire-local-v21-troop-tiers",
      normalizedInput,
      seed,
      sampleSeed,
      sampleIndex: 0,
      repeats: 1,
      initial,
      remaining,
      losses,
      outcome,
      rounds: battle.rounds,
      roundList,
      packetCount,
      explainedPackets,
      controlledPackets,
      skillCounts: Object.fromEntries(sides2.map((s) => [s, battle.skillReport[s].map((r) => ({
        sourceKind: r.sourceKind,
        heroName: r.heroName ?? null,
        troopType: r.troopType ?? null,
        skillId: r.skillId,
        level: r.level,
        successfulTriggers: r.skillActivations,
        triggerOpportunities: r.triggersSeen
      }))])),
      semantics: {
        classification: "hypothetical_model_path_not_observed_server_rounds",
        sampleSelection: "Always prefix#0; never chosen by fit to an observed result",
        packetOrder: "Local bookkeeping order, not evidence of server initiative or trigger order",
        effects: "Applied effects are not per-round skill trigger counts",
        baseStats: "Effective model basis, not barracks display attributes",
        fractionalCasualties: "Floating model packet damage, not integer exits or native kill credit",
        injuryCategories: null,
        nativeSkillKills: null
      }
    };
  }

  // analysis/hero-browser-tier11-bridge-20261118/tier11-output.mjs
  var TIER11_OUTPUT_FACTOR = 1.022;
  function withFixedTier11Output(config2) {
    const troopStats = { ...config2.troopStats };
    for (const type of ["infantry", "lancer", "marksman"]) {
      const id = type + "_t11";
      const row = troopStats[id];
      if (!row || row.tier !== 11 || row.fc !== 0) throw Error("Missing zero-fire T11 base record: " + id);
      troopStats[id] = Object.freeze({ ...row, stats: Object.freeze({ ...row.stats, lethality: row.stats.lethality * TIER11_OUTPUT_FACTOR }) });
    }
    return { ...config2, troopStats: Object.freeze(troopStats) };
  }

  // analysis/hero-browser-initial-pool-v5-20261118/engine-entry.mjs
  var units3 = ["infantry", "lancer", "marksman"];
  var sides3 = ["attacker", "defender"];
  var config = withFixedTier11Output(buildSimulatorConfig(generated_config_default));
  for (const rule of hero_effect_overrides_default.overrides) {
    const effect = config.heroDefinitions[rule.hero].skills[rule.skill].effects[rule.effect];
    if (effect.type !== rule.expectedOriginalType) throw Error("\u82F1\u96C4\u6548\u679C\u6765\u6E90\u5DF2\u6539\u53D8\uFF0C\u9700\u8981\u91CD\u65B0\u6838\u5BF9\u3002");
    effect.type = rule.type;
  }
  var total = (row) => row.reduce((a, b) => a + b, 0);
  function optionsCheck(repeats, seed) {
    if (!Number.isSafeInteger(repeats) || repeats < 1 || repeats > 5000) throw Error("\u91CD\u590D\u6B21\u6570\u987B\u4E3A1\u20145000\u7684\u6574\u6570\u3002");
    if (typeof seed !== "string" || !seed.length || seed.length > 200) throw Error("\u8BF7\u63D0\u4F9B1\u2014200\u5B57\u7B26\u7684\u6A21\u62DF\u7F16\u53F7\u3002");
  }
  function prepare(input) {
    const normalized = normalizeInput(input);
    for (const side of sides3) {
      const types = normalized[side].heroes.map((h) => config.heroDefinitions[h.name].troop_type);
      if (new Set(types).size !== types.length) throw Error("\u6BCF\u65B9\u6BCF\u4E2A\u5175\u79CD\u53EA\u80FD\u4E0A\u9635\u4E00\u540D\u82F1\u96C4\u3002");
    }
    const prepared = prepareBattle(normalized, config);
    for (const side of sides3) if (prepared.resolved[side].diagnostics.length) throw Error("\u90E8\u961F\u8F93\u5165\u65E0\u6CD5\u89E3\u6790\u3002");
    return { normalized, prepared };
  }
  function forecast(input, { repeats = 100, seed = "wjdr-hero-zero-fire-v1", includeSamples = false, progress = () => {
  } } = {}) {
    optionsCheck(repeats, seed);
    const { normalized, prepared } = prepare(input);
    const initial = sides3.map((s) => units3.map((u) => prepared.resolved[s].troops[u]));
    const outcomes = { attacker: 0, defender: 0, mutual_elimination: 0, round_limit: 0 }, samples = [];
    for (let i = 0; i < repeats; i++) {
      const battle = runPrepared(prepared, `${seed}#${i}`, { mode: "standard" });
      const remaining = sides3.map((s) => units3.map((u) => battle.remaining[s][u]));
      const losses = remaining.map((r, s) => r.map((n, k) => {
        if (!Number.isSafeInteger(n) || n < 0 || n > initial[s][k]) throw Error("\u5175\u91CF\u4E0D\u5B88\u6052\u3002");
        return initial[s][k] - n;
      }));
      const outcome = battle.winner === "draw" ? remaining.flat().some((n) => n > 0) ? "round_limit" : "mutual_elimination" : battle.winner;
      outcomes[outcome]++;
      samples.push({
        outcome,
        rounds: battle.rounds,
        remaining,
        losses,
        skillCounts: Object.fromEntries(sides3.map((s) => [s, Object.fromEntries(battle.skillReport[s].map((r) => [`${r.sourceKind}:${r.heroName ?? ""}:${r.skillId}`, r.skillActivations]))]))
      });
      if ((i + 1) % 5 === 0 || i + 1 === repeats) progress({ tested: i + 1, total: repeats });
    }
    const distribution = Object.fromEntries(sides3.map((s, i) => [s, {
      losses: summary(samples.map((r) => total(r.losses[i]))),
      remaining: summary(samples.map((r) => total(r.remaining[i]))),
      troopLosses: Object.fromEntries(units3.map((u, k) => [u, summary(samples.map((r) => r.losses[i][k]))])),
      skillCounts: Object.fromEntries(Object.keys(samples[0].skillCounts[s]).map((k) => [k, summary(samples.map((r) => r.skillCounts[s][k]))]))
    }]));
    return {
      type: "forecast",
      model: "hero-zero-fire-local-v21-troop-tiers",
      normalizedInput: normalized,
      repeats,
      seed,
      initial,
      outcomes,
      distribution,
      rounds: summary(samples.map((r) => r.rounds)),
      ...beastGradeSummary(normalized, () => samples.map(s => s.losses[1])),
      casualtyMeaning: "\u635F\u5931\uFF0B\u53D7\u4F24\uFF0B\u8F7B\u4F24\u6240\u5BF9\u5E94\u7684\u6218\u6597\u9000\u51FA\uFF1B\u4E0D\u63A8\u7B97\u4F24\u4EA1\u5206\u7C7B",
      probabilityMeaning: "\u6A21\u578B\u6837\u672C\u9891\u7387\uFF0C\u5C1A\u975E\u6821\u51C6\u540E\u7684\u6E38\u620F\u80DC\u7387",
      ...includeSamples ? { samples } : {}
    };
  }
  function allocate(totalTroops2, percentages) {
    if (!Number.isSafeInteger(totalTroops2) || totalTroops2 <= 0 || percentages.length !== 3 || percentages.some((p) => !Number.isInteger(p) || p < 0 || p > 100) || total(percentages) !== 100) throw Error("\u5175\u6BD4\u987B\u4E3A\u5408\u8BA1100%\u7684\u4E09\u4E2A\u6574\u6570\u3002");
    const products = percentages.map((p) => BigInt(totalTroops2) * BigInt(p));
    const counts = products.map((p) => Number(p / 100n)), remainders = products.map((p) => Number(p % 100n));
    const order = [0, 1, 2].sort((a, b) => remainders[b] - remainders[a] || a - b);
    for (let i = 0, left = totalTroops2 - total(counts); i < left; i++) counts[order[i]]++;
    return counts;
  }
  function rankRows(rows) {
    const allZero = rows.every((row) => row.wins === 0);
    return [...rows].sort((a, b) => allZero ? a.enemyMean - b.enemyMean || b.ownMean - a.ownMean : b.wins - a.wins || b.ownMean - a.ownMean);
  }
  function replay(input, { seed = "wjdr-hero-zero-fire-v1", progress = () => {
  } } = {}) {
    optionsCheck(1, seed);
    const { normalized, prepared } = prepare(input), sampleSeed = seed + "#0";
    const battle = runPrepared(prepared, sampleSeed, { mode: "trace" });
    const result = describeReplay(battle, normalized, { seed, sampleSeed });
    Object.assign(result, beastGradeSummary(normalized, () => [result.losses[1]]));
    result.ambushRearHits = countRearAmbushHits(result.roundList);
    progress({ tested: 1, total: 1 });
    return result;
  }
function optimize(input, {repeats = 5, seed = 'wjdr-hero-zero-fire-v1', totalTroops: totalTroops2,
  tiers, sampleSeeds, progress = () => {}} = {}) {
  optionsCheck(repeats, seed);
  if (![5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].includes(repeats)) throw Error('兵比搜索重复次数无效。');
  if (!tiers || tiers.length !== 3 || tiers.some(t => !Number.isInteger(t) || t < 1 || t > 11)) throw Error('请填写我方三个兵种的T1—T11等级。');
  if (sampleSeeds !== undefined && (!Array.isArray(sampleSeeds) || sampleSeeds.length !== repeats ||
      sampleSeeds.some(value => typeof value !== 'string' || !/^\d{1,20}$/.test(value)))) throw Error('随机样本无效。');
  const startedAt = performance.now();
  const normalized = prepare(input).normalized;
  if (tiers.includes(11)) normalized.engagement_type = 'labyrinth';
  // Count distinct allocations first so small armies do not inflate the time estimate.
  const combinations = [], unique = new Set();
  for (let shield = 0; shield <= 100; shield++) for (let lancer = 0; lancer <= 100 - shield; lancer++) {
    const p = [shield, lancer, 100 - shield - lancer], counts = allocate(totalTroops2, p), key = counts.join(',');
    combinations.push({p, counts, key});
    unique.add(key);
  }
  const cache = new Map(), rows = [], variantTemplates = new Map();
  const totalBattles = combinations.length * repeats, actualTotalBattles = unique.size * repeats;
  let actualCompletedBattles = 0, lastProgressAt = -Infinity;
  const report = (currentRepeat = 0, force = false) => {
    const now = performance.now();
    if (!force && now - lastProgressAt < 200) return;
    lastProgressAt = now;
    progress({tested: rows.length, total: combinations.length, runs: repeats, currentRepeat,
      completedBattles: rows.length * repeats + currentRepeat, totalBattles,
      actualCompletedBattles, actualTotalBattles, uniqueAllocations: unique.size,
      elapsedMs: now - startedAt});
  };
  report(0, true);
  for (const {p, counts, key} of combinations) {
    let stats2 = cache.get(key);
    if (!stats2) {
      const prepared = noHeroFastVariant(normalized, counts, tiers, variantTemplates);
      let wins = 0, own = 0, enemy = 0;
      for (let i = 0; i < repeats; i++) {
        const sampleSeed = sampleSeeds === undefined ? `${seed}#${i}` : `${sampleSeeds[i]}#0`;
        const b = noHeroFastTotals(prepared, sampleSeed);
        const a = b.ownRemaining, d = b.enemyRemaining;
        if (b.winner === 'draw' && a + d > 0) throw Error('有配比达到回合上限仍未结束，无法完成全部配比排名。');
        if (b.winner === 'attacker') wins++;
        own += a;
        enemy += d;
        actualCompletedBattles++;
        if ((i + 1) % 10 === 0) report(i + 1);
      }
      stats2 = {wins, ownMean: own / repeats, enemyMean: enemy / repeats};
      cache.set(key, stats2);
    }
    rows.push({p, counts, ...stats2});
    report();
  }
  report(0, true);
  const sorted = rankRows(rows);
  return {
    type: 'optimize', model: 'hero-zero-fire-local-v21-troop-tiers', normalizedInput: normalized,
    repeats, seed, totalTroops: totalTroops2, tiers, tested: rows.length, uniqueAllocations: cache.size,
    actualCompletedBattles, actualTotalBattles, totalBattles, elapsedMs: performance.now() - startedAt,
    allZeroWins: rows.every(r => r.wins === 0), best: sorted[0], top: sorted.slice(0, 12), rows,
    meanIncludesAllRepeats: true,
    repeatedIdenticalAllocations: '同一组实际兵数使用相同种子，复用完全相同的模拟结果',
  };
}
  if (false) self.onmessage = (event) => {
    try {
      const { mode, input, options = {} } = event.data;
      const progress = (row) => self.postMessage({ type: "progress", ...row });
      if (!["forecast", "optimize", "replay"].includes(mode)) throw Error("\u8BF7\u9009\u62E9\u9635\u5BB9\u9884\u6D4B\u3001\u5175\u6BD4\u641C\u7D22\u6216\u56DE\u5408\u6F14\u793A\u3002");
      const result = mode === "forecast" ? forecast(input, { ...options, progress }) : mode === "replay" ? replay(input, { ...options, progress }) : optimize(input, { ...options, progress });
      self.postMessage({ type: "done", result });
    } catch (error) {
      self.postMessage({ type: "error", message: String(error.message || error) });
    }
  };
// Specialize only the frozen v21 zero-fire, single-tier troop skills in fast mode.
// Keep multiplication/division order identical to evaluateDamageExpressionForJob.
var NOHERO_FAST_PLANS = new WeakMap();
var NOHERO_FAST_SEEDS = new Map();
var NOHERO_FAST_FLAGS = Object.freeze({MasterBrawler: 1, BandsOfSteel: 2, Charge: 4,
  Ambusher: 8, RangedStrike: 16, Volley: 32});
var NOHERO_FAST_STATS = {fastBattles: 0, referenceBattles: 0, plans: 0};
var NOHERO_FAST_LIVE = new Float64Array(6);
var NOHERO_FAST_INCOMING = new Float64Array(6);

function noHeroFastTotals(compiled, seed) {
  const result = runPrepared(compiled, seed, {mode: 'fast', noHeroFastTotals: true});
  if (result.ownRemaining !== undefined) return result;
  return {winner: result.winner,
    ownRemaining: total(Object.values(result.remaining.attacker)),
    enemyRemaining: total(Object.values(result.remaining.defender))};
}

function noHeroFastVariant(normalized, counts, tiers, templates) {
  const troops = Object.fromEntries(units3.map((unit, kind) => [`${unit}_t${tiers[kind]}`, counts[kind]]));
  const mask = counts.reduce((bits, n, kind) => n > 0 ? bits | (1 << kind) : bits, 0);
  if (!templates.has(mask) || templates.get(mask) === null) {
    const variant = structuredClone(normalized);
    variant.attacker.troops = troops;
    const compiled = prepare(variant).prepared;
    templates.set(mask, noHeroFastPlan(compiled) ? compiled : null);
    return compiled;
  }
  const template = templates.get(mask), fighter = template.fighters.attacker;
  const initialTroops = Object.fromEntries(units3.map((unit, kind) => [unit, counts[kind]]));
  const troopDetails = Object.fromEntries(Object.entries(fighter.troopDetails).map(([unit, detail]) =>
    [unit, {...detail, count: initialTroops[unit]}]));
  const compiled = {...template,
    input: {...template.input, attacker: {...template.input.attacker,
      troops: Object.fromEntries(Object.entries(troops).filter(([, count]) => count > 0))}},
    fighters: {...template.fighters, attacker: {...fighter, initialTroops, troopDetails}},
    resolved: {...template.resolved, attacker: {...template.resolved.attacker, troops: initialTroops}}};
  const templatePlan = noHeroFastPlan(template), initial = new Float64Array(templatePlan.initial);
  initial.set(counts, 0);
  NOHERO_FAST_PLANS.set(compiled, {...templatePlan, initial});
  NOHERO_FAST_STATS.plans++;
  return compiled;
}

function noHeroFastPlan(compiled) {
  if (NOHERO_FAST_PLANS.has(compiled)) return NOHERO_FAST_PLANS.get(compiled);
  let supported = compiled.config === config && compiled.preBattleEffects.length === 0;
  const initial = new Float64Array(6), dealers = new Float64Array(6), takers = new Float64Array(6), flags = [0, 0];
  for (let side = 0; side < 2 && supported; side++) {
    const name = sides3[side], fighter = compiled.fighters[name];
    if (fighter.heroes.length || fighter.heroSkills.length) {supported = false; break;}
    for (let unit = 0; unit < 3; unit++) {
      const type = units3[unit], count = fighter.initialTroops[type], detail = fighter.troopDetails[type];
      if (!Number.isSafeInteger(count) || count < 0 || count > 1000000000 ||
          (count > 0 && (!detail || detail.fc !== 0 || !Number.isInteger(detail.tier) ||
            detail.id !== `${type}_t${detail.tier}`))) {supported = false; break;}
      const slot = side * 3 + unit, profile = compiled.staticProfile[name][type];
      initial[slot] = count;
      dealers[slot] = bucketSetValue(profile.dealerFactor);
      takers[slot] = bucketSetValue(profile.takerFactor);
    }
    for (const skill of fighter.troopSkills) {
      const flag = NOHERO_FAST_FLAGS[skill.id];
      if (!flag || skill.level !== 1) {supported = false; break;}
      flags[side] |= flag;
    }
  }
  const plan = supported ? {initial, dealers, takers, flags,
    sqrtArmy: Math.sqrt(minInitialArmy(compiled.fighters)), maxRounds: compiled.input.maxRounds ?? DEFAULT_MAX_ROUNDS} : null;
  NOHERO_FAST_PLANS.set(compiled, plan);
  if (plan) NOHERO_FAST_STATS.plans++;
  return plan;
}

function noHeroFastSeed(seed) {
  const text = String(seed);
  if (NOHERO_FAST_SEEDS.has(text)) return NOHERO_FAST_SEEDS.get(text);
  const state = hashSeed(text);
  if (NOHERO_FAST_SEEDS.size >= 8192) NOHERO_FAST_SEEDS.clear();
  NOHERO_FAST_SEEDS.set(text, state);
  return state;
}

function runPrepared(compiled, seed, options = {}) {
  const plan = options.mode === 'fast' && !options.rng ? noHeroFastPlan(compiled) : null;
  if (!plan) {
    NOHERO_FAST_STATS.referenceBattles++;
    return runPreparedReference(compiled, seed, options);
  }
  NOHERO_FAST_STATS.fastBattles++;
  const selectedSeed = seed === undefined ? compiled.input.seed ?? 'simulator-default' : seed ?? 'simulator-default';
  let state = noHeroFastSeed(selectedSeed);
  // The optimizer consumes totals synchronously, so it can reuse scratch storage.
  // Normal fast-mode calls retain separate result objects and the full v21 output.
  const live = options.noHeroFastTotals ? NOHERO_FAST_LIVE : new Float64Array(6);
  const incoming = options.noHeroFastTotals ? NOHERO_FAST_INCOMING : new Float64Array(6);
  live.set(plan.initial);
  const activation = [Number(Boolean(plan.flags[0] & 2)), Number(Boolean(plan.flags[1] & 2))];
  let rounds = 0, winner = 'draw';
  for (let round = 1; round <= plan.maxRounds; round++) {
    const alive0 = live[0] > CEILING_EPSILON || live[1] > CEILING_EPSILON || live[2] > CEILING_EPSILON;
    const alive1 = live[3] > CEILING_EPSILON || live[4] > CEILING_EPSILON || live[5] > CEILING_EPSILON;
    if (!alive0 || !alive1) break;
    rounds = round;
    incoming.fill(0);
    let ambush0 = false, ambush1 = false;
    // Turn skills still roll after their source troop has retired, exactly as v21 does.
    if (plan.flags[0] & 8) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      if (state / 4294967296 < 0.2) {ambush0 = true; activation[0]++;}
    }
    if (plan.flags[1] & 8) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      if (state / 4294967296 < 0.2) {ambush1 = true; activation[1]++;}
    }
    const front0 = live[0] > CEILING_EPSILON ? 0 : live[1] > CEILING_EPSILON ? 1 : 2;
    const front1 = live[3] > CEILING_EPSILON ? 0 : live[4] > CEILING_EPSILON ? 1 : 2;
    for (let kind = 0; kind < 3; kind++) for (let side = 0; side < 2; side++) {
      const source = side * 3 + kind;
      if (live[source] <= CEILING_EPSILON) continue;
      const other = 1 - side, offset = other * 3;
      const rear = kind === 1 && (side === 0 ? ambush0 : ambush1) && live[offset + 2] > CEILING_EPSILON;
      const targetKind = rear ? 2 : side === 0 ? front1 : front0;
      const target = offset + targetKind;
      const triangle = (kind === 0 && targetKind === 1 && (plan.flags[side] & 1)) ||
        (kind === 1 && targetKind === 2 && (plan.flags[side] & 4)) ||
        (kind === 2 && targetKind === 0 && (plan.flags[side] & 16));
      // Engagement effects activate even if earlier attacks already filled this round's damage cap.
      if (triangle) activation[side]++;
      const room = Math.max(0, live[target] - incoming[target]);
      if (Math.ceil(room - CEILING_EPSILON) === 0) continue;
      let volley = false;
      if (kind === 2 && (plan.flags[side] & 32)) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        if (state / 4294967296 < 0.1) {volley = true; activation[side]++;}
      }
      // Dynamic numerator slots: troop damage, troop count, then single-target damage.
      let dynamic = volley ? 2 : 1;
      dynamic *= Math.sqrt(Math.ceil(live[source] - CEILING_EPSILON)) * plan.sqrtArmy;
      if (triangle) dynamic *= 1.1;
      if (kind === 1 && targetKind === 0 && (plan.flags[other] & 2)) dynamic /= 1.1;
      const raw = Math.max(0, dynamic * plan.dealers[source] * plan.takers[target] * 0.01);
      const kills = Math.min(Math.min(live[target], raw), room);
      incoming[target] += kills;
    }
    for (let slot = 0; slot < 6; slot++) {
      const remaining = Math.max(0, live[slot] - incoming[slot]);
      live[slot] = Math.ceil(remaining - CEILING_EPSILON) === 0 ? 0 : remaining;
    }
  }
  const alive0 = live[0] > CEILING_EPSILON || live[1] > CEILING_EPSILON || live[2] > CEILING_EPSILON;
  const alive1 = live[3] > CEILING_EPSILON || live[4] > CEILING_EPSILON || live[5] > CEILING_EPSILON;
  if (alive0 && !alive1) winner = 'attacker';
  if (alive1 && !alive0) winner = 'defender';
  if (options.noHeroFastTotals) {
    return {winner,
      ownRemaining: ceilIgnoringFloatResidue(live[0]) + ceilIgnoringFloatResidue(live[1]) + ceilIgnoringFloatResidue(live[2]),
      enemyRemaining: ceilIgnoringFloatResidue(live[3]) + ceilIgnoringFloatResidue(live[4]) + ceilIgnoringFloatResidue(live[5])};
  }
  const remaining = {attacker: {}, defender: {}};
  for (let side = 0; side < 2; side++) for (let kind = 0; kind < 3; kind++) {
    const count = live[side * 3 + kind];
    remaining[sides3[side]][units3[kind]] = count === 0 ? 0 : Math.ceil(count - CEILING_EPSILON);
  }
  return {winner, rounds, remaining, attacks: NO_ATTACKS, skillReport: EMPTY_SKILL_REPORT,
    resolved: compiled.resolved, effectActivationCounts: {attacker: activation[0], defender: activation[1]},
    extraSkillAttackJobsByEffect: {}, attackControlCounts: {dodge: 0, no_attack: 0},
    randomness: compiled.runtimeSkills.randomness, trace: undefined};
}

  // BEGIN EARTH INDEPENDENT REVIEW
  function validateCandidates(input, candidates, {totalTroops, tiers, sampleSeeds, progress = () => {}}) {
    const startedAt = performance.now(), repeats = sampleSeeds.length;
    const normalized = prepare(input).normalized, templates = new Map(), cache = new Map(), rows = [];
    const unique = new Set(candidates.map(row => allocate(totalTroops, row.p).join(',')));
    const actualTotalBattles = unique.size * repeats;
    let actualCompletedBattles = 0, lastProgressAt = -Infinity;
    const report = (currentRepeat = 0, force = false) => {
      const now = performance.now();
      if (!force && now - lastProgressAt < 200) return;
      lastProgressAt = now;
      progress({tested: rows.length, total: candidates.length, runs: repeats, currentRepeat,
        actualCompletedBattles, actualTotalBattles, elapsedMs: now - startedAt});
    };
    report(0, true);
    for (const candidate of candidates) {
      const counts = allocate(totalTroops, candidate.p), key = counts.join(',');
      let stats = cache.get(key);
      if (!stats) {
        const compiled = noHeroFastVariant(normalized, counts, tiers, templates);
        let wins = 0, own = 0, enemy = 0;
        for (let i = 0; i < repeats; i++) {
          const battle = noHeroFastTotals(compiled, sampleSeeds[i] + '#0');
          if (battle.winner === 'draw' && battle.ownRemaining + battle.enemyRemaining > 0) {
            throw Error('独立复核达到回合上限，请核对输入。');
          }
          wins += battle.winner === 'attacker' ? 1 : 0;
          own += battle.ownRemaining;
          enemy += battle.enemyRemaining;
          actualCompletedBattles++;
          if ((i + 1) % 10 === 0) report(i + 1);
        }
        stats = {wins, ownMean: own / repeats, enemyMean: enemy / repeats};
        cache.set(key, stats);
      }
      rows.push({p: candidate.p.slice(), counts, ...stats});
      report(0, true);
    }
    return {rows: rankRows(rows), actualCompletedBattles, actualTotalBattles,
      elapsedMs: performance.now() - startedAt};
  }
  engine_entry_exports.validateCandidates = validateCandidates;
  // END EARTH INDEPENDENT REVIEW
  return __toCommonJS(engine_entry_exports);
})();

// Preserve the no-hero page's message format while using the current battle core.
if (false) {
  self.onmessage = event => {
    try {
      const {total, enemy, bonus, tiers, runs, seeds, validationSeeds} = event.data;
      const startedAt = performance.now();
      const allowedRuns = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
      const validCount = n => Number.isSafeInteger(n) && n >= 0 && n <= 1000000000;
      if (!validCount(total) || total === 0 || !Array.isArray(enemy) || enemy.length !== 3 ||
          !enemy.every(validCount) || enemy.reduce((a, b) => a + b, 0) <= 0 ||
          enemy.reduce((a, b) => a + b, 0) > 1000000000) throw Error('请填写双方有效兵数，总兵量为1到10亿。');
      if (!allowedRuns.includes(runs)) throw Error('重复次数无效，最高每组5000次。');
      if (!Array.isArray(seeds) || seeds.length !== runs || seeds.some(s => typeof s !== 'string' || !/^\d{1,20}$/.test(s))) {
        throw Error('随机样本无效，请重新计算。');
      }
      const validationRuns = runs * 10, searchSeeds = new Set(seeds);
      if (searchSeeds.size !== seeds.length || !Array.isArray(validationSeeds) ||
          validationSeeds.length !== validationRuns || new Set(validationSeeds).size !== validationRuns ||
          validationSeeds.some(s => typeof s !== 'string' || !/^\d{1,20}$/.test(s) || searchSeeds.has(s))) {
        throw Error('独立复核样本无效，请重新计算。');
      }
      if (!Array.isArray(tiers) || tiers.length !== 2 || tiers.some(row => !Array.isArray(row) || row.length !== 3 || row.some(t => ![10, 11].includes(t)))) {
        throw Error('请选择双方各兵种的T10/T11等级。');
      }
      if (!Array.isArray(bonus) || bonus.length !== 2 || bonus.some(army => !Array.isArray(army) || army.length !== 3 ||
          army.some(row => !Array.isArray(row) || row.length !== 4 || row.some(n => !Number.isFinite(n) || n <= -100 || n > 100000)))) {
        throw Error('请核对双方的攻击、防御、穿透和生命加成。');
      }
      const units = ['infantry', 'lancer', 'marksman'];
      const stats = s => Object.fromEntries(units.map((u, k) => [u, {
        attack: bonus[s][k][0], defense: bonus[s][k][1], lethality: bonus[s][k][2], health: bonus[s][k][3],
      }]));
      const input = {engagement_type: 'labyrinth', maxRounds: 1500,
        attacker: {troops: {[`infantry_t${tiers[0][0]}`]: total}, stats: stats(0), heroes: []},
        defender: {troops: Object.fromEntries(units.map((u, k) => [`${u}_t${tiers[1][k]}`, enemy[k]])), stats: stats(1), heroes: []}};
      const result = HeroBattle.optimize(input, {repeats: runs, seed: 'ground-local', totalTroops: total,
        tiers: tiers[0], sampleSeeds: seeds, progress: value => self.postMessage({type: 'progress', ...value,
          phase: 'search', actualTotalBattles: value.actualTotalBattles + 10 * validationRuns,
          elapsedMs: performance.now() - startedAt})});
      const candidates = result.top.slice(0, 10);
      const reviewed = HeroBattle.validateCandidates(input, candidates, {totalTroops: total, tiers: tiers[0],
        sampleSeeds: validationSeeds, progress: value => self.postMessage({type: 'progress', ...value,
          phase: 'review', actualCompletedBattles: result.actualCompletedBattles + value.actualCompletedBattles,
          actualTotalBattles: result.actualTotalBattles + value.actualTotalBattles,
          elapsedMs: performance.now() - startedAt})});
      self.postMessage({type: 'done', model: result.model, tested: result.tested, runs: validationRuns,
        searchRuns: runs, validationRuns, candidateCount: candidates.length, validationIndependent: true,
        best: reviewed.rows[0], top: reviewed.rows, rows: reviewed.rows,
        searchTop: candidates, uniqueAllocations: result.uniqueAllocations,
        actualCompletedBattles: result.actualCompletedBattles + reviewed.actualCompletedBattles,
        actualTotalBattles: result.actualTotalBattles + reviewed.actualTotalBattles,
        searchActualBattles: result.actualCompletedBattles, validationActualBattles: reviewed.actualCompletedBattles,
        totalBattles: result.totalBattles + candidates.length * validationRuns, elapsedMs: performance.now() - startedAt,
        alwaysWin: reviewed.rows.filter(r => r.wins === validationRuns).length,
        sometimesWin: reviewed.rows.filter(r => r.wins > 0 && r.wins < validationRuns).length,
        allZeroWins: reviewed.rows.every(r => r.wins === 0), meanIncludesAllRepeats: true});
    } catch (error) {
      self.postMessage({type: 'error', message: String(error.message || error)});
    }
  };
}

module.exports = HeroBattle;
