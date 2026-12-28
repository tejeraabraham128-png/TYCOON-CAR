import {
  ACOUSTICS_OPTIONS,
  ACTIVE_AERO_OPTIONS,
  ADAS_OPTIONS,
  AIRBAGS,
  ASPIRATIONS,
  BODY_MATERIALS,
  BRAKE_CALIPERS,
  BRAKE_COOLING_OPTIONS,
  BRAKE_LINE_OPTIONS,
  BRAKE_TYPES,
  CAR_BODIES,
  CAR_CLASSES,
  CLUTCH_OPTIONS,
  COOLING_OPTIONS,
  DIFFERENTIALS,
  DOOR_STYLES,
  DRIVESHAFT_OPTIONS,
  DRIVETRAINS,
  ECU_OPTIONS,
  ENGINE_LAYOUTS,
  ENGINE_MATERIALS,
  ENTERTAINMENT_OPTIONS,
  EXHAUST_OPTIONS,
  FUELS,
  GEARBOX_TYPES,
  HEADLIGHT_OPTIONS,
  INTERIOR_FEATURES,
  INTERIOR_LEVELS,
  INTERIOR_MATERIALS,
  LIVERY_OPTIONS,
  MONTHS_ES,
  PAINT_FINISHES,
  PASSIVE_SAFETY,
  RESEARCH_TREE,
  RIM_STYLES,
  ROLL_CAGE_OPTIONS,
  STANCE_OPTIONS,
  STEERING_OPTIONS,
  SUSPENSIONS,
  SWAY_BAR_OPTIONS,
  TIRE_SUPPLIERS,
  TIRE_TYPES,
  TRACTION_ASSISTS,
  TURBO_KIT_OPTIONS,
  VALVETRAIN_OPTIONS,
} from './catalog';
import { HISTORICAL_EVENTS } from './events';
import { getModelVariant } from './models100';
import { findAnyVariant } from './motos100';
import { ENGINE_INTERNAL_SLOTS, MOTO_PARTS_CATALOG, THOUSAND_PARTS } from './parts1000';
import type {
  CarDraft,
  CarSpecs,
  CompanyState,
  CriticBreakdown,
  EngineDesign,
  EngineSpecs,
  LaunchedCar,
  MagazineQuote,
  MarketingTier,
  OwnerReview,
  ProductionTier,
} from './types';

export const INFINITE_MONEY = 999_999_999_999_999;
export const INFINITE_RP = 999_999;

export const PRODUCTION_TIERS: Record<
  ProductionTier,
  { label: string; volumeMult: number; toolingMult: number }
> = {
  pequena: { label: 'Pequeña', volumeMult: 0.65, toolingMult: 0.72 },
  media: { label: 'Media', volumeMult: 1.0, toolingMult: 1.0 },
  industrial: { label: 'Industrial', volumeMult: 1.65, toolingMult: 1.48 },
};

export const MARKETING_TIERS: Record<
  MarketingTier,
  { label: string; cost: number; demandBoost: number }
> = {
  local: { label: 'Local', cost: 0, demandBoost: 1.0 },
  nacional: { label: 'Nacional', cost: 120000, demandBoost: 1.28 },
  global: { label: 'Global', cost: 420000, demandBoost: 1.62 },
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function byId<T extends { id: string }>(arr: T[], id: string): T {
  return arr.find((item) => item.id === id) ?? arr[0];
}

export function formatMoney(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(1)} B`;
  if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(1)} M`;
  if (abs >= 1e3) return `${sign}${(abs / 1e3).toFixed(1)} K`;
  return `${sign}${Math.round(abs)}`;
}

export function formatCompact(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1e6) return `${(abs / 1e6).toFixed(1)} M`;
  if (abs >= 1e3) return `${(abs / 1e3).toFixed(1)} K`;
  return `${Math.round(abs)}`;
}

export function computeEngineSpecs(engine: EngineDesign): EngineSpecs {
  const layout = byId(ENGINE_LAYOUTS, engine.layout);
  const material = byId(ENGINE_MATERIALS, engine.blockMaterialId);
  const aspiration = byId(ASPIRATIONS, engine.aspirationId);
  const fuel = engine.layout === 'EV' ? byId(FUELS, 'electric') : byId(FUELS, engine.fuelId);

  const isEv = engine.layout === 'EV';
  const valveFactor = isEv ? 1 : 0.92 + (engine.valves - 2) * 0.08;
  const rpmFactor = isEv ? 1.0 : clamp(engine.rpmLimit / 6400, 0.78, 1.32);

  const rawPower =
    engine.displacementL *
    layout.basePowerPerL *
    (material.powerMod ?? 1) *
    (isEv ? 1 : aspiration.powerMod ?? 1) *
    (fuel.powerMod ?? 1) *
    valveFactor *
    (0.75 + 0.25 * rpmFactor);

  const rawTorque =
    engine.displacementL *
    layout.baseTorquePerL *
    (material.powerMod ?? 1) *
    (isEv ? 1 : aspiration.torqueMod ?? 1) *
    (fuel.torqueMod ?? 1);

  const powerHp = Math.round(rawPower);
  const torqueNm = Math.round(rawTorque);
  const volumeL = Number((engine.displacementL * layout.volumeFactor + (isEv ? 0.4 : 0.35)).toFixed(2));
  const weightKg = Math.round(
    layout.baseWeight + engine.displacementL * 18 + (material.weight ?? 0) + (isEv ? 0 : aspiration.weight ?? 0)
  );

  const fuelConsumption = isEv
    ? 0
    : Number(
        clamp(
          (3.8 + engine.displacementL * 1.48) *
            (aspiration.consumptionMod ?? 1) *
            (fuel.consumptionMod ?? 1),
          3.5,
          26
        ).toFixed(1)
      );

  const emissions = isEv
    ? 0
    : Math.round(fuelConsumption * 23.4 * (fuel.emissionsMod ?? 1) * (1 + (rpmFactor - 1) * 0.14));

  const rpmPenalty = isEv ? 0 : Math.max(0, (engine.rpmLimit - 6800) / 140);
  const reliability = clamp(
    Math.round(68 + (material.reliabilityMod ?? 0) + (isEv ? 18 : aspiration.reliabilityMod ?? 0) - rpmPenalty),
    24,
    98
  );

  const cost = Math.round(
    layout.baseCost +
      engine.displacementL * 420 +
      material.cost +
      (isEv ? 0 : aspiration.cost) +
      fuel.cost
  );

  const repairCost = Math.round(cost * 0.28 + (100 - reliability) * 14);

  let intPowerMult = 1;
  let intRelDelta = 0;
  let intWeightDelta = 0;
  let intCost = 0;
  if (engine.internals) {
    for (const slot of ENGINE_INTERNAL_SLOTS) {
      const pickedId = engine.internals[slot.id];
      const opt = slot.options.find((o) => o.id === pickedId) ?? slot.options[0];
      intPowerMult *= opt.powerMult;
      intRelDelta += opt.relDelta;
      intWeightDelta += opt.weightDelta;
      intCost += opt.cost;
    }
  }
  const sealBonus = engine.sealed ? 4 : 0;

  const finalPower = Math.round(powerHp * intPowerMult);
  const finalTorque = Math.round(torqueNm * (0.9 + 0.1 * intPowerMult));
  const finalWeight = Math.max(48, weightKg + intWeightDelta);
  const finalRel = clamp(reliability + intRelDelta + sealBonus, 24, 99);
  const finalCost = Math.round(cost + intCost);

  return {
    powerHp: finalPower,
    torqueNm: finalTorque,
    volumeL,
    fuelConsumption,
    reliability: finalRel,
    emissions,
    repairCost: Math.round(finalCost * 0.24 + (100 - finalRel) * 14),
    weightKg: finalWeight,
    maxRpm: isEv ? 16000 : engine.rpmLimit,
    cost: finalCost,
  };
}

