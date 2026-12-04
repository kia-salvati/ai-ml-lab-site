/* AI/ML Lab — statistics for the ISLP lessons: t and F distributions, least squares. Pure math, no DOM (runs in node too).
 * Loaded only by the pages that need it, after lab.js:   <script src="../../assets/stat.js"></script>
 * Then:  const Stat = AiLab.stat;     (without lab.js: the global AiLabStat; in node: require("./stat.js"))
 *
 *   lgamma(z)                 log Γ(z)  (Lanczos)
 *   ibeta(a, b, x)            regularized incomplete beta I_x(a, b); tiny tail areas (1e-90) do not underflow
 *   normPdf(z)                density of N(0, 1)
 *   tPdf(t, df)               density of the t-distribution
 *   tTwoSided(t, df)          P(|T| > |t|): the two-sided p-value of a t-statistic
 *   tStar(level, df)          the multiplier t*: the middle `level` (0.95) of the t-distribution lies in −t* … +t*
 *   fPdf(x, d1, d2)           density of the F-distribution
 *   fUpper(f, d1, d2)         P(F > f): the p-value of an F-statistic
 *   fCrit(alpha, d1, d2)      the f with P(F > f) = alpha
 *   mean(v)   sd(v)           sd divides by n − 1
 *   inverse(A)                inverse of a small symmetric matrix (Gauss–Jordan with pivoting)
 *   ols(rows, y)              least squares. rows: [[1, x1, x2, …], …] (put the 1 in yourself)
 *                             → { n, p, df, beta, se, t, pv, fitted, rss, tss, r2, rse, F, pF, inv }
 *   grid(n, half)             n fixed x positions, evenly spread over −half … +half
 * Used by 10-04, 10-05, 10-06 and 13-03 (each adds its own lesson-only functions on top).
 */
const AiLabStat = (() => {
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(z) {
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
    z -= 1;
    let x = LG[0];
    for (let i = 1; i < 9; i += 1) x += LG[i] / (z + i);
    const t = z + 7.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }
  /* Continued fraction for the incomplete beta function (Lentz). */
  function betacf(a, b, x) {
    const TINY = 1e-300;
    let c = 1, d = 1 - ((a + b) * x) / (a + 1);
    if (Math.abs(d) < TINY) d = TINY;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= 400; m += 1) {
      const m2 = 2 * m;
      let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
      c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
      d = 1 / d; h *= d * c;
      aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1));
      d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
      c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < 1e-13) break;
    }
    return h;
  }
  /* Regularized incomplete beta I_x(a, b), with its log so that tiny tail areas (1e-90) do not underflow early. */
  function ibeta(a, b, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b;
  }
  const normPdf = (z) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
  const tPdf = (t, df) => Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2)) / Math.sqrt(df * Math.PI) * (1 + (t * t) / df) ** (-(df + 1) / 2);
  const tTwoSided = (t, df) => ibeta(df / 2, 0.5, df / (df + t * t));                 // P(|T| > |t|)
  /* The multiplier t*: the middle `level` of the t-distribution lies in −t* … +t*. */
  function tStar(level, df) {
    let lo = 0, hi = 1000;
    for (let i = 0; i < 80; i += 1) { const mid = (lo + hi) / 2; if (1 - tTwoSided(mid, df) < level) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  const fPdf = (x, d1, d2) => (x <= 0 ? 0 : Math.exp(lgamma((d1 + d2) / 2) - lgamma(d1 / 2) - lgamma(d2 / 2) + (d1 / 2) * Math.log(d1 / d2)
    + (d1 / 2 - 1) * Math.log(x) - ((d1 + d2) / 2) * Math.log(1 + (d1 * x) / d2)));
  const fUpper = (f, d1, d2) => (f <= 0 ? 1 : ibeta(d2 / 2, d1 / 2, d2 / (d2 + d1 * f)));    // P(F > f)
  function fCrit(alpha, d1, d2) {
    let lo = 0, hi = 1e4;
    for (let i = 0; i < 80; i += 1) { const mid = (lo + hi) / 2; if (fUpper(mid, d1, d2) > alpha) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  const mean = (v) => v.reduce((s, a) => s + a, 0) / v.length;
  function sd(v) { const m = mean(v); return Math.sqrt(v.reduce((s, a) => s + (a - m) ** 2, 0) / (v.length - 1)); }
  /* Inverse of a small symmetric matrix (Gauss–Jordan with pivoting). */
  function inverse(A) {
    const n = A.length, M = A.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
    for (let c = 0; c < n; c += 1) {
      let piv = c;
      for (let r = c + 1; r < n; r += 1) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      [M[c], M[piv]] = [M[piv], M[c]];
      const d = M[c][c];
      for (let j = 0; j < 2 * n; j += 1) M[c][j] /= d;
      for (let r = 0; r < n; r += 1) {
        if (r === c) continue;
        const f = M[r][c];
        if (f !== 0) for (let j = 0; j < 2 * n; j += 1) M[r][j] -= f * M[c][j];
      }
    }
    return M.map((row) => row.slice(n));
  }
  /* Least squares with everything a coefficient table shows. rows: [[1, x1, x2, …], …] (put the 1 in yourself). */
  function ols(rows, y) {
    const n = rows.length, k = rows[0].length;
    const XtX = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => rows.reduce((s, r) => s + r[i] * r[j], 0)));
    const Xty = Array.from({ length: k }, (_, i) => rows.reduce((s, r, m) => s + r[i] * y[m], 0));
    const inv = inverse(XtX);
    const beta = inv.map((row) => row.reduce((s, v, j) => s + v * Xty[j], 0));
    const fitted = rows.map((r) => r.reduce((s, v, j) => s + v * beta[j], 0));
    const ybar = mean(y);
    let rss = 0, tss = 0;
    for (let i = 0; i < n; i += 1) { rss += (y[i] - fitted[i]) ** 2; tss += (y[i] - ybar) ** 2; }
    const df = n - k, p = k - 1, s2 = rss / df;
    const se = inv.map((row, j) => Math.sqrt(s2 * row[j]));
    const t = beta.map((b, j) => b / se[j]);
    const pv = t.map((v) => tTwoSided(v, df));
    const F = p > 0 ? ((tss - rss) / p) / s2 : 0;
    return { n, p, df, beta, se, t, pv, fitted, rss, tss, r2: 1 - rss / tss, rse: Math.sqrt(s2), F, pF: p > 0 ? fUpper(F, p, df) : 1, inv };
  }
  /* n fixed x positions, evenly spread over −half … +half. */
  const grid = (n, half) => Array.from({ length: n }, (_, i) => -half + (2 * half * (i + 0.5)) / n);
  return { lgamma, ibeta, normPdf, tPdf, tTwoSided, tStar, fPdf, fUpper, fCrit, mean, sd, inverse, ols, grid };
})();
if (typeof AiLab !== "undefined") AiLab.stat = AiLabStat;
if (typeof module !== "undefined") module.exports = AiLabStat;
