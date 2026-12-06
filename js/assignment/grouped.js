/* ==========================================================================
   Grouped bar chart: employment rate 2020 / 2022 / 2025  (D3 v3)
   Needs: d3.v3, `employmentRateByCountry`, `ChartPalette`, `ChartStage`,
   `createTooltip`, and `createChartOverlay` loaded before this file.
   ========================================================================== */
(function () {
  "use strict";

  var YEARS = ["2020", "2022", "2025"];
  var YEAR_COLORS = ChartPalette.groupedYears;
  var RANK_YEAR = "2025";
  var N = ChartStage.rows;

  var EMBEDDED = { "Afghanistan": { "2020": 36.71, "2021": 35.8, "2022": 32.333, "2023": 32.323, "2024": 32.408, "2025": 32.457 }, "Albania": { "2020": 52.458, "2021": 52.836, "2022": 55.457, "2023": 57.066, "2024": 57.164, "2025": 57.242 }, "Algeria": { "2020": 32.686, "2021": 33.177, "2022": 36.62, "2023": 36.673, "2024": 36.363, "2025": 36.039 }, "Angola": { "2020": 61.078, "2021": 64.306, "2022": 64.619, "2023": 64.369, "2024": 64.383, "2025": 64.236 }, "Argentina": { "2020": 49.602, "2021": 55.085, "2022": 57.3, "2023": 58.463, "2024": 57.439, "2025": 57.489 }, "Armenia": { "2020": 50.125, "2021": 52.364, "2022": 50.905, "2023": 52.546, "2024": 52.485, "2025": 51.744 }, "Australia": { "2020": 60.87, "2021": 62.825, "2022": 64.396, "2023": 64.565, "2024": 64.089, "2025": 63.816 }, "Austria": { "2020": 57.224, "2021": 56.715, "2022": 57.843, "2023": 57.649, "2024": 57.361, "2025": 56.767 }, "Azerbaijan": { "2020": 62.356, "2021": 59.853, "2022": 61.116, "2023": 60.716, "2024": 60.292, "2025": 59.834 }, "Bahamas": { "2020": 59.901, "2021": 61.941, "2022": 67.291, "2023": 67.722, "2024": 67.303, "2025": 66.983 }, "Bahrain": { "2020": 68.004, "2021": 67.873, "2022": 69.395, "2023": 69.958, "2024": 69.804, "2025": 69.652 }, "Bangladesh": { "2020": 56.459, "2021": 57.751, "2022": 59.031, "2023": 58.845, "2024": 56.762, "2025": 56.574 }, "Barbados": { "2020": 56.424, "2021": 55.515, "2022": 60.601, "2023": 60.766, "2024": 60.786, "2025": 60.465 }, "Belarus": { "2020": 61.437, "2021": 61.524, "2022": 61.754, "2023": 61.372, "2024": 61.069, "2025": 60.626 }, "Belgium": { "2020": 50.422, "2021": 50.671, "2022": 51.536, "2023": 51.39, "2024": 51.429, "2025": 51.068 }, "Belize": { "2020": 48.795, "2021": 54.142, "2022": 53.257, "2023": 52.85, "2024": 51.905, "2025": 53.866 }, "Benin": { "2020": 73.645, "2021": 74.681, "2022": 74.995, "2023": 75.023, "2024": 75.022, "2025": 75.143 }, "Bhutan": { "2020": 64.415, "2021": 65.776, "2022": 59.342, "2023": 62.962, "2024": 62.77, "2025": 62.729 }, "Bolivia": { "2020": 66.553, "2021": 73.831, "2022": 75.487, "2023": 76.01, "2024": 75.766, "2025": 76.294 }, "Bosnia and Herzegovina": { "2020": 39.936, "2021": 40.608, "2022": 42.656, "2023": 44.155, "2024": 43.977, "2025": 43.584 }, "Botswana": { "2020": 48.415, "2021": 49.208, "2022": 49.361, "2023": 52.313, "2024": 52.243, "2025": 51.958 }, "Brazil": { "2020": 52.195, "2021": 54.238, "2022": 57.663, "2023": 57.915, "2024": 59.031, "2025": 59.37 }, "Brunei": { "2020": 59.215, "2021": 60.761, "2022": 60.756, "2023": 61.305, "2024": 61.167, "2025": 60.846 }, "Bulgaria": { "2020": 53.063, "2021": 52.53, "2022": 54.382, "2023": 54.438, "2024": 53.911, "2025": 54.131 }, "Burkina Faso": { "2020": 71.738, "2021": 70.646, "2022": 69.567, "2023": 68.631, "2024": 67.651, "2025": 67.57 }, "Burundi": { "2020": 77.737, "2021": 78.21, "2022": 78.385, "2023": 78.082, "2024": 77.774, "2025": 77.533 }, "Cambodia": { "2020": 82.097, "2021": 79.195, "2022": 82.137, "2023": 82.137, "2024": 82.165, "2025": 82.175 }, "Cameroon": { "2020": 63.358, "2021": 62.718, "2022": 63.185, "2023": 63.188, "2024": 63.168, "2025": 62.823 }, "Canada": { "2020": 57.907, "2021": 60.288, "2022": 61.802, "2023": 61.822, "2024": 60.627, "2025": 60.061 }, "Cape Verde": { "2020": 45.581, "2021": 46.636, "2022": 50.197, "2023": 50.335, "2024": 50.256, "2025": 50.217 }, "Central African Republic": { "2020": 67.986, "2021": 67.76, "2022": 68.81, "2023": 68.886, "2024": 68.83, "2025": 68.802 }, "Chad": { "2020": 58.368, "2021": 58.432, "2022": 59.14, "2023": 59.07, "2024": 58.968, "2025": 58.812 }, "Channel Islands": { "2020": 53.719, "2021": 53.978, "2022": 54.309, "2023": 53.7, "2024": 53.307, "2025": 52.88 }, "Chile": { "2020": 50.196, "2021": 52.211, "2022": 55.177, "2023": 55.976, "2024": 56.864, "2025": 56.713 }, "China": { "2020": 62.435, "2021": 64.056, "2022": 62.523, "2023": 62.756, "2024": 61.931, "2025": 61.572 }, "Colombia": { "2020": 53.279, "2021": 55.389, "2022": 56.498, "2023": 57.623, "2024": 57.418, "2025": 58.142 }, "Comoros": { "2020": 51.082, "2021": 52.77, "2022": 53.317, "2023": 53.298, "2024": 53.275, "2025": 53.642 }, "Congo": { "2020": 50.469, "2021": 51.124, "2022": 54.267, "2023": 54.373, "2024": 54.349, "2025": 54.344 }, "Costa Rica": { "2020": 50.666, "2021": 52.416, "2022": 54.527, "2023": 52.1, "2024": 53.686, "2025": 53.713 }, "Cote d'Ivoire": { "2020": 63.214, "2021": 64.496, "2022": 65.598, "2023": 65.61, "2024": 65.583, "2025": 65.532 }, "Croatia": { "2020": 47.204, "2021": 48.145, "2022": 48.931, "2023": 49.058, "2024": 49.739, "2025": 49.535 }, "Cuba": { "2020": 51.379, "2021": 51.673, "2022": 52.687, "2023": 52.245, "2024": 51.711, "2025": 51.335 }, "Cyprus": { "2020": 60.636, "2021": 61.482, "2022": 63.021, "2023": 63.98, "2024": 63.897, "2025": 63.664 }, "Czechia": { "2020": 57.944, "2021": 57.784, "2022": 58.533, "2023": 58.875, "2024": 59.048, "2025": 58.637 }, "Democratic Republic of Congo": { "2020": 60.043, "2021": 60.257, "2022": 61.441, "2023": 61.519, "2024": 61.564, "2025": 61.454 }, "Denmark": { "2020": 58.637, "2021": 59.493, "2022": 60.688, "2023": 60.505, "2024": 61.56, "2025": 61.345 }, "Djibouti": { "2020": 22.821, "2021": 23.003, "2022": 23.437, "2023": 23.49, "2024": 23.509, "2025": 23.486 }, "Dominican Republic": { "2020": 56.667, "2021": 58.309, "2022": 59.744, "2023": 60.711, "2024": 61.214, "2025": 61.537 }, "East Asia and Pacific (WB)": { "2020": 62.7098, "2021": 63.4763, "2022": 63.1468, "2023": 63.4271, "2024": 62.9133, "2025": 62.6833 }, "East Timor": { "2020": 64.07, "2021": 64.914, "2022": 65.537, "2023": 65.562, "2024": 65.746, "2025": 65.913 }, "Ecuador": { "2020": 56.361, "2021": 62.728, "2022": 63.388, "2023": 62.225, "2024": 62.311, "2025": 62.364 }, "Egypt": { "2020": 38.297, "2021": 39.788, "2022": 40.033, "2023": 41.653, "2024": 41.556, "2025": 41.546 }, "El Salvador": { "2020": 53.689, "2021": 56.612, "2022": 58.279, "2023": 59.718, "2024": 59.899, "2025": 60.056 }, "Equatorial Guinea": { "2020": 52.085, "2021": 52.589, "2022": 56.036, "2023": 56.117, "2024": 55.856, "2025": 55.469 }, "Eritrea": { "2020": 72.568, "2021": 72.892, "2022": 73.623, "2023": 73.718, "2024": 73.679, "2025": 73.664 }, "Estonia": { "2020": 58.654, "2021": 59.283, "2022": 61.486, "2023": 61.42, "2024": 60.475, "2025": 59.714 }, "Eswatini": { "2020": 33.171, "2021": 32.716, "2022": 32.04, "2023": 33.494, "2024": 33.464, "2025": 33.683 }, "Ethiopia": { "2020": 66.617, "2021": 65.567, "2022": 66.153, "2023": 66.149, "2024": 66.168, "2025": 66.185 }, "Europe and Central Asia (WB)": { "2020": 53.2608, "2021": 53.8051, "2022": 55.0508, "2023": 55.3875, "2024": 55.4418, "2025": 55.1065 }, "European Union (27)": { "2020": 52.4696, "2021": 52.9686, "2022": 53.9279, "2023": 54.2368, "2024": 54.1667, "2025": 53.8816 }, "Fiji": { "2020": 51.27, "2021": 51.615, "2022": 54.03, "2023": 54.16, "2024": 54.152, "2025": 54.103 }, "Finland": { "2020": 54.282, "2021": 55.216, "2022": 56.362, "2023": 55.966, "2024": 54.826, "2025": 54.035 }, "France": { "2020": 49.925, "2021": 51.179, "2022": 51.758, "2023": 51.835, "2024": 51.544, "2025": 51.172 }, "French Polynesia": { "2020": 47.4, "2021": 47.44, "2022": 47.598, "2023": 47.157, "2024": 46.667, "2025": 46.262 }, "Gabon": { "2020": 37.692, "2021": 38.22, "2022": 41.097, "2023": 41.117, "2024": 41.005, "2025": 40.768 }, "Gambia": { "2020": 44.891, "2021": 44.677, "2022": 44.71, "2023": 44.469, "2024": 44.428, "2025": 44.362 }, "Georgia": { "2020": 55.96, "2021": 53.816, "2022": 56.285, "2023": 56.646, "2024": 56.908, "2025": 56.532 }, "Germany": { "2020": 58.131, "2021": 58.224, "2022": 58.926, "2023": 59.175, "2024": 58.849, "2025": 58.323 }, "Ghana": { "2020": 59.656, "2021": 58.456, "2022": 57.404, "2023": 57.397, "2024": 57.391, "2025": 56.781 }, "Greece": { "2020": 42.097, "2021": 42.954, "2022": 45.386, "2023": 46.091, "2024": 47.089, "2025": 47.521 }, "Guam": { "2020": 55.488, "2021": 56.066, "2022": 58.844, "2023": 58.961, "2024": 58.995, "2025": 58.797 }, "Guatemala": { "2020": 57.018, "2021": 61.569, "2022": 58.403, "2023": 58.189, "2024": 58.144, "2025": 58.066 }, "Guinea": { "2020": 49.23, "2021": 49.564, "2022": 50.087, "2023": 50.096, "2024": 50.083, "2025": 49.894 }, "Guinea-Bissau": { "2020": 60.697, "2021": 61.842, "2023": 63.091, "2022": 63.11, "2024": 63.037, "2025": 63.081 }, "Guyana": { "2020": 42.974, "2021": 43.726, "2022": 47.587, "2023": 48.182, "2024": 48.591, "2025": 48.409 }, "Haiti": { "2020": 55.046, "2021": 55.654, "2022": 55.376, "2023": 55.163, "2024": 54.623, "2025": 54.377 }, "High-income countries": { "2020": 56.4027, "2021": 57.2193, "2022": 58.2689, "2023": 58.6529, "2024": 58.5704, "2025": 58.3283 }, "Honduras": { "2020": 52.961, "2021": 55.526, "2022": 53.492, "2023": 53.057, "2024": 53.815, "2025": 53.773 }, "Hong Kong": { "2020": 55.55, "2021": 55.704, "2022": 55.353, "2023": 55.528, "2024": 55.139, "2025": 54.778 }, "Hungary": { "2020": 55.963, "2021": 56.738, "2022": 57.712, "2023": 58.127, "2024": 57.931, "2025": 57.839 }, "Iceland": { "2020": 69.526, "2021": 68.987, "2022": 71.646, "2023": 72.118, "2024": 72.448, "2025": 72.21 }, "India": { "2020": 47.496, "2021": 49.171, "2022": 51.003, "2023": 52.415, "2024": 53.317, "2025": 53.31 }, "Indonesia": { "2020": 64.533, "2021": 63.348, "2022": 64.698, "2023": 65.653, "2024": 65.685, "2025": 65.765 }, "Iran": { "2020": 37.352, "2021": 37.233, "2022": 36.877, "2023": 38.142, "2024": 37.905, "2025": 37.565 }, "Iraq": { "2020": 33.952, "2021": 33.248, "2022": 35.087, "2023": 35.285, "2024": 35.201, "2025": 35.102 }, "Ireland": { "2020": 57.655, "2021": 59.506, "2022": 61.567, "2023": 63.376, "2024": 62.218, "2025": 61.841 }, "Israel": { "2020": 60.763, "2021": 60.272, "2022": 62.346, "2023": 62.862, "2024": 63.14, "2025": 63.204 }, "Italy": { "2020": 43.785, "2021": 43.842, "2022": 45.078, "2023": 46.002, "2024": 46.365, "2025": 46.151 }, "Jamaica": { "2020": 60.619, "2021": 62.286, "2022": 64.892, "2023": 67.369, "2024": 67.255, "2025": 67.281 }, "Japan": { "2020": 60.207, "2021": 60.31, "2022": 60.868, "2023": 61.265, "2024": 61.717, "2025": 61.893 }, "Jordan": { "2020": 32.272, "2021": 30.999, "2022": 31.538, "2023": 33.455, "2024": 33.328, "2025": 33.43 }, "Kazakhstan": { "2020": 65.816, "2021": 65.498, "2022": 66.784, "2023": 66.997, "2024": 67.176, "2025": 64.537 }, "Kenya": { "2020": 63.316, "2021": 63.621, "2022": 63.747, "2023": 63.814, "2024": 63.719, "2025": 63.713 }, "Kuwait": { "2020": 66.785, "2021": 68.488, "2022": 72.766, "2023": 72.432, "2024": 71.977, "2025": 71.765 }, "Kyrgyzstan": { "2020": 53.903, "2021": 55.986, "2022": 56.361, "2023": 54.93, "2024": 55.468, "2025": 55.343 }, "Laos": { "2020": 61.434, "2021": 63.274, "2022": 65.203, "2023": 65.208, "2024": 65.215, "2025": 65.302 }, "Latin America and Caribbean (WB)": { "2020": 53.3859, "2021": 56.2183, "2022": 58.3486, "2023": 58.7627, "2024": 59.105, "2025": 59.2907 }, "Latvia": { "2020": 56.58, "2021": 55.563, "2022": 56.783, "2023": 57.042, "2024": 56.64, "2025": 56.545 }, "Lebanon": { "2020": 41.16, "2021": 39.73, "2022": 38.581, "2023": 38.654, "2024": null, "2025": null }, "Lesotho": { "2020": 46.608, "2021": 46.452, "2022": 47.942, "2023": 48.066, "2024": 48.039, "2025": 47.798 }, "Liberia": { "2020": 72.972, "2021": 73.405, "2022": 74.42, "2023": 74.421, "2024": 74.379, "2025": 74.373 }, "Libya": { "2020": 36.174, "2021": 36.471, "2022": 39.351, "2023": 39.43, "2024": 39.054, "2025": 38.966 }, "Lithuania": { "2020": 57.34, "2021": 57.871, "2022": 59.011, "2023": 58.584, "2024": 58.78, "2025": 58.683 }, "Low-income countries": { "2020": 59.2802, "2021": 58.9237, "2022": 59.535, "2023": 61.4441, "2024": 61.2995, "2025": 61.2107 }, "Lower-middle-income countries": { "2020": 51.5028, "2021": 52.7148, "2022": 54.1355, "2023": 55.178, "2024": 55.5901, "2025": 55.5895 }, "Luxembourg": { "2020": 56.036, "2021": 58.057, "2022": 58.146, "2023": 58.347, "2024": 57.811, "2025": 57.601 }, "Macao": { "2020": 66.927, "2021": 67.393, "2022": 65.018, "2023": 66.471, "2024": 66.733, "2025": 66.255 }, "Madagascar": { "2020": 81.804, "2021": 82.058, "2022": 82.725, "2023": 82.864, "2024": 82.866, "2025": 82.895 }, "Malawi": { "2020": 64.36, "2021": 59.374, "2022": 59.904, "2023": 59.843, "2024": 59.747, "2025": 59.403 }, "Malaysia": { "2020": 62.501, "2021": 62.574, "2022": 63.62, "2023": 63.625, "2024": 63.565, "2025": 63.631 }, "Maldives": { "2020": 55.144, "2021": 56.785, "2022": 60.695, "2023": 60.782, "2024": 60.501, "2025": 60.634 }, "Mali": { "2020": 63.591, "2021": 64.091, "2022": 65.631, "2023": 65.227, "2024": 65.209, "2025": 65.138 }, "Malta": { "2020": 58.493, "2021": 60.07, "2022": 61.779, "2023": 62.047, "2024": 62.175, "2025": 62.127 }, "Mauritania": { "2020": 36.067, "2021": 36.173, "2022": 36.632, "2023": 36.682, "2024": 36.701, "2025": 36.564 }, "Mauritius": { "2020": 50.908, "2021": 48.525, "2022": 52.046, "2023": 55.709, "2024": 55.41, "2025": 55.249 }, "Mexico": { "2020": 53.921, "2021": 57.517, "2022": 58.961, "2023": 60.036, "2024": 59.985, "2025": 59.962 }, "Middle East, North Africa, Afghanistan and Pakistan (WB)": { "2020": 42.1546, "2021": 42.6089, "2022": 43.121, "2023": 43.7985, "2024": 43.732, "2025": 43.7002 }, "Moldova": { "2020": 68.839, "2021": 71.935, "2022": 71.872, "2023": 69.675, "2024": 71.13, "2025": 71.202 }, "Mongolia": { "2020": 59.364, "2021": 56.382, "2022": 58.886, "2023": 57.683, "2024": 57.201, "2025": 56.565 }, "Montenegro": { "2020": 41.367, "2021": 40.144, "2022": 47.244, "2023": 50.866, "2024": 50.544, "2025": 50.099 }, "Morocco": { "2020": 39.556, "2021": 40.52, "2022": 40.13, "2023": 40.29, "2024": 40.111, "2025": 39.987 }, "Mozambique": { "2020": 74.227, "2021": 73.848, "2022": 73.466, "2023": 73.562, "2024": 73.529, "2025": 73.493 }, "Myanmar": { "2020": 59.263, "2021": 52.796, "2022": 53.527, "2023": 53.549, "2024": 53.537, "2025": 53.41 }, "Namibia": { "2020": 44.224, "2021": 44.66, "2022": 47.353, "2023": 47.617, "2024": 47.593, "2025": 47.488 }, "Nepal": { "2020": 34.253, "2021": 34.677, "2022": 35.224, "2023": 35.269, "2024": 35.185, "2025": 35.137 }, "Netherlands": { "2020": 64.002, "2021": 63.733, "2022": 64.858, "2023": 65.327, "2024": 64.966, "2025": 64.643 }, "New Caledonia": { "2020": 49.858, "2021": 50.728, "2022": 51.424, "2023": 50.995, "2024": 50.631, "2025": 50.116 }, "New Zealand": { "2020": 66.653, "2021": 67.738, "2022": 68.589, "2023": 68.833, "2024": 67.22, "2025": 66.781 }, "Nicaragua": { "2020": 60.386, "2021": 61.293, "2022": 62.379, "2023": 62.795, "2024": 62.745, "2025": 62.744 }, "Niger": { "2020": 73.707, "2021": 75.899, "2022": 79.291, "2023": 79.236, "2024": 79.262, "2025": 79.427 }, "Nigeria": { "2020": 74.782, "2021": 75.812, "2022": 78.158, "2023": 80.021, "2024": 80.053, "2025": 79.988 }, "North America (WB)": { "2020": 56.7364, "2021": 58.4311, "2022": 59.7805, "2023": 60.0389, "2024": 59.5955, "2025": 59.2192 }, "North Korea": { "2020": 77.697, "2021": 77.731, "2022": 79.309, "2023": 79.316, "2024": 79.255, "2025": 79.24 }, "North Macedonia": { "2020": 43.47, "2021": 43.461, "2022": 45.264, "2023": 44.934, "2024": 45.799, "2025": 45.57 }, "Norway": { "2020": 62.772, "2021": 62.817, "2022": 63.833, "2023": 63.587, "2024": 63.201, "2025": 62.564 }, "Oman": { "2020": 64.018, "2021": 64.533, "2022": 65.999, "2023": 66.16, "2024": 66.102, "2025": 66.154 }, "Pakistan": { "2020": 48.495, "2021": 49.388, "2022": 49.633, "2023": 49.63, "2024": 49.435, "2025": 49.498 }, "Palestine": { "2020": 30.336, "2021": 31.922, "2022": 34.004, "2023": null, "2024": null, "2025": null }, "Panama": { "2020": 56.664, "2021": 56.409, "2022": 60.953, "2023": 60.881, "2024": 60.715, "2025": 60.761 }, "Papua New Guinea": { "2020": 49.523, "2021": 50.106, "2022": 50.591, "2023": 50.585, "2024": 50.596, "2025": 50.731 }, "Paraguay": { "2020": 64.824, "2021": 66.661, "2022": 65.812, "2023": 66.652, "2024": 66.275, "2025": 66.873 }, "Peru": { "2020": 63.976, "2021": 68.264, "2022": 71.277, "2023": 69.125, "2024": 69.023, "2025": 69.127 }, "Philippines": { "2020": 53.365, "2021": 54.552, "2022": 59.843, "2023": 60.069, "2024": 60.05, "2025": 59.979 }, "Poland": { "2020": 55.586, "2021": 56.78, "2022": 57.289, "2023": 57.605, "2024": 57.009, "2025": 56.577 }, "Portugal": { "2020": 53.643, "2021": 53.016, "2022": 54.238, "2023": 54.75, "2024": 54.644, "2025": 54.576 }, "Puerto Rico": { "2020": 35.76, "2021": 38.029, "2022": 39.319, "2023": 39.722, "2024": 40.212, "2025": 40.216 }, "Qatar": { "2020": 86.983, "2021": 86.243, "2022": 87.461, "2023": 87.437, "2024": 87.106, "2025": 86.9 }, "Romania": { "2020": 49.38, "2021": 49.534, "2022": 49.682, "2023": 48.847, "2024": 48.683, "2025": 48.255 }, "Russia": { "2020": 57.939, "2021": 59.024, "2022": 59.541, "2023": 60.224, "2024": 60.322, "2025": 59.809 }, "Rwanda": { "2020": 55.248, "2021": 49.017, "2022": 51.089, "2023": 55.8, "2024": 56.323, "2025": 56.446 }, "Saint Lucia": { "2020": 40.184, "2021": 52.063, "2022": 58.137, "2023": 60.272, "2024": 61.271, "2025": 61.813 }, "Saint Vincent and the Grenadines": { "2020": 52.796, "2021": 53.168, "2022": 54.528, "2023": 55.411, "2024": 55.727, "2025": 55.676 }, "Samoa": { "2020": 44.02, "2021": 42.552, "2022": 41.525, "2023": 41.301, "2024": 40.992, "2025": 40.409 }, "Sao Tome and Principe": { "2020": 20.885, "2021": 21.079, "2022": 21.402, "2023": 21.328, "2024": 21.272, "2025": 21.21 }, "Saudi Arabia": { "2020": 57.633, "2021": 59.306, "2022": 60.235, "2023": 62.718, "2024": 62.907, "2025": 63.12 }, "Senegal": { "2020": 48.976, "2021": 49.906, "2022": 50.472, "2023": 50.437, "2024": 50.404, "2025": 50.596 }, "Serbia": { "2020": 48.564, "2021": 50.648, "2022": 52.25, "2023": 53.292, "2024": 54.879, "2025": 54.929 }, "Sierra Leone": { "2020": 51.428, "2021": 51.708, "2022": 51.981, "2023": 51.974, "2024": 51.922, "2025": 51.691 }, "Singapore": { "2020": 65.895, "2021": 67.406, "2022": 67.23, "2023": 67.004, "2024": 67.308, "2025": 67.709 }, "Slovakia": { "2020": 54.948, "2021": 56.051, "2022": 57.4, "2023": 57.597, "2024": 57.576, "2025": 57.184 }, "Slovenia": { "2020": 54.937, "2021": 55.61, "2022": 56.684, "2023": 55.936, "2024": 55.809, "2025": 55.737 }, "Solomon Islands": { "2020": 82.794, "2021": 83.169, "2022": 83.042, "2023": 83.064, "2024": 83.059, "2025": 83.089 }, "Somalia": { "2020": 27.163, "2021": 27.1, "2022": 27.438, "2023": 27.48, "2024": 27.477, "2025": 27.433 }, "South Africa": { "2020": 35.779, "2021": 34.332, "2022": 35.701, "2023": 37.359, "2024": 37.632, "2025": 37.58 }, "South Asia (WB)": { "2020": 48.1724, "2021": 49.7521, "2022": 51.4809, "2023": 52.6686, "2024": 53.2685, "2025": 53.2489 }, "South Korea": { "2020": 59.826, "2021": 60.274, "2022": 61.971, "2023": 62.547, "2024": 62.67, "2025": 62.624 }, "South Sudan": { "2020": 62.801, "2021": 63.249, "2022": 64.363, "2023": 64.325, "2024": null, "2025": null }, "Spain": { "2020": 47.641, "2021": 48.73, "2022": 50.068, "2023": 50.574, "2024": 51.249, "2025": 51.453 }, "Sri Lanka": { "2020": 47.786, "2021": 47.354, "2022": 47.476, "2023": 45.254, "2024": 46.54, "2025": 46.574 }, "Sub-Saharan Africa (WB)": { "2020": 63.3545, "2021": 63.4633, "2022": 64.4488, "2023": 66.3239, "2024": 66.3681, "2025": 66.3345 }, "Sudan": { "2020": 34.428, "2021": 34.101, "2022": 34.698, "2023": null, "2024": null, "2025": null }, "Suriname": { "2020": 47.928, "2021": 48.609, "2022": 49.152, "2023": 49.458, "2024": 49.732, "2025": 49.606 }, "Sweden": { "2020": 58.834, "2021": 58.526, "2022": 59.77, "2023": 59.989, "2024": 59.298, "2025": 58.979 }, "Switzerland": { "2020": 64.709, "2021": 64.341, "2022": 64.313, "2023": 64.727, "2024": 64.189, "2025": 63.494 }, "Syria": { "2020": 30.46, "2021": 30.925, "2022": 32.383, "2023": 32.205, "2024": 32.048, "2025": 31.891 }, "Tajikistan": { "2020": 34.0, "2021": 34.222, "2022": 35.161, "2023": 35.413, "2024": 35.647, "2025": 35.623 }, "Tanzania": { "2020": 81.353, "2021": 82.162, "2022": 82.453, "2023": 82.455, "2024": 82.445, "2025": 82.4 }, "Thailand": { "2020": 66.285, "2021": 66.139, "2022": 66.549, "2023": 67.317, "2024": 66.604, "2025": 66.157 }, "Togo": { "2020": 56.154, "2021": 56.36, "2022": 56.797, "2023": 56.796, "2024": 56.758, "2025": 56.692 }, "Tonga": { "2020": 50.968, "2021": 50.838, "2022": 50.349, "2023": 49.765, "2024": 49.209, "2025": 48.808 }, "Trinidad and Tobago": { "2020": 56.171, "2021": 55.07, "2022": 55.792, "2023": 57.278, "2024": 56.223, "2025": 55.828 }, "Tunisia": { "2020": 37.474, "2021": 37.706, "2022": 39.304, "2023": 38.865, "2024": 38.508, "2025": 38.388 }, "Turkey": { "2020": 42.848, "2021": 45.212, "2022": 47.503, "2023": 48.308, "2024": 49.43, "2025": 49.746 }, "Turkmenistan": { "2020": 39.682, "2021": 39.842, "2022": 40.506, "2023": 40.309, "2024": 40.473, "2025": 40.238 }, "Uganda": { "2020": 75.029, "2021": 76.591, "2022": 77.722, "2023": 77.795, "2024": 77.781, "2025": 77.831 }, "Ukraine": { "2020": 49.867, "2021": 49.266, "2022": null, "2023": null, "2024": null, "2025": null }, "United Arab Emirates": { "2020": 75.398, "2021": 74.661, "2022": 75.023, "2023": 76.681, "2024": 76.789, "2025": 76.885 }, "United Kingdom": { "2020": 59.775, "2021": 58.959, "2022": 59.573, "2023": 59.323, "2024": 58.871, "2025": 58.457 }, "United States": { "2020": 56.598, "2021": 58.211, "2022": 59.538, "2023": 59.821, "2024": 59.467, "2025": 59.114 }, "United States Virgin Islands": { "2020": 44.919, "2021": 46.327, "2022": 47.931, "2023": 48.367, "2024": 48.249, "2025": 48.136 }, "Upper-middle-income countries": { "2020": 58.1682, "2021": 59.3769, "2022": 59.6941, "2023": 60.0368, "2024": 59.6795, "2025": 59.4829 }, "Uruguay": { "2020": 54.741, "2021": 57.021, "2022": 58.204, "2023": 59.188, "2024": 59.681, "2025": 60.105 }, "Uzbekistan": { "2020": 52.579, "2021": 53.024, "2022": 55.114, "2023": 55.182, "2024": 55.14, "2025": 54.841 }, "Vanuatu": { "2020": 55.691, "2021": 55.501, "2022": 55.459, "2023": 55.472, "2024": 55.434, "2025": 55.163 }, "Venezuela": { "2020": 44.55, "2021": 45.195, "2022": 48.01, "2023": 48.589, "2024": 49.28, "2025": 49.171 }, "Vietnam": { "2020": 72.803, "2021": 71.981, "2022": 73.314, "2023": 72.335, "2024": 71.963, "2025": 71.67 }, "World": { "2020": 55.7156, "2021": 56.7338, "2022": 57.5573, "2023": 58.2309, "2024": 58.1947, "2025": 58.059 }, "Yemen": { "2020": 26.651, "2021": 26.392, "2022": 27.337, "2023": 27.497, "2024": 27.554, "2025": 27.369 }, "Zambia": { "2020": 57.2, "2021": 56.975, "2022": 55.964, "2023": 58.33, "2024": 58.251, "2025": 58.268 }, "Zimbabwe": { "2020": 59.093, "2021": 59.159, "2022": 58.636, "2023": 61.449, "2024": 61.335, "2025": 61.424 } };
  var data = (typeof employmentRateByCountry !== "undefined") ? employmentRateByCountry : EMBEDDED;

  /* ------------------------------------------------------- classification */
  var CONTINENTS = {
    "Africa": ["Algeria","Angola","Benin","Botswana","Burkina Faso","Burundi","Cameroon","Cape Verde",
      "Central African Republic","Chad","Comoros","Congo","Cote d'Ivoire","Democratic Republic of Congo",
      "Djibouti","Egypt","Equatorial Guinea","Eritrea","Eswatini","Ethiopia","Gabon","Gambia","Ghana",
      "Guinea","Guinea-Bissau","Kenya","Lesotho","Liberia","Libya","Madagascar","Malawi","Mali",
      "Mauritania","Mauritius","Morocco","Mozambique","Namibia","Niger","Nigeria","Rwanda",
      "Sao Tome and Principe","Senegal","Sierra Leone","Somalia","South Africa","South Sudan","Sudan",
      "Tanzania","Togo","Tunisia","Uganda","Zambia","Zimbabwe"],
    "Asia": ["Afghanistan","Armenia","Azerbaijan","Bahrain","Bangladesh","Bhutan","Brunei","Cambodia",
      "China","East Timor","Georgia","India","Indonesia","Iran","Iraq","Israel","Japan","Jordan",
      "Kazakhstan","Kuwait","Kyrgyzstan","Laos","Lebanon","Malaysia","Maldives","Mongolia","Myanmar",
      "Nepal","North Korea","Oman","Pakistan","Palestine","Philippines","Qatar","Saudi Arabia",
      "Singapore","South Korea","Sri Lanka","Syria","Tajikistan","Thailand","Turkey","Turkmenistan",
      "United Arab Emirates","Uzbekistan","Vietnam","Yemen"],
    "Europe": ["Albania","Austria","Belarus","Belgium","Bosnia and Herzegovina","Bulgaria","Croatia",
      "Cyprus","Czechia","Denmark","Estonia","Finland","France","Germany","Greece","Hungary","Iceland",
      "Ireland","Italy","Latvia","Lithuania","Luxembourg","Malta","Moldova","Montenegro","Netherlands",
      "North Macedonia","Norway","Poland","Portugal","Romania","Russia","Serbia","Slovakia","Slovenia",
      "Spain","Sweden","Switzerland","Ukraine","United Kingdom"],
    "North America": ["Bahamas","Barbados","Belize","Canada","Costa Rica","Cuba","Dominican Republic",
      "El Salvador","Guatemala","Haiti","Honduras","Jamaica","Mexico","Nicaragua","Panama","Saint Lucia",
      "Saint Vincent and the Grenadines","Trinidad and Tobago","United States"],
    "South America": ["Argentina","Bolivia","Brazil","Chile","Colombia","Ecuador","Guyana","Paraguay",
      "Peru","Suriname","Uruguay","Venezuela"],
    "Oceania": ["Australia","Fiji","New Zealand","Papua New Guinea","Samoa","Solomon Islands","Tonga","Vanuatu"]
  };
  var CONTINENT_NAMES = Object.keys(CONTINENTS);

  var REGION_LABELS = {
    "East Asia and Pacific (WB)": "East Asia & Pacific",
    "Europe and Central Asia (WB)": "Europe & Central Asia",
    "Latin America and Caribbean (WB)": "Latin America & Caribbean",
    "Middle East, North Africa, Afghanistan and Pakistan (WB)": "MENA, Afghanistan & Pakistan",
    "North America (WB)": "North America",
    "South Asia (WB)": "South Asia",
    "Sub-Saharan Africa (WB)": "Sub-Saharan Africa"
  };

  var SHORT = {
    "Democratic Republic of Congo": "DR Congo",
    "Bosnia and Herzegovina": "Bosnia & Herz.",
    "Central African Republic": "Central African Rep.",
    "Saint Vincent and the Grenadines": "St Vincent & Gren.",
    "Sao Tome and Principe": "São Tomé & Príncipe",
    "United Arab Emirates": "UAE",
    "Trinidad and Tobago": "Trinidad & Tobago",
    "Papua New Guinea": "Papua N. Guinea"
  };

  /* ----------------------------------------------------------- data prep */
  function makeRow(name, label) {
    var d = data[name];
    if (!d) return null;
    var values = {};
    for (var i = 0; i < YEARS.length; i++) {
      if (typeof d[YEARS[i]] !== "number") return null;
      values[YEARS[i]] = d[YEARS[i]];
    }
    return { name: name, label: label || SHORT[name] || name, values: values };
  }
  function rowsFor(names) {
    return names.map(function (n) { return makeRow(n); }).filter(Boolean);
  }
  function highest(rows, n) {
    return rows.slice().sort(function (a, b) { return b.values[RANK_YEAR] - a.values[RANK_YEAR]; }).slice(0, n);
  }
  function lowest(rows, n) {
    return rows.slice().sort(function (a, b) { return a.values[RANK_YEAR] - b.values[RANK_YEAR]; }).slice(0, n);
  }

  var allCountryNames = [];
  CONTINENT_NAMES.forEach(function (c) { allCountryNames = allCountryNames.concat(CONTINENTS[c]); });
  var worldRows = rowsFor(allCountryNames);

  var PRESETS = {
    worldTop: highest(worldRows, N),
    worldBottom: lowest(worldRows, N),
    continentsTop: CONTINENT_NAMES.map(function (c) { return { title: c, rows: highest(rowsFor(CONTINENTS[c]), N) }; }),
    continentsBottom: CONTINENT_NAMES.map(function (c) { return { title: c, rows: lowest(rowsFor(CONTINENTS[c]), N) }; }),
    regions: Object.keys(REGION_LABELS).map(function (n) { return makeRow(n, REGION_LABELS[n]); }).filter(Boolean)
  };

  var XMAX = 0;
  [PRESETS.worldTop, PRESETS.worldBottom, PRESETS.regions].concat(
    PRESETS.continentsTop.map(function (p) { return p.rows; }),
    PRESETS.continentsBottom.map(function (p) { return p.rows; })
  ).forEach(function (rows) {
    rows.forEach(function (r) { YEARS.forEach(function (y) { XMAX = Math.max(XMAX, r.values[y]); }); });
  });
  XMAX = Math.ceil(XMAX / 10) * 10;

  /* -------------------------------------------------------------- tooltip */
  var tip = createTooltip();
  var f1 = d3.format(".1f");

  function showTip(row, year) {
    var v = row.values[year];
    var diff = v - row.values["2022"];
    tip.show(
      "<strong>" + row.name.replace(" (WB)", "") + "</strong><br>" + year + ": " + f1(v) + "%" +
      (year === "2025" ? "<br><span>" + (diff >= 0 ? "+" : "−") + f1(Math.abs(diff)) + " pp vs 2022</span>" : "")
    );
  }

  /* ----------------------------------------------------------- the chart */
  function drawGrouped(svg, rows, o) {
    svg.selectAll("*").remove();
    svg.on("mouseleave", tip.hide);
    var W = o.width, H = o.height, m = o.margin;
    var iw = W - m.left - m.right, ih = H - m.top - m.bottom;
    svg.attr("viewBox", "0 0 " + W + " " + H);

    var g = svg.append("g").attr("transform", "translate(" + m.left + "," + m.top + ")");

    var y0 = d3.scale.ordinal().domain(rows.map(function (r) { return r.name; })).rangeBands([0, ih], 0.2);
    var y1 = d3.scale.ordinal().domain(YEARS).rangeBands([0, y0.rangeBand()], 0.05);
    var x = d3.scale.linear().domain([0, XMAX]).range([0, iw]);

    g.append("g").attr("class", "grid")
      .attr("transform", "translate(0," + ih + ")")
      .call(d3.svg.axis().scale(x).orient("bottom").ticks(o.ticks || 5).tickSize(-ih).tickFormat(function () { return ""; }));
    var xAxis = g.append("g").attr("class", "axis")
      .attr("transform", "translate(0," + ih + ")")
      .call(d3.svg.axis().scale(x).orient("bottom").ticks(o.ticks || 5).tickSize(3).tickFormat(function (d) { return d + "%"; }));
    xAxis.selectAll("text").style("font-size", o.font ? o.font + "px" : null);

    var maxChars = o.maxChars || 18;
    g.selectAll(".gb-label").data(rows).enter().append("text")
      .attr("class", "gb-label")
      .attr("x", -6)
      .attr("y", function (r) { return y0(r.name) + y0.rangeBand() / 2; })
      .attr("dy", ".34em")
      .attr("text-anchor", "end")
      .style("font-size", o.font ? o.font + "px" : null)
      .text(function (r) { return r.label.length > maxChars ? r.label.slice(0, maxChars - 1) + "…" : r.label; })
      .append("title").text(function (r) { return r.name; });

    var groups = g.selectAll(".gb-group").data(rows).enter().append("g")
      .attr("class", "gb-group")
      .attr("transform", function (r) { return "translate(0," + y0(r.name) + ")"; });

    var bars = groups.selectAll("rect").data(function (r) {
      return YEARS.map(function (y) { return { row: r, year: y, value: r.values[y] }; });
    }).enter().append("rect")
      .attr("class", "gb-bar chart-hover")
      .attr("x", 0)
      .attr("y", function (d) { return y1(d.year); })
      .attr("height", y1.rangeBand())
      .attr("fill", function (d) { return YEAR_COLORS[d.year]; })
      .attr("width", 0)
      .on("mouseover", function (d) { this.parentNode.appendChild(this); showTip(d.row, d.year); })
      .on("mousemove", tip.move)
      .on("mouseout", tip.hide);

    if (o.deferEnter) {
      ChartStage.onEnter("grouped", function () {
        var dur = ChartStage.reducedMotion ? 0 : 700;
        bars.transition().duration(dur)
          .delay(function (d) { return ChartStage.reducedMotion ? 0 : rows.indexOf(d.row) * 40; })
          .ease("cubic-out")
          .attr("width", function (d) { return x(d.value); });
      });
    } else {
      bars.transition().duration(o.animate === false ? 0 : 600)
        .attr("width", function (d) { return x(d.value); });
    }

    if (o.valueLabels) {
      groups.selectAll("text.gb-val").data(function (r) {
        return YEARS.map(function (y) { return { year: y, value: r.values[y] }; });
      }).enter().append("text")
        .attr("class", "gb-val")
        .attr("x", function (d) { return x(d.value) + 4; })
        .attr("y", function (d) { return y1(d.year) + y1.rangeBand() / 2; })
        .attr("dy", ".34em")
        .style("font-size", (o.font - 1) + "px")
        .text(function (d) { return f1(d.value); });
    }
  }

  /* -------------------------------------------------------------- legend */
  function legendHTML() {
    return YEARS.map(function (y) {
      return '<span class="legend__key"><i style="background:' + YEAR_COLORS[y] + '"></i>' + y +
             (y === "2025" ? " (after ChatGPT)" : y === "2022" ? " (ChatGPT launch)" : "") + "</span>";
    }).join("");
  }

  /* --------------------------------------------------------- small chart */
  var smallSvg = d3.select("#emp-chart-small");
  if (!smallSvg.empty()) {
    drawGrouped(smallSvg, PRESETS.worldTop, {
      width: ChartStage.w,
      height: ChartStage.h,
      margin: { top: 8, right: 20, bottom: 22, left: 148 },
      maxChars: 20,
      ticks: 5,
      deferEnter: true
    });
    d3.select("#emp-legend").html(legendHTML());
  }

  /* ------------------------------------------------------ expanded overlay */
  var overlayCtrl = createChartOverlay({
    titleId: "emp-title",
    title: "Employment rate before and after ChatGPT",
    subtitle: "Employment-to-population ratio (%), 2020 · 2022 · 2025. Countries are ranked on " + RANK_YEAR + ".",
    legendHTML: legendHTML(),
    tabs: [["all", "All"], ["world", "World"], ["continents", "Continents"], ["regions", "Macro regions"]],
    onClose: tip.hide,
    renderBody: function (ui) {
      var BIG = { width: 520, height: 400, margin: { top: 6, right: 34, bottom: 26, left: 120 },
                  font: 11, maxChars: 22, ticks: 5, valueLabels: true };
      var MID = { width: 420, height: 340, margin: { top: 6, right: 12, bottom: 24, left: 100 },
                  font: 10, maxChars: 18, ticks: 4 };

      function chartBox(parent, title, rows, opts) {
        var svg = ui.figure(parent, title, "Grouped bar chart of employment rate, " + (title || ""));
        drawGrouped(svg, rows, opts);
      }

      /* 1 + 2: world */
      var w = ui.section("world", "World: highest and lowest employment rates",
                         "Top 10 and bottom 10 countries worldwide (only countries with data for all three years).");
      var wg = ui.grid(w, 2);
      chartBox(wg, "Highest 10", PRESETS.worldTop, BIG);
      chartBox(wg, "Lowest 10", PRESETS.worldBottom, BIG);

      /* 3: continents */
      var ch = ui.section("continents", "Continents: highest 10",
                          "Oceania only has 8 countries in the data.");
      var cgh = ui.grid(ch, 3);
      PRESETS.continentsTop.forEach(function (p) { chartBox(cgh, p.title, p.rows, MID); });

      var cl = ui.section("continents", "Continents: lowest 10");
      var cgl = ui.grid(cl, 3);
      PRESETS.continentsBottom.forEach(function (p) { chartBox(cgl, p.title, p.rows, MID); });

      /* 4: macro regions */
      var r = ui.section("regions", "World Bank macro regions",
                         "Regional aggregates as published by the World Bank / ILO.");
      var rg = ui.grid(r, 1);
      chartBox(rg, null, PRESETS.regions, {
        width: 900, height: 360, margin: { top: 6, right: 40, bottom: 26, left: 170 },
        font: 12, maxChars: 30, ticks: 8, valueLabels: true
      });
    }
  });

  d3.select("#emp-expand").on("click", function () {
    try { overlayCtrl.open(); } catch (e) { console.error("Employment overlay failed:", e); }
  });
})();