export function computeCarSpecs(draft: CarDraft, engine: EngineDesign): CarSpecs {
  const isMoto = draft.vehicleType === 'moto';
  const body = byId(CAR_BODIES, draft.bodyId);
  const variant = isMoto
    ? findAnyVariant(draft.modelVariantId, 'moto')
    : getModelVariant(draft.modelVariantId, draft.bodyId);
  // Fusion bonus across up to 5 donor models (Front, Rear, Doors, Underbody, Roof)
  let fusionWeight = 0;
  let fusionAero = 0;
  let fusionPrestige = 0;
  let fusionHandling = 0;
  let fusionAppeal = 0;
  let fusionActive = false;
  if (draft.fusion) {
    const donors = [
      draft.fusion.frontId,
      draft.fusion.rearId,
      draft.fusion.doorsId,
      draft.fusion.underbodyId,
      draft.fusion.roofId,
    ]
      .filter(Boolean)
      .map((id) => findAnyVariant(id, isMoto ? 'moto' : 'car'));
    if (donors.length > 0) {
      fusionActive = donors.some((d) => d.id !== variant.id);
      fusionWeight = Math.round(donors.reduce((a, d) => a + d.weightDelta, 0) / donors.length) - variant.weightDelta;
      fusionAero = Math.round(donors.reduce((a, d) => a + d.aeroBonus, 0) / donors.length) - variant.aeroBonus;
      fusionPrestige = Math.round(donors.reduce((a, d) => a + d.prestigeBonus, 0) / donors.length) - variant.prestigeBonus + (fusionActive ? 6 : 0);
      fusionHandling = Math.round(donors.reduce((a, d) => a + d.handlingBonus, 0) / donors.length) - variant.handlingBonus + (fusionActive ? 3 : 0);
      fusionAppeal = Math.round(donors.reduce((a, d) => a + d.appealBonus, 0) / donors.length) - variant.appealBonus + (fusionActive ? 8 : 0);
    }
  }
  // 1,200-part catalog bonuses
  let catPower = 0;
  let catWeight = 0;
  let catHandling = 0;
  let catSafety = 0;
  let catComfort = 0;
  let catPrestige = 0;
  let catAppeal = 0;
  let catCost = 0;
  if (draft.catalogPartIds && draft.catalogPartIds.length > 0) {
    const partPool = isMoto ? MOTO_PARTS_CATALOG : THOUSAND_PARTS;
    for (const pid of draft.catalogPartIds) {
      const part = partPool.find((p) => p.id === pid);
      if (!part) continue;
      catPower += part.powerHp;
      catWeight += part.weightDelta;
      catHandling += part.handlingMod;
      catSafety += part.safetyMod;
      catComfort += part.comfortMod;
      catPrestige += part.prestigeMod;
      catAppeal += part.appealMod;
      catCost += part.cost;
    }
  }
  const bodyMat = byId(BODY_MATERIALS, draft.bodyMaterialId);
  const airbag = byId(AIRBAGS, draft.airbagId);
  const passive = byId(PASSIVE_SAFETY, draft.passiveSafetyId);
  const rollCage = byId(ROLL_CAGE_OPTIONS, draft.rollCageId ?? 'none');
  const adas = byId(ADAS_OPTIONS, draft.adasId ?? 'none');
  const engSpecs = computeEngineSpecs(engine);

  const exhaust = byId(EXHAUST_OPTIONS, draft.exhaustId ?? 'std');
  const clutch = byId(CLUTCH_OPTIONS, draft.clutchId ?? 'organic');
  const cooling = byId(COOLING_OPTIONS, draft.coolingId ?? 'basic');
  const ecu = byId(ECU_OPTIONS, draft.ecuId ?? 'efi');
  const valvetrain = byId(VALVETRAIN_OPTIONS, draft.valvetrainId ?? 'dohc');

  const gearbox = byId(GEARBOX_TYPES, draft.gearboxTypeId);
  const diff = byId(DIFFERENTIALS, draft.differentialId);
  const drive = byId(DRIVETRAINS, draft.drivetrainId);
  const driveshaft = byId(DRIVESHAFT_OPTIONS, draft.driveshaftId ?? 'steel');
  const assist = byId(TRACTION_ASSISTS, draft.tractionAssistId);
  const susp = byId(SUSPENSIONS, draft.suspensionId);
  const swayBar = byId(SWAY_BAR_OPTIONS, draft.swayBarId ?? 'std');
  const steering = byId(STEERING_OPTIONS, draft.steeringId ?? 'hydraulic');

  const rearBrake = byId(BRAKE_TYPES, draft.rearBrakeId);
  const frontBrake = byId(BRAKE_TYPES, draft.frontBrakeId);
  const rearCal = byId(BRAKE_CALIPERS, draft.rearCaliperId);
  const frontCal = byId(BRAKE_CALIPERS, draft.frontCaliperId);
  const brakeLine = byId(BRAKE_LINE_OPTIONS, draft.brakeLineId ?? 'rubber');
  const brakeCooling = byId(BRAKE_COOLING_OPTIONS, draft.brakeCoolingId ?? 'none');
  const brakeBalance = clamp(draft.brakeBalance ?? 64, 45, 80);

  const supplier = byId(TIRE_SUPPLIERS, draft.tireSupplierId);
  const tireType = byId(TIRE_TYPES, draft.tireTypeId);
  const finish = byId(PAINT_FINISHES, draft.paintFinishId);
  const rim = byId(RIM_STYLES, draft.rimStyleId);
  const headlights = byId(HEADLIGHT_OPTIONS, draft.headlightsId ?? 'halogen');
  const activeAero = byId(ACTIVE_AERO_OPTIONS, draft.activeAeroId ?? 'fixed');
  const doorStyle = byId(DOOR_STYLES, draft.doorStyleId ?? 'standard');
  const turboKit = byId(TURBO_KIT_OPTIONS, draft.turboKitId ?? 'none');
  const livery = byId(LIVERY_OPTIONS, draft.liveryId ?? 'clean');
  const stance = byId(STANCE_OPTIONS, draft.stanceId ?? 'stock');
  const hasSpoiler = Boolean(draft.hasSpoiler);
  const spoilerWeight = hasSpoiler ? 12 : 0;
  const spoilerCost = hasSpoiler ? 1150 : 0;
  const spoilerHandling = hasSpoiler ? 8 : 0;
  const spoilerAppeal = hasSpoiler ? 9 : 0;
  const spoilerPrestige = hasSpoiler ? 5 : 0;
  const spoilerGrip = hasSpoiler ? 7 : 0;

  const intLevel = byId(INTERIOR_LEVELS, draft.interiorLevelId);
  const intMat = byId(INTERIOR_MATERIALS, draft.interiorMaterialId);
  const ent = byId(ENTERTAINMENT_OPTIONS, draft.entertainmentId);
  const acou = byId(ACOUSTICS_OPTIONS, draft.acousticsId);
  const feats = byId(INTERIOR_FEATURES, draft.interiorFeaturesId);

  const bodyCapacityL = Number(Math.max(2.6, body.capacityL + variant.capacityBonus).toFixed(1));
  const engineFits = engSpecs.volumeL <= bodyCapacityL + 0.01;

  // Upgraded engine outputs with exhaust, cooling, ECU, valvetrain, turbo kit & catalog parts
  const motoPowerScale = isMoto ? 0.56 : 1;
  const effectivePowerHp = Math.round(
    (engSpecs.powerHp *
      (exhaust.powerMod ?? 1) *
      (cooling.powerMod ?? 1) *
      (ecu.powerMod ?? 1) *
      (valvetrain.powerMod ?? 1) *
      (turboKit.powerMod ?? 1) +
      catPower) *
      motoPowerScale
  );
  const effectiveTorqueNm = Math.round(
    (engSpecs.torqueNm *
      (exhaust.torqueMod ?? 1) *
      (cooling.torqueMod ?? 1) *
      (ecu.torqueMod ?? 1) *
      (valvetrain.torqueMod ?? 1) *
      (turboKit.torqueMod ?? 1) +
      catPower * 0.9) *
      motoPowerScale
  );

  const weightKg = isMoto
    ? Math.max(
        135,
        Math.round(
          215 +
            (variant.weightDelta + 520) * 0.45 +
            fusionWeight * 0.2 +
            catWeight +
            (spoilerWeight > 0 ? 3 : 0) +
            (bodyMat.weight ?? 0) * 0.15
        )
      )
    : Math.max(
        640,
        Math.round(
          body.baseWeight +
            variant.weightDelta +
            fusionWeight +
            catWeight +
        (bodyMat.weight ?? 0) +
        (airbag.weight ?? 0) +
        (passive.weight ?? 0) +
        (rollCage.weight ?? 0) +
        engSpecs.weightKg +
        (exhaust.weight ?? 0) +
        (clutch.weight ?? 0) +
        (cooling.weight ?? 0) +
        (gearbox.weight ?? 0) +
        (drive.weight ?? 0) +
        (driveshaft.weight ?? 0) +
        (assist.weight ?? 0) +
        (susp.weight ?? 0) +
        (swayBar.weight ?? 0) +
        (steering.weight ?? 0) +
        (rearBrake.weight ?? 0) +
        (frontBrake.weight ?? 0) +
        (rim.weight ?? 0) +
        (activeAero.weight ?? 0) +
        (doorStyle.weight ?? 0) +
        (turboKit.weight ?? 0) +
        spoilerWeight +
        (intLevel.weight ?? 0) +
        (draft.seats - 2) * 18
        )
      );

  // Brake efficiency vs vehicle power & mass (upgraded hardware clears warnings on 2000+ CV hypercars)
  const balanceSweetSpot = 1 - Math.abs(brakeBalance - 64) * 0.008;
  const avgBrakeRating =
    (((rearBrake.brakePower ?? 40) + (frontBrake.brakePower ?? 40)) * 0.5 +
      ((rearCal.brakePower ?? 0) + (frontCal.brakePower ?? 0)) * 0.5 +
      (brakeLine.brakePower ?? 0) +
      (brakeCooling.brakePower ?? 0) +
      ((draft.frontDiscMm + draft.rearDiscMm) * 0.5 - 190) * 0.28) *
    balanceSweetSpot;
  const requiredBrake = effectivePowerHp * 0.058 + weightKg * 0.02 + 22;
  const brakeEfficiency = clamp(Math.round((avgBrakeRating / Math.max(30, requiredBrake)) * 84), 14, 100);
  const braking100To0M = Number(
    clamp(48.5 - (brakeEfficiency / 100) * 20.5 + Math.max(0, weightKg - 1400) * 0.0025 - (supplier.gripMod * 0.08), 25.4, 52.0).toFixed(1)
  );
  const brakeWarning =
    brakeEfficiency < 48
      ? 'La eficiencia de los frenos es demasiado baja'
      : brakeEfficiency < 64
        ? 'Frenos justos para esta potencia'
        : null;

  // Traction loss check
  const totalGrip =
    28 +
    (diff.gripMod ?? 0) +
    (drive.gripMod ?? 0) +
    (assist.gripMod ?? 0) +
    supplier.gripMod +
    (tireType.gripMod ?? 0) +
    (activeAero.handlingMod ?? 0) * 0.35 +
    spoilerGrip;
  const rawSlip = effectivePowerHp / 5.9 - totalGrip * 1.15;
  const tractionLossPct = clamp(Math.round(rawSlip), 0, 72);

  // Downforce balance effect
  const downforceRatio = draft.aeroBalance / 100;
  const aeroBonusFactor = variant.aeroBonus * 0.002 + (activeAero.id === 'venturi' ? 0.035 : activeAero.id === 'drs' ? 0.02 : 0);
  const effectiveDrag = Math.max(0.16, body.baseAeroDrag + downforceRatio * 0.075 + (hasSpoiler ? 0.014 : 0) - aeroBonusFactor);

  // 0-100 km/h & Top Speed
  const powerToWeight = effectivePowerHp / (weightKg / 1000);
  const gearBonus =
    1 +
    (draft.gears - 4) * 0.026 +
    (gearbox.id === 'dct' || gearbox.id === 'seq' ? 0.09 : 0) +
    (clutch.id === 'carbon_twin' ? 0.06 : clutch.id === 'ceramic' ? 0.03 : 0);
  const slipPenalty = 1 + (tractionLossPct / 100) * 0.4;
  const zeroToHundred = Number(
    clamp((725 / Math.max(40, powerToWeight * gearBonus)) * slipPenalty, 1.8, 18.5).toFixed(1)
  );
  const topSpeedKmh = Math.round(
    clamp(Math.cbrt((effectivePowerHp * 760) / effectiveDrag) * 3.18, 125, 495)
  );

  // Fuel consumption & emissions
  const weightFuelMult = 0.72 + weightKg / 2650;
  const fuelConsumption =
    engSpecs.fuelConsumption === 0
      ? 0
      : Number(
          clamp(
            engSpecs.fuelConsumption *
              weightFuelMult *
              (tireType.consumptionMod ?? 1) *
              (ecu.consumptionMod ?? 1) *
              (valvetrain.consumptionMod ?? 1) *
              (turboKit.consumptionMod ?? 1) *
              (1 + downforceRatio * 0.07),
            3.0,
            38
          ).toFixed(1)
        );
  const emissions = engSpecs.emissions === 0 ? 0 : Math.round(engSpecs.emissions * weightFuelMult);

  // Key Market Ratings (0-100)
  const safety = clamp(
    Math.round(
      14 +
        (bodyMat.safetyMod ?? 0) +
        (airbag.safetyMod ?? 0) +
        (passive.safetyMod ?? 0) +
        (rollCage.safetyMod ?? 0) +
        (adas.safetyMod ?? 0) +
        (headlights.safetyMod ?? 0) +
        (assist.safetyMod ?? 0) +
        (steering.safetyMod ?? 0) +
        (ecu.safetyMod ?? 0) +
        (brakeLine.safetyMod ?? 0) +
        (brakeEfficiency - 50) * 0.24 +
        catSafety
    ),
    8,
    100
  );

  const handling = clamp(
    Math.round(
      12 +
        body.handlingMod +
        variant.handlingBonus +
        fusionHandling +
        catHandling +
        (gearbox.handlingMod ?? 0) +
        (diff.handlingMod ?? 0) +
        (drive.handlingMod ?? 0) +
        (driveshaft.handlingMod ?? 0) +
        (clutch.handlingMod ?? 0) +
        (assist.handlingMod ?? 0) +
        (susp.handlingMod ?? 0) +
        (swayBar.handlingMod ?? 0) +
        (steering.handlingMod ?? 0) +
        (rollCage.handlingMod ?? 0) +
        (activeAero.handlingMod ?? 0) +
        stance.handlingMod +
        spoilerHandling +
        (ecu.handlingMod ?? 0) +
        supplier.handlingMod +
        (tireType.handlingMod ?? 0) +
        (rim.handlingMod ?? 0) +
        (intLevel.handlingMod ?? 0) +
        (intMat.handlingMod ?? 0) +
        downforceRatio * 14 -
        tractionLossPct * 0.2 -
        Math.max(0, weightKg - 1350) * 0.012
    ),
    5,
    100
  );

  const offroad = clamp(
    Math.round(
      6 +
        body.offroadMod +
        (diff.offroadMod ?? 0) +
        (drive.offroadMod ?? 0) +
        (susp.offroadMod ?? 0) +
        (swayBar.offroadMod ?? 0) +
        (steering.offroadMod ?? 0) +
        supplier.offroadMod +
        (tireType.offroadMod ?? 0) +
        stance.offroadMod -
        downforceRatio * 10
    ),
    2,
    100
  );

  const comfort = clamp(
    Math.round(
      8 +
        body.comfortMod +
        (gearbox.comfortMod ?? 0) +
        (clutch.comfortMod ?? 0) +
        (exhaust.comfortMod ?? 0) +
        (susp.comfortMod ?? 0) +
        (swayBar.comfortMod ?? 0) +
        (steering.comfortMod ?? 0) +
        (adas.comfortMod ?? 0) +
        (rollCage.comfortMod ?? 0) +
        (tireType.comfortMod ?? 0) +
        (intLevel.comfortMod ?? 0) +
        (intMat.comfortMod ?? 0) +
        (ent.comfortMod ?? 0) +
        (acou.comfortMod ?? 0) +
        (feats.comfortMod ?? 0) +
        catComfort +
        (draft.seats >= 4 ? 6 : 0)
    ),
    5,
    100
  );

  const prestige = clamp(
    Math.round(
      4 +
        body.prestigeMod +
        variant.prestigeBonus +
        fusionPrestige +
        catPrestige +
        (bodyMat.prestigeMod ?? 0) +
        (airbag.prestigeMod ?? 0) +
        (exhaust.prestigeMod ?? 0) +
        (clutch.prestigeMod ?? 0) +
        (cooling.prestigeMod ?? 0) +
        (ecu.prestigeMod ?? 0) +
        (driveshaft.prestigeMod ?? 0) +
        (steering.prestigeMod ?? 0) +
        (headlights.prestigeMod ?? 0) +
        (activeAero.prestigeMod ?? 0) +
        (doorStyle.prestigeMod ?? 0) +
        (turboKit.prestigeMod ?? 0) +
        livery.prestigeMod +
        spoilerPrestige +
        (adas.prestigeMod ?? 0) +
        (finish.prestigeMod ?? 0) +
        (intLevel.prestigeMod ?? 0) +
        (intMat.prestigeMod ?? 0) +
        (ent.prestigeMod ?? 0) +
        (acou.prestigeMod ?? 0) +
        (feats.prestigeMod ?? 0) +
        Math.min(18, effectivePowerHp / 48)
    ),
    2,
    100
  );

  const paintVibrancy = clamp(
    Math.round(draft.paintSat * 0.14 + (100 - Math.abs(draft.paintLight - 50)) * 0.12),
    4,
    24
  );
  const appeal = clamp(
    Math.round(
      10 +
        body.appealMod +
        variant.appealBonus +
        fusionAppeal +
        catAppeal +
        (bodyMat.appealMod ?? 0) +
        (exhaust.appealMod ?? 0) +
        (valvetrain.appealMod ?? 0) +
        (rearCal.appealMod ?? 0) +
        (frontCal.appealMod ?? 0) +
        (headlights.appealMod ?? 0) +
        (activeAero.appealMod ?? 0) +
        (doorStyle.appealMod ?? 0) +
        (turboKit.appealMod ?? 0) +
        livery.appealMod +
        stance.appealMod +
        spoilerAppeal +
        (finish.appealMod ?? 0) +
        (rim.appealMod ?? 0) +
        paintVibrancy
    ),
    10,
    100
  );

  const reliability = clamp(
    Math.round(
      engSpecs.reliability * 0.62 +
        24 +
        (bodyMat.reliabilityMod ?? 0) +
        (exhaust.reliabilityMod ?? 0) +
        (clutch.reliabilityMod ?? 0) +
        (cooling.reliabilityMod ?? 0) +
        (ecu.reliabilityMod ?? 0) +
        (valvetrain.reliabilityMod ?? 0) +
        (turboKit.reliabilityMod ?? 0) +
        (driveshaft.reliabilityMod ?? 0) +
        (gearbox.reliabilityMod ?? 0) +
        (rearBrake.reliabilityMod ?? 0) * 0.35 +
        (frontBrake.reliabilityMod ?? 0) * 0.35 +
        (brakeLine.reliabilityMod ?? 0) * 0.5 +
        (brakeCooling.reliabilityMod ?? 0) * 0.5
    ),
    15,
    99
  );

  const partCostSum =
    exhaust.cost +
    clutch.cost +
    cooling.cost +
    ecu.cost +
    valvetrain.cost +
    turboKit.cost +
    livery.cost +
    driveshaft.cost +
    swayBar.cost +
    steering.cost +
    headlights.cost +
    activeAero.cost +
    doorStyle.cost +
    spoilerCost +
    rollCage.cost +
    adas.cost +
    catCost;

  const techScore = clamp(Math.round(18 + partCostSum / 380 + (fusionActive ? 10 : 0) + (draft.catalogPartIds?.length ?? 0) * 2), 15, 100);

  const productionCost = Math.round(
    body.baseCost +
      bodyMat.cost +
      airbag.cost +
      passive.cost +
      engSpecs.cost +
      partCostSum +
      gearbox.cost +
      diff.cost +
      drive.cost +
      assist.cost +
      susp.cost +
      rearBrake.cost +
      frontBrake.cost +
      rearCal.cost +
      frontCal.cost +
      brakeLine.cost +
      brakeCooling.cost +
      Math.max(0, draft.frontDiscMm + draft.rearDiscMm - 380) * 6 +
      tireType.cost * supplier.priceMult +
      finish.cost +
      rim.cost +
      intLevel.cost +
      intMat.cost +
      ent.cost +
      acou.cost +
      feats.cost
  );

  const repairCost = Math.round(engSpecs.repairCost + productionCost * 0.08);
  const overallScore = Math.round((handling + comfort + prestige + appeal + safety + reliability + techScore) / 7);

  return {
    powerHp: effectivePowerHp,
    torqueNm: effectiveTorqueNm,
    engineVolumeL: engSpecs.volumeL,
    bodyCapacityL,
    fuelConsumption,
    reliability,
    emissions,
    repairCost,
    weightKg,
    maxRpm: engSpecs.maxRpm,
    zeroToHundred,
    topSpeedKmh,
    safety,
    handling,
    offroad,
    comfort,
    prestige,
    appeal,
    techScore,
    productionCost,
    toolingCost: variant.toolingCost || body.toolingCost,
    brakeEfficiency,
    brakeWarning,
    braking100To0M,
    tractionLossPct,
    engineFits,
    overallScore,
  };
}

