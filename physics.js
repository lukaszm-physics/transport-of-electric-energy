// Enfas växelström i stationärt tillstånd. Alla spänningar och strömmar
// är effektivvärden. Effektfaktor 1 och rent resistiv ledning.
// Varje anrop beskriver ett driftfall med konstant medeleffekt under tiden t.

function currentA(powerW, voltageV) {
  return powerW / voltageV;
}

function heatingPowerW(currentA, resistanceOhm) {
  // R omfattar både fram- och återledningen.
  return currentA ** 2 * resistanceOhm;
}

function energyJ(powerW, durationS) {
  return powerW * durationS;
}

/**
 * villagePowerW: byns sammanlagda effektbehov (W).
 * receivingVoltageV: nominell spänning vid transformatorns primärsida (V).
 * householdVoltageV: nominell spänning på sekundärsidan (V).
 * resistanceOhm: ledningens totala resistans (Ω).
 * durationS: tidsintervall (s).
 */
export function calculateTransmission({
  villagePowerW, receivingVoltageV, householdVoltageV, resistanceOhm, durationS,
  fixedSourceV = null
}) {
  const inputs = { villagePowerW, receivingVoltageV, householdVoltageV, resistanceOhm, durationS };
  for (const [name, value] of Object.entries(inputs)) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(name);
  }
  if (householdVoltageV === 0 || receivingVoltageV < householdVoltageV) {
    throw new RangeError('receivingVoltageV >= householdVoltageV > 0');
  }

  // Omsättningen bestäms av märkspänningarna och ändras inte med lasten.
  const turnsRatio = receivingVoltageV / householdVoltageV;
  if (fixedSourceV !== null) {
    // Konstant effektlast: U₁ = Uₖ − RP/U₁. Välj högspänningslösningen
    // som går mot Uₖ när lasten går mot noll.
    const discriminant = fixedSourceV ** 2 - 4 * resistanceOhm * villagePowerW;
    if (!Number.isFinite(fixedSourceV) || fixedSourceV <= 0 || discriminant < 0) {
      throw new RangeError('fixedSourceV');
    }
    receivingVoltageV = (fixedSourceV + Math.sqrt(discriminant)) / 2;
    householdVoltageV = receivingVoltageV / turnsRatio;
  }
  const lineCurrentA = currentA(villagePowerW, receivingVoltageV);
  const secondaryCurrentA = currentA(villagePowerW, householdVoltageV);

  // Kirchhoffs spänningslag gäller i båda driftlägena.
  const voltageDropV = lineCurrentA * resistanceOhm;
  // I schemat antas fram- och återledningen ha samma resistans.
  const conductorDropV = voltageDropV / 2;
  const sourceVoltageV = receivingVoltageV + voltageDropV;
  const lossPowerW = heatingPowerW(lineCurrentA, resistanceOhm);
  const sourcePowerW = villagePowerW + lossPowerW;

  return {
    ...inputs, receivingVoltageV, householdVoltageV, turnsRatio, lineCurrentA, secondaryCurrentA,
    conductorResistanceOhm: resistanceOhm / 2,
    voltageDropV, conductorDropV, sourceVoltageV, lossPowerW, sourcePowerW,
    villageEnergyJ: energyJ(villagePowerW, durationS),
    lossEnergyJ: energyJ(lossPowerW, durationS),
    sourceEnergyJ: energyJ(sourcePowerW, durationS),
    // Andel mellan 0 och 1. Vid noll tillförd effekt är kvoten odefinierad.
    efficiency: sourcePowerW === 0 ? null : villagePowerW / sourcePowerW
  };
}

// Resistivitet vid 20 °C i Ω·m. Källa: HyperPhysics, Table of Resistivity.
const resistivity = new Map([['aluminium', 2.65e-8], ['copper', 1.72e-8]]);

export function lineResistance({distanceM, areaM2, material}) {
  if (!resistivity.has(material) || !Number.isFinite(distanceM) || distanceM < 0 ||
      !Number.isFinite(areaM2) || areaM2 <= 0) throw new RangeError('lineResistance');
  // Två lika långa ledare, vardera med arean A i m².
  return resistivity.get(material) * 2 * distanceM / areaM2;
}
