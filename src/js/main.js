// Alert, Button, Carousel, Collapse, Dropdown, Modal, Offcanvas, Popover, ScrollSpy, Tab, Toast, Tooltip }
// import { } from 'bootstrap';

const outputs = ['calories', 'protein', 'carbs', 'sugar', 'fibre', 'fats', 'saturated', 'omega'];

// Write results as text (never HTML); missing keys clear their cell
function show(results) {
  outputs.forEach((name) => {
    document.querySelector(`.${name}`).textContent = results[name] ?? '';
  });
}

// Number from an <input>, or null if empty or outside its min/max/step
function numberFrom(id) {
  const input = document.querySelector(`#${id}`);
  return input.value === '' || !input.checkValidity() ? null : Number(input.value);
}

function nutrition() {
  const
    age = numberFrom('age'),
    height = numberFrom('height'),
    weight = numberFrom('weight'),
    manualCalories = numberFrom('manualCalories'),
    refeedInput = document.querySelector('#refeed');

  // Blank results until the required fields are filled in with sensible values;
  // refeeds are capped at 6 so there's always at least one deficit day to divide by
  if (age === null || height === null || weight === null ||
      !document.querySelector('#manualCalories').checkValidity() || !refeedInput.checkValidity()) {
    show({});
    return;
  }

  const
    sex = document.querySelector('#sex').value,
    activity = Number(document.querySelector('#activity').value),

    bmr = Math.round(
      (10 * weight) + (6.25 * height) - (5 * age) + ((sex == 'man') ? +5 : -161)),

    tdee = Math.round(
      manualCalories > 0 ? manualCalories :
      bmr * activity),

    caloriesPerPercent = 7700 * (weight * 0.01),
    caloriesGain = Math.round((caloriesPerPercent / 30) + tdee),
    physique = document.querySelector('#physique').value,
    caloriesWeeklyTdee = tdee * 7,

    lossPercent =
      physique == 'shredded' ? 0.25 :
      physique == 'chubby' ? 0.7 :
      0.5,

    lossPercentCalories = caloriesPerPercent * lossPercent,

    refeedDays =
      refeedInput.value !== '' ? Number(refeedInput.value) :
      physique == 'shredded' ? 3 :
      physique == 'lean' ? 2 :
      1,

    caloriesLoss = Math.round((caloriesWeeklyTdee - (lossPercentCalories + (refeedDays * tdee))) / (7 - refeedDays)),

    goal = document.querySelector('#goal').value,

    totalCalories = 
      goal == "losefat" ? `${refeedDays} x ${tdee} kcals, ${7 - refeedDays} x ${caloriesLoss} kcals (${lossPercent}% weekly weight loss)` : 
      goal == "maintain" ? `${tdee} kcals` : 
      `${caloriesGain} kcals (1% monthly weight gain)`,

    totalProtein = Math.round(
      goal == "losefat" ? 
        physique == "shredded" ? weight * 2.6 : 
        physique == "lean" ? weight * 2.3 : weight * 2.2 : 
        physique == "chubby" ? weight * 2 : 
      weight * 2.2),

    totalFats = Math.round(
      goal == "losefat" ? (caloriesLoss * 0.25) / 9 : 
      goal == "maintain" ? (tdee * 0.25) / 9 : 
      (caloriesGain * 0.25) / 9),

    totalCarbs = 
      goal == "losefat" ? `${refeedDays} x ${Math.round((tdee - ((totalProtein * 4) + (totalFats * 9))) / 4)}g, ${(7 - refeedDays)} x ${Math.round((caloriesLoss - ((totalProtein * 4) + (totalFats * 9))) / 4)}g` : 
      goal == "maintain" ? `${Math.round((tdee - ((totalProtein * 4) + (totalFats * 9))) / 4)}g` : 
      `${Math.round((caloriesGain - ((totalProtein * 4) + (totalFats * 9))) / 4)}g`,

    totalSugar = Math.round(
      goal == "losefat" ? (caloriesLoss * 0.1) / 4 : 
      goal == "maintain" ? (tdee * 0.1) / 4 : 
      (caloriesGain * 0.1) / 4),

    totalFibre = Math.round(
      goal == "losefat" ? (caloriesLoss / 1000) * 14 : 
      goal == "maintain" ? (tdee / 1000) * 14 : 
      (caloriesGain / 1000) * 14),

    totalSaturatedFats = Math.round(
      goal == "losefat" ? (caloriesLoss * 0.1) / 9 : 
      goal == "maintain" ? (tdee * 0.1) / 9 : 
      (caloriesGain * 0.1) / 9);

  show({
    calories: totalCalories,
    protein: `${totalProtein}g`,
    carbs: totalCarbs,
    sugar: `${totalSugar}g`,
    fibre: `${totalFibre}g`,
    fats: `${totalFats}g`,
    saturated: `${totalSaturatedFats}g`,
    omega: '1-2g (DHA+EPA)'
  });
}

document.querySelectorAll(['select', 'input']).forEach((trigger) => trigger.addEventListener('change', () => nutrition()));