export function evaluateCarLaunch(
  draft: CarDraft,
  specs: CarSpecs,
  company: CompanyState
): {
  ratingScore: number;
  tierLabel: string;
  demandMultiplier: number;
  criticsNote: string;
  reviewBreakdown: CriticBreakdown;
  magazineQuotes: MagazineQuote[];
  ownerReviews: OwnerReview[];
} {
  const variant = getModelVariant(draft.modelVariantId, draft.bodyId);
  const chosenClasses = draft.classes.length > 0 ? draft.classes : ['medio'];
  let totalFit = 0;
  let idealPrice = 0;

  chosenClasses.forEach((cid) => {
    const cls = byId(CAR_CLASSES, cid);
    const econScore = specs.fuelConsumption === 0 ? 100 : clamp(100 - specs.fuelConsumption * 4.2, 10, 100);
    const fit =
      specs.handling * cls.targetWeights.handling +
      specs.offroad * cls.targetWeights.offroad +
      specs.comfort * cls.targetWeights.comfort +
      specs.prestige * cls.targetWeights.prestige +
      specs.appeal * cls.targetWeights.appeal +
      specs.safety * cls.targetWeights.safety +
      econScore * cls.targetWeights.economy;
    totalFit += fit;
    idealPrice += cls.idealPrice;
  });

  const avgFit = totalFit / chosenClasses.length;
  idealPrice /= chosenClasses.length;

  const marginRatio = draft.salePrice / Math.max(1000, specs.productionCost);
  const priceVsIdeal = draft.salePrice / Math.max(1000, idealPrice);
  const pricePenalty =
    marginRatio > 2.4 ? (marginRatio - 2.4) * 16 : priceVsIdeal > 1.45 ? (priceVsIdeal - 1.45) * 14 : 0;

  const warningPenalty = (specs.brakeWarning ? 12 : 0) + Math.min(16, specs.tractionLossPct * 0.22);
  const rawRating = clamp((avgFit + specs.techScore * 0.14 - pricePenalty - warningPenalty) / 9.2 + 2.0, 2.0, 9.9);
  const ratingScore = Number(rawRating.toFixed(1));

  const tierLabel =
    ratingScore >= 9.0
      ? 'Obra Maestra'
      : ratingScore >= 8.0
        ? 'Excepcional'
        : ratingScore >= 7.0
          ? 'Sobresaliente'
          : ratingScore >= 5.8
            ? 'Sólido'
            : ratingScore >= 4.5
              ? 'Mejorable'
              : 'Crítico';

  const marketingBoost = MARKETING_TIERS[draft.marketingTier ?? 'local'].demandBoost;
  const repBoost = 0.78 + company.reputation / 140;
  const demandMultiplier = Number(clamp((ratingScore / 6.0) * repBoost * marketingBoost, 0.4, 3.0).toFixed(2));

  const reviewBreakdown: CriticBreakdown = {
    diseno: Number(clamp(specs.appeal / 10, 2.0, 9.9).toFixed(1)),
    prestaciones: Number(clamp((specs.handling * 0.45 + (14 - Math.min(12, specs.zeroToHundred)) * 4.8) / 10, 2.0, 9.9).toFixed(1)),
    comportamiento: Number(clamp((specs.handling * 0.75 + specs.brakeEfficiency * 0.25) / 10, 2.0, 9.9).toFixed(1)),
    confort: Number(clamp((specs.comfort * 0.7 + specs.prestige * 0.3) / 10, 2.0, 9.9).toFixed(1)),
    seguridad: Number(clamp((specs.safety * 0.65 + specs.brakeEfficiency * 0.35) / 10, 2.0, 9.9).toFixed(1)),
    tecnologia: Number(clamp(specs.techScore / 10, 2.0, 9.9).toFixed(1)),
    valor: Number(clamp(10 - Math.max(0, (marginRatio - 1.35) * 3.4), 2.0, 9.9).toFixed(1)),
  };

  let criticsNote = 'Equilibrado y sólido para su segmento.';
  if (ratingScore >= 8.8) criticsNote = `Obra maestra: el ${variant.brand} ${variant.model} marca una nueva referencia mundial.`;
  else if (ratingScore >= 7.5) criticsNote = `Muy alabado por prensa y compradores gracias a su equilibrio y potencia.`;
  else if (specs.brakeWarning) criticsNote = 'Corre muchísimo, pero los probadores exigen frenos más potentes.';
  else if (specs.tractionLossPct >= 28) criticsNote = 'Desborda potencia: necesita neumáticos mejores o tracción total.';
  else if (marginRatio > 2.2) criticsNote = 'Gran ingeniería, aunque su precio resulta elevado para su categoría.';
  else if (ratingScore < 4.5) criticsNote = 'Falta pulir equipamiento y comportamiento dinámico.';

  const carTitle = draft.name || `${variant.brand} ${variant.model}`;
  const magazineQuotes: MagazineQuote[] = [
    {
      outlet: 'Revista Motor Total',
      score: Number(clamp(ratingScore + (specs.handling >= 75 ? 0.4 : -0.2), 2.0, 9.9).toFixed(1)),
      quote:
        specs.zeroToHundred <= 3.2
          ? `Brutal: el ${carTitle} pulveriza el 0-100 en ${specs.zeroToHundred} s con ${specs.powerHp} CV.`
          : `Un ${variant.brand} bien planteado que alcanza ${specs.topSpeedKmh} km/h con paso por curva muy limpio.`,
    },
    {
      outlet: 'AutoPista Global',
      score: Number(clamp(ratingScore + (specs.comfort >= 65 ? 0.3 : -0.3), 2.0, 9.9).toFixed(1)),
      quote:
        specs.safety >= 78
          ? `Sobresale en seguridad (${specs.safety}%) y equipamiento tecnológico de última hornada.`
          : `Buena sensación al volante, aunque convendría reforzar seguridad y frenado.`,
    },
    {
      outlet: 'TrackDay Pro',
      score: Number(clamp((reviewBreakdown.comportamiento ?? ratingScore) + 0.1, 2.0, 9.9).toFixed(1)),
      quote:
        specs.brakeEfficiency >= 75 && specs.handling >= 72
          ? `Un auténtico devorador de curvas: frenada firme (${specs.brakeEfficiency}%) y chasis rígido.`
          : `Divertido en recta con ${specs.powerHp} CV, pero le vendrían bien mejoras de chasis.`,
    },
  ];

  const ownerReviews: OwnerReview[] = [
    {
      author: 'Carlos M.',
      city: 'Madrid',
      stars: Math.min(5, Math.max(2, Math.round(ratingScore / 2))),
      comment:
        ratingScore >= 7.5
          ? `Impresionante en persona. El sonido y el empuje del ${carTitle} son de otro planeta.`
          : `Bonito diseño de ${variant.brand}, cumple bien para el día a día.`,
    },
    {
      author: 'Sofía R.',
      city: 'CDMX',
      stars: Math.min(5, Math.max(2, Math.round((reviewBreakdown.confort + ratingScore) / 4))),
      comment:
        specs.comfort >= 62
          ? 'Interior espectacular, súper cómodo incluso en viajes largos.'
          : 'Enfoque más deportivo que cómodo, pero las miradas en la calle valen la pena.',
    },
    {
      author: 'Diego L.',
      city: 'Buenos Aires',
      stars: Math.min(5, Math.max(1, Math.round((reviewBreakdown.prestaciones + reviewBreakdown.seguridad) / 4))),
      comment:
        specs.brakeWarning
          ? 'Acelera increíble pero toca cuidar la frenada si vas fuerte.'
          : `Los ${specs.powerHp} CV se sienten súper controlables y seguros. 10/10.`,
    },
  ];

  return {
    ratingScore,
    tierLabel,
    demandMultiplier,
    criticsNote,
    reviewBreakdown,
    magazineQuotes,
    ownerReviews,
  };
}

