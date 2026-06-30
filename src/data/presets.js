// Ready-made household timer presets.
// Each preset: { id, title, category, durationSeconds, accent, description }

export const CATEGORIES = ['Cooking', 'Laundry', 'Cleaning', 'Rest'];

export const PRESETS = [
  // Cooking
  {
    id: 'preset_tea',
    title: 'Tea',
    category: 'Cooking',
    durationSeconds: 3 * 60,
    accent: 'coral',
    description: 'Steep a calm cup of tea.',
  },
  {
    id: 'preset_soft_eggs',
    title: 'Soft Eggs',
    category: 'Cooking',
    durationSeconds: 6 * 60,
    accent: 'coral',
    description: 'Soft-boiled, just right.',
  },
  {
    id: 'preset_pasta',
    title: 'Pasta',
    category: 'Cooking',
    durationSeconds: 10 * 60,
    accent: 'coral',
    description: 'Al dente pasta timer.',
  },
  {
    id: 'preset_oven_check',
    title: 'Oven Check',
    category: 'Cooking',
    durationSeconds: 20 * 60,
    accent: 'coral',
    description: 'Check on the oven.',
  },

  // Laundry
  {
    id: 'preset_quick_wash',
    title: 'Quick Wash',
    category: 'Laundry',
    durationSeconds: 30 * 60,
    accent: 'teal',
    description: 'Short laundry cycle.',
  },
  {
    id: 'preset_standard_wash',
    title: 'Standard Wash',
    category: 'Laundry',
    durationSeconds: 60 * 60,
    accent: 'teal',
    description: 'Full laundry cycle.',
  },
  {
    id: 'preset_dryer_check',
    title: 'Dryer Check',
    category: 'Laundry',
    durationSeconds: 45 * 60,
    accent: 'teal',
    description: 'Check the dryer.',
  },

  // Cleaning
  {
    id: 'preset_quick_tidy',
    title: 'Quick Tidy',
    category: 'Cleaning',
    durationSeconds: 10 * 60,
    accent: 'butter',
    description: 'A quick room reset.',
  },
  {
    id: 'preset_surface_clean',
    title: 'Surface Clean',
    category: 'Cleaning',
    durationSeconds: 15 * 60,
    accent: 'butter',
    description: 'Wipe down surfaces.',
  },
  {
    id: 'preset_deep_focus_clean',
    title: 'Deep Focus Clean',
    category: 'Cleaning',
    durationSeconds: 25 * 60,
    accent: 'butter',
    description: 'Focused deep clean.',
  },

  // Rest
  {
    id: 'preset_short_break',
    title: 'Short Break',
    category: 'Rest',
    durationSeconds: 5 * 60,
    accent: 'blueGray',
    description: 'A short, calm break.',
  },
  {
    id: 'preset_calm_pause',
    title: 'Calm Pause',
    category: 'Rest',
    durationSeconds: 10 * 60,
    accent: 'blueGray',
    description: 'Pause and breathe.',
  },
  {
    id: 'preset_power_rest',
    title: 'Power Rest',
    category: 'Rest',
    durationSeconds: 20 * 60,
    accent: 'blueGray',
    description: 'A restful recharge.',
  },
];

export function getPresetsByCategory(category) {
  return PRESETS.filter((p) => p.category === category);
}
