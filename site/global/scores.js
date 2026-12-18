/* Country scores shown on the global map.
   Key: ISO 3166-1 alpha-2 country code. score: median total out of 36. iqr: interquartile range.
   Only add totals from the original 12-item MTAS, with a source. Adapted tools (for example SABI,
   used for the Middle East and North Africa) are a different score and must not be mixed in. */
window.MTAS_SCORES = {
  GE: {
    score: 17,
    iqr: [16, 18],
    raters: 8,
    year: 2025,
    source: "Nadareishvili et al., Stroke: Vascular and Interventional Neurology",
    doi: "10.1161/SVIN.125.001954"
  }
};