export function createInitialCompany(): CompanyState {
  const starterEngine: EngineDesign = {
    id: 'eng_starter_i4',
    name: 'Nova 2.0 I4',
    layout: 'I4',
    displacementL: 2.0,
    blockMaterialId: 'alu_block',
    aspirationId: 'na',
    valves: 4,
    fuelId: 'gasoline',
    rpmLimit: 6400,
    createdAt: Date.now() - 86400000,
  };

  const starterSportEngine: EngineDesign = {
    id: 'eng_starter_v6',
    name: 'Brava 3.5 V6',
    layout: 'V6',
    displacementL: 3.5,
    blockMaterialId: 'alu_block',
    aspirationId: 'turbo',
    valves: 4,
    fuelId: 'premium_gas',
    rpmLimit: 7100,
    createdAt: Date.now() - 43200000,
  };

  const starterDraft: CarDraft = {
    name: 'VELOX 100',
    classes: ['medio', 'economico'],
    bodyId: 'sedan',
    bodyMaterialId: 'steel',
    airbagId: 'front',
    passiveSafetyId: 'belts',
    engineId: starterEngine.id,
    gearboxTypeId: 'manual',
    gears: 5,
    differentialId: 'open',
    drivetrainId: 'fwd',
    tractionAssistId: 'abs',
    suspensionId: 'normal',
    rearBrakeId: 'disc',
    frontBrakeId: 'vent_disc',
    rearCaliperId: 'sport_2',
    frontCaliperId: 'sport_2',
    rearDiscMm: 250,
    frontDiscMm: 280,
    tireSupplierId: 'bichelin',
    tireTypeId: 'ordinary',
    paintHue: 205,
    paintSat: 48,
    paintLight: 42,
    paintFinishId: 'metallic',
    rimStyleId: 'alloy_5',
    interiorLevelId: 'standard',
    interiorMaterialId: 'cloth',
    seats: 5,
    entertainmentId: 'bt',
    acousticsId: 'hifi',
    interiorFeaturesId: 'ac',
    aeroBalance: 48,
    salePrice: 24500,
  };

  const starterSpecs = computeCarSpecs(starterDraft, starterEngine);

  const starterCar: LaunchedCar = {
    id: 'car_starter_1',
    draft: starterDraft,
    specs: starterSpecs,
    engineName: starterEngine.name,
    launchedYear: 1970,
    launchedMonth: 1,
    onSale: true,
    monthsOnSale: 3,
    unitsSold: 840,
    monthlySales: 260,
    totalRevenue: 840 * (starterDraft.salePrice - starterSpecs.productionCost),
    monthlyRevenue: 260 * (starterDraft.salePrice - starterSpecs.productionCost),
    demandMultiplier: 1.2,
    ratingScore: 7.4,
    criticsNote: 'Un sedán confiable y equilibrado que impulsó tus primeras ventas.',
    reviewBreakdown: { diseno: 7.2, prestaciones: 7.0, confort: 7.6, seguridad: 7.1, valor: 8.1 },
  };

  return {
    name: 'Velox Motors',
    money: INFINITE_MONEY,
    researchPoints: INFINITE_RP,
    followers: 25_000_000,
    reputation: 100,
    year: 1970,
    month: 3, // Abril 1970
    level: 99,
    unlockedResearch: RESEARCH_TREE.map((r) => r.id),
    engines: [starterEngine, starterSportEngine],
    cars: [starterCar],
    salesHistory: [
      { label: 'Dic.', revenue: 1200000, units: 210 },
      { label: 'Ene.', revenue: 1580000, units: 248 },
      { label: 'Feb.', revenue: 1840000, units: 266 },
      { label: 'Mar.', revenue: 2120000, units: 285 },
    ],
    nextModelNumber: 101,
    muted: false,
    triggeredEvents: [],
    activeEventId: null,
  };
}

