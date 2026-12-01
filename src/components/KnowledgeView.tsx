import {
  Activity,
  AlertCircle,
  Apple,
  CheckCircle2,
  HeartPulse,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  FOOD_GROUPS,
  type FoodGroup,
  GROUP_TEMPLATES,
  searchHealthyFoods,
} from '../data/healthyFoods';
import type { UserProfile } from '../types';

interface KnowledgeViewProps {
  user?: UserProfile | null;
}

interface HealthAssessmentResult {
  score: number;
  status: 'Healthy' | 'Needs Attention' | 'Checkup Recommended';
  headline: string;
  bmi: number;
  bmiCategory: string;
  bpCategory: string;
  findings: string[];
  recommendations: string[];
  recommendedFoods: Array<{ name: string; reason: string }>;
}

const SYMPTOM_OPTIONS = [
  'None',
  'Fatigue',
  'Fever',
  'Headache',
  'Persistent cough',
  'Chest discomfort / Shortness of breath',
];

function evaluateHealthDetails(params: {
  age: number;
  heightCm: number;
  weightKg: number;
  systolic: number;
  diastolic: number;
  sleepHours: number;
  activityMin: number;
  smoker: boolean;
  symptoms: string[];
}): HealthAssessmentResult {
  const heightM = Math.max(0.5, params.heightCm / 100);
  const bmiRaw = params.weightKg / (heightM * heightM);
  const bmi = Math.round(bmiRaw * 10) / 10;

  let score = 0;
  const findings: string[] = [];
  const recommendations: string[] = [];
  const foodMap = new Map<string, { name: string; reason: string }>();
  const addFood = (name: string, reason: string) => {
    if (!foodMap.has(name)) {
      foodMap.set(name, { name, reason });
    }
  };

  let bmiCategory = 'Healthy Weight';
  if (bmi < 18.5) {
    bmiCategory = 'Underweight';
    score += 12;
    findings.push(`BMI is ${bmi} (Underweight range).`);
    recommendations.push('Include nutrient-dense protein and balanced meals to reach a healthy weight.');
    addFood(
      'Almonds, Walnuts & Moong Dal',
      'Provides calorie-dense healthy fats and easily digested protein to support healthy weight.'
    );
  } else if (bmi <= 24.9) {
    bmiCategory = 'Healthy Weight';
    score += 25;
    findings.push(`BMI is ${bmi} (Healthy weight range: 18.5–24.9).`);
  } else if (bmi <= 29.9) {
    bmiCategory = 'Overweight';
    score += 15;
    findings.push(`BMI is ${bmi} (Overweight range: 25.0–29.9).`);
    recommendations.push('Aim for steady calorie balance, high-fiber whole foods, and daily brisk walking.');
    addFood(
      'Oats, Guava & Chickpeas',
      'High soluble fiber increases fullness and steadies blood sugar between meals.'
    );
  } else {
    bmiCategory = 'Obesity Range';
    score += 7;
    findings.push(`BMI is ${bmi} (Obesity range: 30.0+).`);
    recommendations.push('Consider a clinician-guided nutrition and metabolic wellness plan.');
    addFood(
      'Broccoli, Spinach & Lentils',
      'High-volume, fiber-rich foods support metabolic balance without excess calories.'
    );
  }

  let bpCategory = 'Normal';
  let urgentFlag = false;
  if (params.systolic >= 180 || params.diastolic >= 120) {
    bpCategory = 'Very High (Crisis Range)';
    score += 0;
    urgentFlag = true;
    findings.push(`Blood pressure ${params.systolic}/${params.diastolic} mmHg is critically elevated.`);
    recommendations.push('Seek prompt medical evaluation for very high blood pressure readings.');
  } else if (params.systolic >= 140 || params.diastolic >= 90) {
    bpCategory = 'High (Stage 2)';
    score += 6;
    findings.push(`Blood pressure ${params.systolic}/${params.diastolic} mmHg is in the high range.`);
    recommendations.push('Reduce sodium intake and schedule a doctor visit to review blood pressure.');
    addFood(
      'Spinach, Bananas & Oats',
      'Potassium, magnesium, and whole-grain fiber naturally help manage blood pressure.'
    );
  } else if (params.systolic >= 130 || params.diastolic >= 80) {
    bpCategory = 'Elevated / Stage 1';
    score += 14;
    findings.push(`Blood pressure ${params.systolic}/${params.diastolic} mmHg is mildly elevated.`);
    recommendations.push('Monitor blood pressure weekly, limit salt, and prioritize aerobic exercise.');
    addFood(
      'Beetroot, Spinach & Walnuts',
      'Dietary nitrates and plant omega-3 fats support healthy vascular tone.'
    );
  } else if (params.systolic >= 120 && params.diastolic < 80) {
    bpCategory = 'Slightly Elevated';
    score += 19;
    findings.push(`Blood pressure ${params.systolic}/${params.diastolic} mmHg is slightly elevated.`);
    addFood(
      'Spinach & Potassium-Rich Fruits',
      'Supports healthy blood pressure balance alongside lower salt intake.'
    );
  } else if (params.systolic < 90 || params.diastolic < 60) {
    bpCategory = 'Low Range';
    score += 13;
    findings.push(`Blood pressure ${params.systolic}/${params.diastolic} mmHg is on the lower side.`);
    recommendations.push('Stay well hydrated and consult a clinician if you experience dizziness.');
    addFood(
      'Cucumber, Watermelon & Dates',
      'Supports gentle hydration, natural minerals, and steady blood-sugar support.'
    );
  } else {
    bpCategory = 'Optimal';
    score += 25;
    findings.push(`Blood pressure ${params.systolic}/${params.diastolic} mmHg is in the optimal range.`);
  }

  if (params.sleepHours >= 7 && params.sleepHours <= 9) {
    score += 20;
    findings.push(`Sleep duration (${params.sleepHours} hrs/night) meets adult recovery guidelines.`);
  } else if (params.sleepHours >= 6 && params.sleepHours < 7) {
    score += 12;
    findings.push(`Sleep duration (${params.sleepHours} hrs/night) is slightly below the 7–9 hr target.`);
    recommendations.push('Aim for 7–8 hours of sleep with a consistent bedtime.');
    addFood(
      'Kiwi, Almonds & Pumpkin Seeds',
      'Provides magnesium and sleep-supportive nutrients for better evening rest.'
    );
  } else {
    score += 6;
    findings.push(`Sleep duration (${params.sleepHours} hrs/night) is outside the ideal 7–9 hr range.`);
    recommendations.push('Improve sleep hygiene by limiting late screens and keeping a fixed sleep window.');
    addFood(
      'Kiwi, Almonds & Pumpkin Seeds',
      'Gentle evening picks with magnesium and natural sleep-supporting compounds.'
    );
  }

  if (params.activityMin >= 30) {
    score += 15;
    findings.push(`Daily activity (${params.activityMin} min/day) supports cardiovascular health.`);
  } else if (params.activityMin >= 15) {
    score += 10;
    findings.push(`Daily activity (${params.activityMin} min/day) is moderate.`);
    recommendations.push('Gradually increase daily movement toward 30 minutes per day.');
  } else {
    score += 4;
    findings.push(`Daily activity (${params.activityMin} min/day) is below recommended levels.`);
    recommendations.push('Add a 15–30 minute brisk walk or post-meal movement routine.');
    addFood(
      'Bananas & Sweet Potatoes',
      'Clean complex carbohydrates for sustained walking and daily movement energy.'
    );
  }

  const activeSymptoms = params.symptoms.filter((s) => s !== 'None');
  if (activeSymptoms.includes('Chest discomfort / Shortness of breath')) {
    urgentFlag = true;
  }

  if (activeSymptoms.length === 0 && !params.smoker) {
    score += 15;
    findings.push('No current symptoms or smoking risk reported.');
  } else {
    let lifestylePts = 15;
    if (params.smoker) {
      lifestylePts -= 8;
      findings.push('Smoking increases long-term cardiovascular and respiratory risk.');
      recommendations.push('Speak with a healthcare provider about smoking cessation support.');
      addFood(
        'Amla, Oranges & Bell Peppers',
        'Extra vitamin C and antioxidants help counter oxidative stress.'
      );
    }
    if (activeSymptoms.length > 0) {
      lifestylePts -= Math.min(12, activeSymptoms.length * 5);
      findings.push(`Reported symptoms: ${activeSymptoms.join(', ')}.`);
      recommendations.push(
        'Track your symptoms closely and consult a doctor if they persist or worsen.'
      );
      if (
        activeSymptoms.includes('Fever') ||
        activeSymptoms.includes('Persistent cough') ||
        activeSymptoms.includes('Fatigue')
      ) {
        addFood(
          'Ginger, Citrus Fruits & Moong Dal',
          'Easy-to-digest protein, vitamin C, and warm spices support recovery.'
        );
      }
    }
    score += Math.max(0, lifestylePts);
  }

  if (params.age >= 45 && score < 85) {
    recommendations.push('Keep up with annual preventive screenings (blood pressure, glucose, lipids).');
  }

  if (foodMap.size < 3) {
    addFood(
      'Spinach, Berries & Almonds',
      'A balanced foundation of fiber, antioxidants, and healthy fats.'
    );
    addFood(
      'Moong Dal, Oats & Millets',
      'Supports sustained daily energy, heart health, and steady blood sugar.'
    );
  }

  const finalScore = Math.max(0, Math.min(100, Math.round(score)));
  let status: HealthAssessmentResult['status'] = 'Healthy';
  let headline = 'Overall indicators look healthy and well-balanced.';

  if (urgentFlag || finalScore < 55) {
    status = 'Checkup Recommended';
    headline = urgentFlag
      ? 'Important symptoms or elevated readings detected — medical checkup recommended.'
      : 'Several health indicators need attention — consider scheduling a routine medical checkup.';
  } else if (finalScore < 80 || activeSymptoms.length > 0) {
    status = 'Needs Attention';
    headline = 'Generally fair, with a few lifestyle or health areas you can improve.';
  }

  if (recommendations.length === 0) {
    recommendations.push('Maintain your current balanced sleep, physical activity, and whole-food habits.');
  }

  return {
    score: finalScore,
    status,
    headline,
    bmi,
    bmiCategory,
    bpCategory,
    findings,
    recommendations,
    recommendedFoods: Array.from(foodMap.values()).slice(0, 4),
  };
}