export function createDefaultDraft(company: CompanyState): CarDraft {
  const defaultEngine = company.engines[0];
  return {
    name: `VELOX ${company.nextModelNumber}`,
    classes: ['medio'],
    bodyId: 'sedan',
    bodyMaterialId: 'steel',
    airbagId: 'front',
    passiveSafetyId: 'belts',
    engineId: defaultEngine ? defaultEngine.id : 'eng_starter_i4',
    gearboxTypeId: 'manual',
    gears: 5,
    differentialId: 'open',
    drivetrainId: 'rwd',
    tractionAssistId: 'abs',
    suspensionId: 'normal',
    rearBrakeId: 'disc',
    frontBrakeId: 'disc',
    rearCaliperId: 'none',
    frontCaliperId: 'sport_2',
    rearDiscMm: 240,
    frontDiscMm: 260,
    tireSupplierId: 'bichelin',
    tireTypeId: 'ordinary',
    paintHue: 20,
    paintSat: 16,
    paintLight: 62,
    paintFinishId: 'metallic',
    rimStyleId: 'alloy_5',
    interiorLevelId: 'standard',
    interiorMaterialId: 'cloth',
    seats: 4,
    entertainmentId: 'bt',
    acousticsId: 'hifi',
    interiorFeaturesId: 'ac',
    aeroBalance: 50,
    salePrice: 28000,
    productionTier: 'media',
    marketingTier: 'local',
  };
}