function toTitleCase(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function KnowledgeView({ user }: KnowledgeViewProps) {
  const [foodQuery, setFoodQuery] = useState('');
  const [foodGroup, setFoodGroup] = useState<'All' | FoodGroup>('All');
  const [fallbackGroup, setFallbackGroup] = useState<FoodGroup>('Fruits');

  // Personal Health Check state
  const [age, setAge] = useState(() => (user?.age ? String(user.age) : '28'));
  const [heightCm, setHeightCm] = useState('170');
  const [weightKg, setWeightKg] = useState('68');
  const [systolic, setSystolic] = useState('118');
  const [diastolic, setDiastolic] = useState('78');
  const [sleepHours, setSleepHours] = useState('7.5');
  const [activityMin, setActivityMin] = useState('30');
  const [smoker, setSmoker] = useState(false);
  const [symptoms, setSymptoms] = useState<string[]>(['None']);
  const [assessment, setAssessment] = useState<HealthAssessmentResult | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const searchResult = useMemo(
    () => searchHealthyFoods(foodQuery, foodGroup),
    [foodQuery, foodGroup]
  );

  const effectiveFallbackGroup: FoodGroup =
    searchResult.detectedGroup ?? (foodGroup !== 'All' ? foodGroup : fallbackGroup);

  const customFoodItem = useMemo(() => {
    const trimmed = foodQuery.trim();
    if (!trimmed || searchResult.matches.length > 0) return null;
    const displayName = toTitleCase(trimmed);
    const tpl = GROUP_TEMPLATES[effectiveFallbackGroup];
    return {
      id: `custom-${trimmed.toLowerCase()}`,
      name: displayName,
      group: effectiveFallbackGroup,
      serving: tpl.serving,
      nutrients: tpl.nutrients,
      benefits: tpl.benefits(displayName),
      whoCanTake: tpl.whoCanTake(displayName),
      whoCannotTake: tpl.whoCannotTake(displayName),
      howToEnjoy: tpl.howToEnjoy(displayName),
    };
  }, [foodQuery, searchResult.matches.length, effectiveFallbackGroup]);

  const toggleSymptom = (sym: string) => {
    if (sym === 'None') {
      setSymptoms(['None']);
      return;
    }
    setSymptoms((prev) => {
      const withoutNone = prev.filter((s) => s !== 'None');
      if (withoutNone.includes(sym)) {
        const next = withoutNone.filter((s) => s !== sym);
        return next.length > 0 ? next : ['None'];
      }
      return [...withoutNone, sym];
    });
  };

  const handleAssessHealth = (e: React.FormEvent) => {
    e.preventDefault();
    const ageNum = Number(age);
    const heightNum = Number(heightCm);
    const weightNum = Number(weightKg);
    const sysNum = Number(systolic);
    const diaNum = Number(diastolic);
    const sleepNum = Number(sleepHours);
    const actNum = Number(activityMin);

    if (
      !Number.isFinite(ageNum) ||
      ageNum < 1 ||
      ageNum > 120 ||
      !Number.isFinite(heightNum) ||
      heightNum < 60 ||
      heightNum > 250 ||
      !Number.isFinite(weightNum) ||
      weightNum < 15 ||
      weightNum > 300 ||
      !Number.isFinite(sysNum) ||
      sysNum < 60 ||
      sysNum > 260 ||
      !Number.isFinite(diaNum) ||
      diaNum < 35 ||
      diaNum > 160 ||
      !Number.isFinite(sleepNum) ||
      sleepNum < 0 ||
      sleepNum > 24 ||
      !Number.isFinite(actNum) ||
      actNum < 0 ||
      actNum > 480
    ) {
      setFormError('Please enter valid realistic values for age, height, weight, BP, sleep, and activity.');
      return;
    }

    setFormError(null);
    setAssessment(
      evaluateHealthDetails({
        age: ageNum,
        heightCm: heightNum,
        weightKg: weightNum,
        systolic: sysNum,
        diastolic: diaNum,
        sleepHours: sleepNum,
        activityMin: actNum,
        smoker,
        symptoms,
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Interactive Personal Health Status Estimator */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div className="flex items-start gap-3">
            <span className="h-9 w-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 mt-0.5">
              <HeartPulse className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-lg font-semibold text-slate-900">
                Personal Health Status Check
              </h1>
              <p className="text-sm text-slate-500">
                Enter your health details to estimate your current wellness status and get tailored healthy food suggestions.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleAssessHealth} className="space-y-4">
          {formError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Age (yrs)</label>
              <input
                type="number"
                min={1}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-sm tabular-nums focus:outline-none focus:bg-white focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Height (cm)</label>
              <input
                type="number"
                min={60}
                max={250}
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-sm tabular-nums focus:outline-none focus:bg-white focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Weight (kg)</label>
              <input
                type="number"
                min={15}
                max={300}
                step="0.5"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-sm tabular-nums focus:outline-none focus:bg-white focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">BP Systolic</label>
              <input
                type="number"
                min={60}
                max={260}
                value={systolic}
                onChange={(e) => setSystolic(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-sm tabular-nums focus:outline-none focus:bg-white focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">BP Diastolic</label>
              <input
                type="number"
                min={35}
                max={160}
                value={diastolic}
                onChange={(e) => setDiastolic(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-sm tabular-nums focus:outline-none focus:bg-white focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Sleep (hrs)</label>
              <input
                type="number"
                min={0}
                max={24}
                step="0.5"
                value={sleepHours}
                onChange={(e) => setSleepHours(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-sm tabular-nums focus:outline-none focus:bg-white focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Exercise (min/d)</label>
              <input
                type="number"
                min={0}
                max={480}
                value={activityMin}
                onChange={(e) => setActivityMin(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-sm tabular-nums focus:outline-none focus:bg-white focus:border-teal-600"
              />
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-600">Current Symptoms &amp; Lifestyle</p>
              <div className="flex flex-wrap items-center gap-2">
                {SYMPTOM_OPTIONS.map((sym) => {
                  const active = symptoms.includes(sym);
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => toggleSymptom(sym)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                        active
                          ? 'border-teal-600 bg-teal-50 text-teal-800'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {sym}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setSmoker((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    smoker
                      ? 'border-amber-500 bg-amber-50 text-amber-900'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {smoker ? 'Smoking: Yes' : 'Smoking: No'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0 self-start md:self-end"
            >
              <Activity className="h-4 w-4" />
              <span>Check Health Status</span>
            </button>
          </div>
        </form>

        {assessment && (
          <div
            className={`rounded-xl border p-5 space-y-4 ${
              assessment.status === 'Healthy'
                ? 'bg-emerald-50/70 border-emerald-200'
                : assessment.status === 'Needs Attention'
                  ? 'bg-amber-50/70 border-amber-200'
                  : 'bg-red-50/70 border-red-200'
            }`}
          >
            <div className="flex items-start gap-3">
              {assessment.status === 'Healthy' ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle
                  className={`h-5 w-5 shrink-0 mt-0.5 ${
                    assessment.status === 'Needs Attention' ? 'text-amber-700' : 'text-red-700'
                  }`}
                />
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-bold text-slate-900">
                    Estimated Status: {assessment.status}
                  </span>
                  <span className="text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-sm font-semibold text-slate-800 tabular-nums">
                    Score {assessment.score}/100
                  </span>
                </div>
                <p className="text-sm text-slate-700 mt-0.5">{assessment.headline}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm text-slate-800 pt-3 border-t border-slate-200/70">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-600">
                  Key Observations (BMI {assessment.bmi} · {assessment.bpCategory} BP)
                </p>
                <ul className="space-y-1">
                  {assessment.findings.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-slate-500 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-600">Suggested Next Steps</p>
                <ul className="space-y-1">
                  {assessment.recommendations.map((rec) => (
                    <li key={rec} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-teal-600 shrink-0" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-600">Recommended Healthy Foods</p>
                <ul className="space-y-1.5">
                  {assessment.recommendedFoods.map((food) => (
                    <li key={food.name} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0" />
                      <span>
                        <strong className="font-semibold text-slate-900">{food.name}:</strong>{' '}
                        {food.reason}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Healthy Foods Explorer: Fruits, Vegetables, Nuts, Pulses, Whole Grains */}
      <section className="space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                <Apple className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Healthy Foods &amp; Nutrition Finder
                </h2>
                <p className="text-sm text-slate-500">
                  Search any fruit, vegetable, nut, pulse, or whole grain to see health benefits, who can take it, and who should avoid or limit it.
                </p>
              </div>
            </div>

            <div className="relative w-full lg:w-96">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={foodQuery}
                onChange={(e) => setFoodQuery(e.target.value)}
                placeholder="Search fruit, vegetable, nut, pulse, or grain..."
                aria-label="Search healthy foods"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {FOOD_GROUPS.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setFoodGroup(grp)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  foodGroup === grp
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Food Lookup Card when user types a food not listed verbatim */}
        {customFoodItem ? (
          <div className="space-y-4">
            <div className="bg-white border border-teal-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-teal-700">{customFoodItem.group}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-500">Suggested: {customFoodItem.serving}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mt-1">
                    {customFoodItem.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-1">
                    Key Nutrients: {customFoodItem.nutrients.join(' · ')}
                  </p>
                </div>

                {!searchResult.detectedGroup && foodGroup === 'All' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-slate-500 mr-1">Food type:</span>
                    {FOOD_GROUPS.filter((g): g is FoodGroup => g !== 'All').map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setFallbackGroup(g)}
                        className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors ${
                          effectiveFallbackGroup === g
                            ? 'border-teal-600 bg-teal-50 text-teal-800'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-500">Health Benefits</p>
                <p className="text-sm text-slate-800 leading-relaxed">{customFoodItem.benefits}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                    <span>Who Can Take</span>
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
                    {customFoodItem.whoCanTake}
                  </p>
                </div>

                <div className="rounded-lg bg-amber-50/70 border border-amber-200 p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                    <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0" />
                    <span>Who Cannot Take / Limit</span>
                  </div>
                  <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                    {customFoodItem.whoCannotTake}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                <p>
                  <span className="font-semibold text-slate-800">How to enjoy: </span>
                  {customFoodItem.howToEnjoy}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFoodQuery('');
                    setFoodGroup('All');
                  }}
                  className="font-medium text-teal-700 hover:underline shrink-0"
                >
                  Clear Search
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {searchResult.matches.map((food) => (
              <article
                key={food.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <span className="font-semibold text-teal-700">{food.group}</span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-500">Serving: {food.serving}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 mt-1">
                      {food.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      Key Nutrients: {food.nutrients.join(' · ')}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-500">Benefits</p>
                    <p className="text-sm text-slate-700 leading-relaxed">{food.benefits}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                        <span>Who Can Take</span>
                      </div>
                      <p className="text-xs text-emerald-950 leading-relaxed">{food.whoCanTake}</p>
                    </div>

                    <div className="rounded-lg bg-amber-50/70 border border-amber-200 p-3 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                        <span>Who Cannot Take / Limit</span>
                      </div>
                      <p className="text-xs text-amber-950 leading-relaxed">{food.whoCannotTake}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-800">How to enjoy: </span>
                  {food.howToEnjoy}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