export function tickCompanyMonth(prev: CompanyState): CompanyState {
  const nextMonth = (prev.month + 1) % 12;
  const nextYear = prev.year + (nextMonth === 0 ? 1 : 0);

  const triggered = prev.triggeredEvents ?? [];
  let activeEventId = prev.activeEventId ?? null;
  let bonusRp = 0;

  // Trigger era historical events as years progress
  const dueEvent = HISTORICAL_EVENTS.find(
    (ev) => nextYear >= ev.year && !triggered.includes(ev.id)
  );
  const nextTriggered = dueEvent ? [...triggered, dueEvent.id] : triggered;
  if (dueEvent) {
    activeEventId = dueEvent.id;
    bonusRp = dueEvent.rpBonus ?? 10;
  }

  const currentEvent = HISTORICAL_EVENTS.find((ev) => ev.id === activeEventId);

  let totalMonthlyRevenue = 0;
  let totalMonthlyUnits = 0;
  let gainedFollowers = 0;
  let repDelta = 0;

  const updatedCars = prev.cars.map((car) => {
    if (!car.onSale) return { ...car, monthlySales: 0, monthlyRevenue: 0 };

    const ageDecay = Math.max(0.28, 1 - car.monthsOnSale * 0.032);
    const classMarket =
      car.draft.classes.reduce((acc, cid) => {
        const cls = CAR_CLASSES.find((c) => c.id === cid);
        const eventMult = currentEvent?.demandMods[cid] ?? 1;
        return acc + (cls?.marketSize ?? 1) * eventMult;
      }, 0) / Math.max(1, car.draft.classes.length);

    const prodMult = PRODUCTION_TIERS[car.draft.productionTier ?? 'media'].volumeMult;
    const followerFactor = 1 + Math.log10(Math.max(1000, prev.followers)) * 0.25;
    const recallPenalty = car.recallActive ? 0.62 : 1;
    const baseUnits = 95 * classMarket * car.demandMultiplier * ageDecay * followerFactor * prodMult * recallPenalty;
    const monthlySales = Math.max(8, Math.round(baseUnits * (0.9 + Math.random() * 0.2)));

    const unitProfit = Math.max(-car.specs.productionCost * 0.5, car.draft.salePrice - car.specs.productionCost);
    const monthlyRevenue = Math.round(monthlySales * unitProfit);

    totalMonthlyRevenue += monthlyRevenue;
    totalMonthlyUnits += monthlySales;
    gainedFollowers += Math.round(monthlySales * (car.ratingScore >= 7 ? 1.8 : 0.8));
    repDelta += car.recallActive ? -0.9 : car.ratingScore >= 7 ? 0.35 : car.ratingScore < 4.8 ? -0.25 : 0.05;

    // Trigger recall campaign if low reliability or weak brakes after hitting market
    let recallActive = car.recallActive;
    let recallCost = car.recallCost;
    let recallReason = car.recallReason;
    if (
      !recallActive &&
      car.monthsOnSale >= 3 &&
      (car.specs.reliability < 60 || car.specs.brakeEfficiency < 54) &&
      Math.random() < 0.08
    ) {
      recallActive = true;
      recallCost = Math.round(140000 + car.unitsSold * 110);
      recallReason =
        car.specs.brakeEfficiency < 54
          ? 'Fallos en la eficiencia de frenado reportados por propietarios.'
          : 'Averías recurrentes de fiabilidad en el motor y transmisión.';
    }

    return {
      ...car,
      monthsOnSale: car.monthsOnSale + 1,
      unitsSold: car.unitsSold + monthlySales,
      monthlySales,
      totalRevenue: car.totalRevenue + monthlyRevenue,
      monthlyRevenue,
      recallActive,
      recallCost,
      recallReason,
    };
  });

  const overhead = 24000 + prev.unlockedResearch.length * 4500;
  const netMoney = Math.max(0, prev.money + totalMonthlyRevenue - overhead);
  const gainedRp = 3 + bonusRp + Math.min(8, Math.floor(updatedCars.filter((c) => c.onSale).length * 1.4));

  const newEntry = {
    label: MONTHS_ES[nextMonth],
    revenue: Math.max(0, totalMonthlyRevenue),
    units: totalMonthlyUnits,
  };

  return {
    ...prev,
    year: nextYear,
    month: nextMonth,
    money: INFINITE_MONEY,
    researchPoints: INFINITE_RP,
    followers: Math.max(prev.followers + gainedFollowers, 25_000_000),
    reputation: 100,
    level: 99,
    unlockedResearch: RESEARCH_TREE.map((r) => r.id),
    cars: updatedCars,
    salesHistory: [...prev.salesHistory.slice(-11), newEntry],
    triggeredEvents: nextTriggered,
    activeEventId,
  };
}
