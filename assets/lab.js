/* AI/ML Lab — reusable teaching widgets. No libraries, no build step.
 *
 * Start a lesson script with what you need:
 *   const { $, setText, clamp, fmt, num, svg } = AiLab;
 *
 * Widgets (need a browser):
 *   AiLab.stepper(el, steps, onEnter)   Back / Next / Replay / Play-all player for a step-by-step story
 *                                       steps: [{ title, html }]   onEnter(step, index) runs your animation
 *   AiLab.slider(el, options)           labelled range slider with a live value readout
 *                                       options: { label, symbol, kind, min, max, step, value, format, onInput }
 *                                       kind = "data" | "param" | "pred" | "loss" | "grad" (concept color)
 *                                       returns { value, set(v), reset(), input }
 *   AiLab.plot(svg, options)            draws axes + grid in an <svg viewBox>, returns { x(v), y(v), layer, xMin, xMax, yMin, yMax }
 *                                       options: { xMin, xMax, yMin, yMax, xTicks, yTicks, xLabel, yLabel, pad, yLog }
 *                                       a tick is a number, or { at, label } for your own text ("B=4", "epoch 3")
 *                                       pad: { left, right, top, bottom }; give only the sides you change
 *                                            (a bigger right pad leaves room for a label at the end of a line)
 *                                            left: leave it out. It is then sized from the widest y tick label and the y title,
 *                                            so they never overlap, also at the phone font sizes (46, or more for wide ticks).
 *                                            Give left only for a plot with no y ticks that should start at the edge (left: 16)
 *                                       yLog: true = log₁₀ y axis. yMin, yMax and yTicks stay real values (0.01 … 10);
 *                                            y(v) clamps v into yMin … yMax first, so 0 and ∞ stay on the chart
 *   AiLab.fitPicture(svg, points, plotOptions)
 *                                       scatter + fit line + red error bars for y = w·x + b.   points: [{ x, y }]
 *                                       returns update(w, b); update.plot is the AiLab.plot object
 *   AiLab.vecGrid(svg, { xMin, xMax, yMin, yMax, unit, pad })
 *                                       square grid for vectors, origin marked, MATH units (y points up). Sets the viewBox.
 *                                       returns { X(v), Y(v), unit, layer, width, height, arrow, handle }
 *                                         grid.arrow(cls)   → { set(x0, y0, x1, y1, label), g }
 *                                         grid.handle({ x, y, cls, snap, lim, label, onMove })  draggable tip (mouse, touch, arrow keys)
 *                                                           → { x, y, set(x, y) }     set() does NOT call onMove
 *                                       CSS: .vec g.handle .grid-axis in style.css (color comes from a .c-* class)
 *   AiLab.arrowhead(options)            adds one <marker> to the page (once per id) and returns "url(#id)" for marker-end
 *                                       options: { id = "arrowhead", size = 6, refX = 8, fill, orient }
 *                                       no fill = the arrowhead takes the color of its line
 *   AiLab.player(button, idleLabel, tick, delay)
 *                                       Run / Pause loop on one button. tick() returns false when it is over.
 *                                       delay = ms, or delay(k) = ms before tick k. The button shows "❚❚ Pause" while running.
 *                                       returns { start(), stop(), running }
 *   AiLab.ticker(fn, ms)                start/stop loop: fn() is called every ms until it returns false
 *                                       returns { start(), stop(), running }
 *   AiLab.tween(ms, onFrame, onDone, options)
 *                                       calls onFrame(t) with t = 0 → 1 over ms, then onDone(). Returns cancel().
 *                                       options: { ease: AiLab.smoothstep, always: true }
 *                                       "reduce motion" on: jumps straight to onFrame(1), unless always is set
 *   AiLab.pressOne(container, attr, value)
 *                                       button group: aria-pressed = true on the button whose [attr] equals value
 *                                       CSS: .pick button[aria-pressed] in style.css
 *   AiLab.wireAnimations(root)          makes every [data-anim] block play when scrolled into view,
 *                                       and replay when its [data-replay] button is clicked
 *   AiLab.replay(el)                    restart the CSS animations inside one [data-anim] block
 *   AiLab.markCurrentNav()              highlight the current page in the top bar (and scroll it into view on phones)
 *   AiLab.quiz(container, questions)   the self-test: choice and "think, then reveal" questions; every option explains itself (see QUIZ below)
 *   AiLab.scene(container, spec)        a stepped system scene: fixed nodes + wires, packets, step rail, numbers strip, step card
 *                                       (see STEPPED SYSTEM SCENES below)
 *
 * Contour maps of a loss bowl (need a browser):
 *   AiLab.bowl(rows, best, lossMin)     exact quadratic loss over two knobs:  L(u, v) = lossMin + dᵀ H d,  d = [u, v] − best
 *                                       rows: [[f1, f2], …] = what each knob is multiplied by.  y = w·x + b → rows = [[x, 1], …]
 *                                       returns { best, lossMin, loss(u, v), grad(u, v), ring(level, t) → [u, v],
 *                                                 q, limit (η must stay below it), kappa (how stretched the bowl is) }
 *   AiLab.heatUrl(cols, rows, win, f, shade, colors)
 *                                       paints f(x, y) into a small canvas → image URL.  win: { xMin, xMax, yMin, yMax }
 *                                       shade(value) → 0 (dark blue) … 1 (red)
 *                                       colors: { low: [r, g, b], high: [r, g, b] } for other ends (optional): { high: [38, 122, 62] } = dark → green
 *   AiLab.heatLayer(svg, plot, win, cols, rows, colors)
 *                                       a <canvas> heatmap BEHIND the plot area of an <svg> (wraps the svg in a position: relative <div>).
 *                                       returns paint(f): paints f(x, y) in 0 … 1 (clamped), dark → green. Cheap enough for every frame
 *                                       (no data URL is rebuilt). plot = the AiLab.plot object; win as for heatUrl
 *                                       colors: { low: [r, g, b], high: [r, g, b] } (optional)
 *   AiLab.heatColor(w)  AiLab.heatInk(w)   an attention weight 0 … 1 → a CSS color between --heat0 (dark gray) and --heat1 (white) of style.css,
 *                                       and the text color that is readable on it
 *   AiLab.px(v)                         an SVG coordinate with 1 decimal as a plain string: "-3.2" (fmt() writes a typographic minus)
 *   AiLab.contourMap(svg, bowl, options)
 *                                       AiLab.plot + heat image + one ellipse per level + ★ at the best point
 *                                       options: every AiLab.plot option, plus
 *                                         levels: [0.2, 1, 3]     loss values to draw
 *                                         heat: url               from AiLab.heatUrl (optional)
 *                                         steps: 160              points per ellipse
 *                                         labels: { angles: [0, Math.PI], inset: { left, right, top, bottom } }   "L=3" tags (optional)
 *                                       returns the plot, plus toData(event) → [u, v] and pt([u, v]) → "x,y"
 *                                       CSS: .contour .contour-label .best-mark in style.css
 *
 * TINY NETWORK — the fully-connected net of 03-03 and 03-04 (no DOM):
 *   AiLab.Net                           hidden layers use one activation, the output neuron is a sigmoid. A net is { sizes, hidden, W, b };
 *                                       W[l][i][j] = weight from input j to neuron i of layer l
 *     Net.create(sizes, random, hidden = "tanh", scale = 1)   sizes = [2, 3, 1]; random = AiLab.rng(seed) (needs .normal())
 *     Net.forward(net, x) → [x, h¹, …, ŷ]    Net.predict(net, x) → ŷ    Net.loss(net, data)   mean cross-entropy, data = [{ x: […], y: 0 | 1 }]
 *     Net.grads(net, data) → { loss, dW, db }  (backprop, averaged over the data)    Net.count(sizes) → number of parameters
 *     Net.acts = { tanh, sigmoid, relu }: each { f(z), d(a) } with the slope written with the OUTPUT a = f(z)
 *
 * STATISTICS and DATA — separate files, loaded only by the pages that need them (after lab.js):
 *   assets/stat.js                      AiLab.stat: t and F distributions, least squares (lgamma, ibeta, tTwoSided, tStar, fUpper, fCrit, ols …).
 *                                       Its header lists every function. Used by 10-04, 10-05, 10-06, 13-03
 *   assets/data/credit.js  hitters.js  wage.js  usarrests.js
 *                                       ISLP data sets as AiLabData.credit / .hitters / .wage / .usarrests (each header says what is in it).
 *                                       They do not need lab.js, so a page's "core" script still runs in node
 *
 * FORMULA EXPLAINERS — every key formula gets one. You write DATA (the spec), not drawing code.
 *   AiLab.explain(formulaEl, spec)      adds a "👁 See it" button under a .formula; it opens a panel with these layers (each is optional):
 *                                         says → readAloud → symbols → parts → buildSteps → figure + steps → whatIf → why → again
 *                                       returns { open(), close(), refresh(), go(stepIndex, animate), whatIf(k), showBuild(lines), index, el, figure }
 *                                       refresh() = "the page's live numbers changed": call it from the page's own render function.
 *   In the formula's HTML, mark each symbol:  <span class="s-pred" data-sym="pred">ŷ<sub>i</sub></span>
 *     The same key may be used on several symbols (both equations of a pair); a group may wrap smaller symbols.
 *     Every layer below can name a key: hovering / tapping it lights up the symbol, its rows in the panel and its part of the figure.
 *   spec = {
 *     says: "html",                     1 sentence: what the formula says, in plain words
 *     readAloud: [ { say: "y-hat i", key: "pred" }, "minus", … ]
 *                                       the formula as a spoken sentence, chunk by chunk (a plain string = a chunk with no symbol).
 *                                       Two equations: an array of two such arrays.
 *     symbols: [ { symbol: "Σ", name: "sigma", say: "sum of", means: "add them all up", example: "like SUM() in SQL", key: "sum" } ],
 *     symbolsRule: "html",              the general reading rule, shown under the dictionary ("∂L/∂w = how L changes when w changes")
 *     parts: [ { key: "err", symbol: "html (default: copied from the formula)", means: "html, 1 line", depends: "html", fig: "err" } ],
 *                                       fig = which layer(s) of the figure light up, space-separated (default: the key)
 *     buildSteps: [ { math: "html", caption: "html, plain English", step: 2, key: "err" } ],
 *                                       the derivation, one small line at a time. step = index into steps: adds a "▶ see it" button
 *     figure: { kind: "fitSum", … }     the animated picture: a kind from AiLab.explain.figures (below), or your own function
 *     steps: [ { title: "html", html: "html", stage: "errors", result: "dw", hold: 1500 } ],
 *                                       Play / Step / Back / Replay / Reset. stage and result are read by the figure kind.
 *     whatIf: [ { label: "Line too steep", set: { fit: "best", tilt: 1 }, html: "html", step: 3 } ],
 *                                       set is read by the figure kind; step = which step to show (default: stay)
 *     why: [ "html", … ],               1–3 bullets: why it is built this way
 *     again: [ { href: "../03-neural-networks/03-04-backpropagation.html", label: "03-04 Backprop", note: "html" } ],
 *     button: "👁 See it", open: false, whatIfReset: "Back to the real houses", whatIfHint: "html", figureTitle: "Watch it compute"
 *   }
 *   {tokens}: step titles, step html and what-if html may contain live numbers: {dw} {dw.sum} {n} …
 *     {name|3} = 3 digits · {name|s} = negatives in brackets · {name|+} = with a plus sign. The figure kind lists its names.
 *   Figure kind "fitSum": a line fit ŷ = w·x + b, and any result shaped   (numerator / n) · Σ (ŷᵢ − yᵢ) · weightᵢ
 *     (MSE, ∂L/∂w, ∂L/∂b, …). Picture: scatter + line + red miss sticks · one bar per point (its piece) · all pieces added up, then scaled.
 *     figure: { kind: "fitSum", points: [{ x, y }], item: "house", eta: 0.05,
 *               model: () => ({ w, b }),            a function, so the explainer always shows the page's LIVE knobs
 *               plot: { xMin, xMax, yMin, yMax, xTicks, yTicks, xLabel, yLabel },      as for AiLab.plot
 *               results: [ { key: "dw", label: "∂L/∂w", weight: "x", numerator: 2, kind: "grad", knob: "w", digits: 2 } ] }
 *       weight: "x" (miss · x) | "err" (miss², draws squares) | none (the plain miss) | (point, miss, i) => number
 *       kind: concept color of the pieces and the result ("grad", "loss" …).  knob: the knob this result updates ("w" or "b")
 *     step.stage:  "data" → "errors" (sticks) → "weigh" (bars become pieces) → "sum" → "scale" (× numerator/n) → "update" (the line moves by −η·result)
 *     step.result: which result the bars show (a key from results; default: the first)
 *     whatIf.set:  { fit: "best" } best line first · { w, b } · { tilt: 1 } steeper around the middle · { lift: 0.5 } · { move: { i: 10, dy: -2.5 } }
 *                  (or a list of moves) · { errScale: 2 } every miss × 2 · { onLine: true } every point on the line · { scaleX: 0.5 } other units, same line
 *     tokens: {n} {w} {b} {eta} {loss} {loss.new} {w.new} {b.new} and, for each result key K:
 *             {K} {K.before} (without the what-if) {K.sum} {K.pos} {K.neg} {K.scale} ("2/12") {K.dir} ("up" / "down" / "nowhere": where the knob goes)
 *             {K.big} (number of the point with the biggest piece) {K.big.val} {K.big.err} {K.big.x} {K.knob} {K.new} (knob after one update)
 *     figure layers (for parts[].fig): data · pred · err · x · sq · term · sum · scale · result
 *   Figure kind "dotSum": two rows of numbers, multiplied pair by pair, then added up:  Σ aᵢ·bᵢ  (+ bias)  (then one last operation).
 *     (dot product, a neuron w·x + b, one row of a matrix × vector, one cell of A·B, x² + y² then √ …)
 *     Picture: the pairs as chips · one bar per pair (its product) · all products on one strip, added up.
 *     figure: { kind: "dotSum", data: () => ({ a: [3, 1], b: [2, 4], bias: 0.5 }),      a function: the page's LIVE numbers. bias is optional
 *               aLabel: "a", bLabel: "b", aKind: "data", bKind: "param",               row names (plain text) and their color (a CSS variable name)
 *               names: ["size", "rooms"], resultLabel: "ŷ", resultKind: "pred", biasLabel: "b", digits: 2,
 *               post: { label: "√", fn: (total, row) => Math.sqrt(total) } }           the last operation (optional)
 *       The number of pairs may change while the page runs (a "how many inputs" slider): call the explainer's refresh() as usual
 *         and the picture is drawn again for the new number, at the same step. names, and a what-if's { a: […] }, are read by position.
 *       several rows (matrix × vector): data: () => ({ b: x, rows: [{ a: W[0], bias: b[0], label: "row 1 of W", out: "y₁" }, …] })
 *         a row may bring its own b. step.row = which row the picture shows (0, 1, …).
 *     step.stage:  "pairs" → "multiply" (bars) → "sum" (strip) → "bias" (+ b) → "post" (the last operation)
 *     whatIf.set:  { a: […] } · { b: […] } · { bias } · { scaleA: 2 } · { scaleB: -1 } · { sameAsA: true } (b = a) · { zeroA: i } · { zeroB: i }
 *                  · { swap: true } · { fn: (row, k) => ({ a, b, bias }) }
 *     tokens: {n} {a1} {b1} {p1} (product 1) … {sum} {bias} {total} (sum + bias) {result} (after post) {result.before} {sum.before} {pos} {neg}
 *             {big} (number of the pair with the biggest product) {big.val} {big.a} {big.b} {row} {out}.  Row k of several: {r2.sum} {r2.result} {r2.p1} …
 *     figure layers: a · b · prod · sum · bias · post · result
 *   Figure kind "curve": functions on a plot, and the slope story: a point → a second point h further → rise / run → h shrinks → the tangent.
 *     (slope of a line, the limit definition, the power rule, a loss as a function of one knob, a partial derivative = one slice, exp, log, sigmoid …)
 *     figure: { kind: "curve", fns: [{ key: "f", f: (x, d) => x * x, df: (x, d) => 2 * x, label: "f(x) = x²", kind: "pred" }],
 *               data: () => ({ x: 1.5, h: 1, …anything else f needs }),               LIVE numbers. d is this object; df is optional (else measured)
 *               plot: { xMin, xMax, yMin, yMax, xTicks, yTicks, xLabel, yLabel }, xName: "x", hName: "h", digits: 2,
 *               results: [{ token: "tangent", label: "f′(x)", kind: "grad" }] }        which tokens the result line shows
 *     step.stage:  "curve" → "point" → "second" → "triangle" (rise / run + the line through both points) → "shrink" (h → 2% of h) → "tangent"
 *                  · "slope" = the point and its tangent only.      step.fn = key of the curve in front (the others are dimmed)
 *     whatIf.set:  any data field: { x: 0 } { h: 0.1 } { n: 3 } · { add: { x: 1 } } · { fn: (d) => ({ … }) }
 *     tokens: {x} {h} {x2} (x + h) {h.small} {y} {y2} {rise} {slope} (rise / h) {slope.small} {tangent} {y.before} {tangent.before} {slope.before}
 *             and every number in data ({n} …). Curve with key K of several: {K.y} {K.tangent} …
 *     figure layers: curve · K (one curve) · point · x · y · second · run · rise · secant · tangent
 *   Figure kind "softmaxFlow": one column per class:  scores → ÷ T → exp → add up → ÷ total = probabilities → −log p of the correct one → p − y.
 *     (softmax, softmax with temperature, cross-entropy, the push p − y, sigmoid as softmax over [z, 0], attention weights, sampling …)
 *     Picture, top to bottom: score bars (can point down) · exp bars · all exp values end to end (the total) · probability bars · the loss bar.
 *     figure: { kind: "softmaxFlow", data: () => ({ z: [3.2, 2.2, 1.6, -0.5], labels: ["mat", "floor", "sofa", "moon"], T: 1, correct: 0 }),
 *               zLabel: "z", results: [{ token: "loss", label: "L", kind: "loss", digits: 3 }] }
 *       data is a function: the page's LIVE numbers. T and correct are optional (no T = no ÷ T step). results: which numeric tokens to show.
 *     step.stage:  "logits" → "temper" (÷ T) → "exp" → "sum" → "divide" (probabilities) → "loss" (✓ class, −log p) → "push" (p − y per class)
 *     whatIf.set:  { z: […] } · { add: 2 } (to every score) · { scale: 2 } (every score ×) · { equal: true } · { raise: { i: 3, by: 2 } } (or a list)
 *                  · { T: 0.2 } · { scaleT: 2 } · { correct: 2 | "top" | "low" } · { fn: ({ z, T, correct }) => ({ … }) }
 *     tokens: {n} {T} {total} (Σ exp) {psum} {gap} (top score − runner-up, after ÷ T) {ratio} (e^gap) {uniform} (log n)
 *             per class k = 1 …: {label1} {z1} {s1} (z ÷ T) {e1} {p1} {pct1} ("61.3%") {pct1.before} {g1} (p − y)
 *             the most / least likely class: {top} {top.z} {top.e} {top.p} {top.pct} {top.pct.before} · {low} {low.z} {low.e} {low.p} {low.pct} {low.pct.before}
 *             the correct class: {correct} {p.correct} {pct.correct} {pct.correct.before} {push.correct} {loss} {loss.before}
 *             ({total}, {e…}, {ratio} and every {pct…} are ready-made text; huge or tiny values come as 1.1e26)
 *     figure layers: names · z · temp · exp · sum · p · correct · loss · push
 *   Figure kind "shapes": the shape rule of a matrix product,  (m × n) · (n × p) → (m × p).
 *     Picture: grid A (m × n) and grid B (n2 × p) · one row of A and one column of B slide next to each other and pair up, number by number
 *     (✓ every number has a partner, or ✗ some are left over) · the outer sizes m and p make the result grid.
 *     figure: { kind: "shapes", data: () => ({ m: 2, n: 3, n2: 3, p: 4 }),             LIVE sizes (1 … 8). n2 = rows of B (default: n)
 *               kinds: { m: "data", n: "inner", p: "param", out: "pred" },             colors (CSS variable names)
 *               names: { a: "A", b: "B", out: "AB" } }
 *     step.stage:  "left" (A) → "right" (B) → "inner" (row meets column) → "outer" (m and p survive) → "result" (the m × p grid, or the clash)
 *     whatIf.set:  { m } { n } { n2 } { p } · { inner: 5 } (n and n2 together) · { add: { n2: 1 } } · { swap: true } (B · A instead) · { fn: (d) => ({ … }) }
 *     tokens (all text): {m} {n} {n2} {p} {ok} ("✓" / "✗") {out} ("2 × 4" / "no result") {cells} (m·p, 0 on a clash) {pairs} (n) {mults} (m·p·n)
 *             and each with .before ({out.before} …)
 *     figure layers: A · B · m · n · p · inner · out
 *   Figure kind "chain": a pipeline x → [link 1] → u → [link 2] → y. A nudge to x flows through; every link multiplies it by its local slope.
 *     (the chain rule, a loss broken into small steps, any "slopes multiply" story.) Picture: value boxes joined by arrows · one bar per
 *     value (how far it moves) · the slopes multiplied into one number.
 *     figure: { kind: "chain", data: () => ({ x: 1, dx: 0.1, links: [{ label: "g: u = 3·x", f: (x) => 3 * x, df: (x) => 3, out: "u" }, …] }),
 *               xName: "x", xKind: "data", yKind: "pred", resultLabel: "dy/dx", digits: 2 }
 *       LIVE numbers through data(). Any number of links; out = the name of the value a link produces; df is optional (else measured).
 *       label, out and the names are plain text (they are drawn in the SVG).
 *     step.stage:  "start" → "forward" (values appear) → "nudge" (Δx enters) → "hop1" … (one link at a time) / "hops" (all) → "product"
 *     whatIf.set:  { x: 2 } · { dx: 0.5 } · { add: { x: 1 } } · { slope: { i: 1, value: 0 } } (link 2 gets this local slope; or a list) · { fn: (d) => ({ … }) }
 *     tokens: {n} {x} {dx} {v0} {v1} … (the values; v0 = x) {y} {s1} {s2} … (local slopes) {s1.before} {d0} {d1} … (the nudges; d0 = dx) {dy}
 *             {total} (all slopes multiplied) {total.before} {measured} (the real Δy / Δx for this dx)
 *     figure layers: values · v0 v1 … · links · l1 l2 … · slopes · s1 s2 … · nudge · d0 d1 … · product · result
 *   Figure kind "gradStep": a contour map of a two-knob loss, a point, and its gradient: the two partial slopes as arrows → the gradient arrow
 *     (uphill) → flipped (downhill) → scaled by η → the point moves.   (the gradient vector, the gradient-descent update.)
 *     figure: { kind: "gradStep", bowl: AiLab.bowl(…), data: () => ({ w: 0.7, b: 0.2, eta: 0.1 }),      LIVE numbers. The two knobs are always w and b in data
 *               map: { …every AiLab.contourMap option: xMin … yLabel, pad, levels, heat, labels },
 *               names: ["w", "b"], arrowScale: 0.12, height: 506, digits: 2,                         names: plain text shown in the picture
 *               results: [{ token: "dw", label: "∂L/∂w" }, { token: "len", label: "‖∇L‖" }] }        default: dw and db
 *     step.stage:  "point" → "dw" → "db" (the two slope arrows) → "grad" → "flip" → "scale" (× η: the true step) → "move"
 *     whatIf.set:  { w, b, eta } · { atBest: true } · { etaScale: 4 } · { add: { w: 1 } } · { fn: (d) => ({ … }) }
 *     tokens: {w} {b} {eta} {dw} {db} {len} {loss} {down.w} {down.b} (−slope) {step.w} {step.b} (−η · slope) {w.new} {b.new} {loss.new} {loss.dir} ("down" / "up" / "nowhere")
 *             {dw.dir} {db.dir} ("lower" / "raise" / "keep": what to do with that knob) {dw.before} {db.before} {len.before} {loss.before}
 *     figure layers: point · dw · db · grad · down · step · new
 *   Figure kind "arrows": one or two 2-D vectors as arrows on a grid (AiLab.vecGrid), and ONE operation on them, picked with op.
 *     figure: { kind: "arrows", op: "add", data: () => ({ a: [3, 1], b: [1, 2], c: 2 }),     LIVE numbers. b and c only where the op needs them
 *               aLabel: "a", bLabel: "b", cLabel: "c", aKind: "data", bKind: "vec2", resultKind: "pred",   names (plain text) + colors (CSS variable names)
 *               grid: { xMin, xMax, yMin, yMax, unit }, slotNames: ["x", "y"], digits: 2,     grid: as for AiLab.vecGrid (each op has a default)
 *               results: [{ token: "r1", label: "x of a + b", kind: "pred" }] }               which tokens the result line shows
 *     op and its step.stage list:
 *       "add"     a + b:        "vectors" → "slide" (b moves onto the tip of a) → "sum" (the shortcut arrow) → "slots" (sideways parts and up parts add)
 *       "scale"   c · a:        "vector" → "slots" (the two legs) → "scale" (arrow and legs stretch by c)
 *       "length"  ‖a‖:          "vector" → "legs" → "squares" (one on each leg) → "sum" (the square on the arrow) → "root" (its side = the length)
 *       "unit"    a / ‖a‖:      "vector" → "length" → "divide" (shrinks or grows onto the unit circle)
 *       "dot"     ‖a‖‖b‖cos θ:  "vectors" → "angle" → "shadow" (a dropped onto b's line) → "times" (rectangle shadow × ‖b‖: its area is a · b)
 *       "cos"     cos θ:        "vectors" → "unit" (both divided by their length) → "shadow" (of â on b̂ = cos θ)
 *     whatIf.set:  { a: [x, y] } · { b: [x, y] } · { c } · { scaleA: 2 } · { scaleB: -1 } · { lengthA: 1 } · { lengthB: 4 } (same direction, new length)
 *                  · { angle: 90 } (b turned to this angle from a, keeping its length) · { swapXY: true } · { swap: true } · { fn: (d) => ({ a, b, c }) }
 *     tokens: {a1} {a2} {b1} {b2} {c} {r1} {r2} (the result vector: a + b, c·a or â) {la} {lb} (lengths) {dot} {cos} {deg} {shadow} {sq1} {sq2} {sqsum}
 *             {result} (‖a‖ for length, a·b for dot, cos θ for cos, else the length of the result vector). Every one also as {name.before}.
 *     figure layers: a · b · result · legs · sq · sum · circle · len · angle · shadow · area
 *   Figure kind "ladder": a recipe. A short list of named quantities, each computed from the page's numbers and from the rows above it.
 *     (z-score: x → x − μ → ÷ σ · momentum and Adam: g → m → s → m̂ → ŝ → step → new w · precision / recall / F1 from the four counts ·
 *      ridge loss = MSE + λ‖w‖² · bias² + variance + noise · R² · parameter count · memory = params × bytes · a gradient check …)
 *     Picture: one row per quantity: its name · a bar (it points left of the zero line for a negative value; a row or unit with only
 *       negative values has its zero line in the middle of the track) · its value. Rows appear one per step.
 *       The result line under the steps shows a row with the row's own format (the same text as in the picture).
 *     figure: { kind: "ladder", data: () => ({ g: 0.8, m: 0.1, beta: 0.9 }),            LIVE numbers (any names)
 *               rows: [ { key: "m", label: "m (memory)", kind: "grad", unit: "g", digits: 3, total: false,
 *                         calc: (d, v) => d.beta * d.m + (1 - d.beta) * d.g,             d = data, v = the rows above, by key
 *                         how: (d, v, t) => `${t(d.beta)} × ${t(d.m)} + …`,              optional html: how this row was computed. t(number) formats it
 *                         full: (d, v) => 1,                                            optional: the value that fills the whole bar track
 *                         format: (value) => "7,850" } ],                               optional: your own text for the value
 *               results: [{ token: "m", label: "m", kind: "grad", digits: 3 }], digits: 2 }      default result: the last row
 *       label: plain text, at most ~14 characters (drawn in the SVG). kind: a color (CSS variable name). total: true = a rule above the row.
 *       unit: rows with the same unit share one bar scale (default: every row has its own scale, so every bar is readable).
 *     step.stage:  "start" (no row yet) → the key of a row (every row down to that one is shown) → "all"
 *     whatIf.set:  any data field: { beta: 0.5 } · { add: { g: 1 } } · { scale: { g: 10 } } · { fn: (d) => ({ … }) }
 *                  (so do not name a data field add, scale or fn: false negatives → fneg. Data tokens use the figure-level digits.)
 *     tokens: every number in data ({g} {beta} …) and every row ({m} …), each also as {name.before}. A row with format also gives {name.text}.
 *     figure layers: one per row key
 *   For a new kind: AiLab.explain.stagedFigure({ root, order, time, stages, pick, scenario, draw }) does the step tweens, the what-if tween,
 *     refresh and highlight for you (see dotSumFigure: it is the template). Rules: never read sizes from the DOM (the panel starts hidden),
 *     never write NaN into an attribute, and bump SVG text on phones (.ex-cap / .ex-num do it).
 *   Your own figure (another formula shape): AiLab.explain.figures.myKind = (stageEl, figureSpec, ui) => ({
 *       go(step, animate, fromStep) → Promise<finished>,  stop(),  refresh(),  highlight(layerNames),  apply(set, animate),
 *       values() → { token: number | string },  results() → [{ label, kind, value, before, digits }] })
 *     ui.calc and ui.item are two text lines under the picture. Only go, stop and refresh are required.
 *   HTML FIGURES — your own figure whose picture is an HTML string, drawn again for every stage (no SVG tweens). Give the result as spec.figure.
 *     Mark parts with data-fig="name": they glow when a symbol / part with that fig is hovered, the others dim. step.stage picks the stage;
 *     a what-if's set object is handed to you as it is. Five dialects (they were page-local copies; every one is kept as it was):
 *     AiLab.explain.html.figure({ order, base, draw(c) → html, calc(c) → text, values(set) → tokens, results(set, changed) })
 *                                       c = { stage, at (its index in order), set (base + the what-if), f }. Wrapper .xfig. Take this one for a new page.
 *     AiLab.explain.html.staged({ stages, render({ at, stage, set }) → html, calc({ at, stage, set }) → text, values(set), results(set) })
 *                                       set = {} without a what-if. Wrapper .xfig (08-03, 08-04)
 *     AiLab.explain.html.xf({ order, calc(set) → c, html(c, at), caption(c, at), values(c, before), results(c, before, changed) })
 *                                       set = null without a what-if. Wrapper .xf, plus .xf-grow on a new stage or what-if (04-01, 04-03, 04-04)
 *     AiLab.explain.html.paint({ stages, calc(set) → c, draw(c, at, set) → html, caption(c, at), values(c, before, set), results(c, before, set) })
 *                                       wrapper .xf, plus .xf-new on a new stage or what-if (06-03, 06-04, 06-05)
 *     AiLab.explain.html.panel({ stages, scenario(set) → S, render(S, k, cls) → { html, calc, item }, values(S, base), results(S, base) })
 *                                       cls(n) → " pf-off" before stage n, " pf-new" when n is new. Wrapper .pf (08-01, 08-02)
 *     CSS: .xfig and the shared .xf rules are in style.css (SHARED LESSON PIECES); the rest of each picture is page CSS.
 *   AiLab.fillTokens(html, values)      the {token} filler on its own
 *   CSS: FORMULA EXPLAINER in style.css (everything is .ex-…).
 *
 * STEPPED SYSTEM SCENES — one fixed picture of a system, told in steps. You write DATA (the spec), not drawing code.
 *   AiLab.scene(container, spec)        fills an empty <div id="…"> with: numbers strip · the scene (isometric tiles joined by wires, packets
 *                                       travelling on them) · packet legend + Replay / Pause / Reset · detail box · step rail (clickable dots)
 *                                       · step card (tag, title, text, tip, "What changed") with Back / "Next: <name>".
 *                                       The picture never changes between steps; a step only changes its STATE (lit / hidden nodes, badges,
 *                                       gauges, queues, wire labels, which wires carry packets) and the numbers.
 *                                       returns { go(i), open(n), next(), back(), replay(), reset(), play(), pause(), index, playing, narrow,
 *                                       id, count, card, detail, el, svg }. go(i) is 0-based; open(n) is 1-based and scrolls to the scene.
 *                                       card / detail = the CURRENT step's card / detail element (in the DOM: .sc-card-in.is-live,
 *                                       .sc-detail-in.is-live; the scene's box has data-step="<n>"). Every step's card is in the page, so
 *                                       a test must not take the first .sc-card-in: that is step 1's, hidden.
 *                                       Deep link: page.html#<id>-<n> opens step n (1-based) and scrolls to the scene (at once, not smoothly);
 *                                       clicking a step writes that hash (history.replaceState: no scroll jump, no extra Back-button entries).
 *                                       A plain link does the same, from this page or another: <a href="#lifecycle-8">step 8</a>,
 *                                       <a href="09-02-serving-llms.html#lifecycle-8">. No page script needed (tools/check.mjs links knows
 *                                       these anchors and checks n against the number of steps). From code: AiLab.scene.open("lifecycle", 8);
 *                                       AiLab.scene.get("lifecycle") = that scene's api.
 *                                       "Reduce motion" on: packets stand still (evenly spaced on their wires), numbers do not count up.
 *                                       Wide layout: nothing below the scene moves when the step changes, the card and the detail box are as
 *                                       tall as their tallest step (a phone's one-column layout: see stableHeight below).
 *                                       More than 12 steps (on a phone: 10): the rail wraps into rows of equal length.
 *                                       Nothing is cut off: the viewBox grows by itself when a tile, label or wire would stick out of it.
 *   spec = {
 *     id: "lifecycle",                  hash prefix (default: the container's id). Must not be the id of an element.
 *     label: "plain text",              aria-label of the picture
 *     size: { w: 620, h: 400 },         the wide viewBox. Keep w ≈ 620: the picture is then drawn 1 : 1 and 11px text stays 11px
 *     narrow: "column",                 the phone layout (used at ≤ narrowBelow px, default 600). USE THIS: the nodes in spec order in ONE column,
 *                                       labels to the right, as tall as it needs. Wires route themselves: neighbors = a straight line, a wire that
 *                                       skips nodes = a detour on the left, a self-loop = a bracket under the tile. So ORDER THE NODES the way the
 *                                       data flows, and put nodes that appear later (hidden) last. Options: { layout: "column", w: 330, x: 60,
 *                                       gap: 104, top: 48, collapse: false, dim: true }. One node somewhere else: its own narrow: { x, y }.
 *                                       One wire: narrow: { via } or narrow: { straight: true }.
 *                                       A hidden node keeps its slot: the gap shows where it will appear. collapse: true = hidden nodes give up
 *                                       their slot and the nodes after them move up (one node only: its own narrow: { collapse: true }); the
 *                                       picture keeps the size of its fullest step. Use it when a gap in the middle reads as "something is missing".
 *                                       dim: wires that are not the current step's are drawn fainter (they all share one narrow strip). A wire is
 *                                       the step's when it carries a flow, has a label / tone / cut, or joins two focus nodes; a step with no
 *                                       flows and no focus dims nothing. dim: false = never.
 *                                       By hand instead: narrow: { w: 330, h: 500 } and narrow: { x, y } on EVERY node.
 *                                       No narrow = the wide picture, scrolling sideways inside its own box.
 *     nodes: [ { id: "gpu", x: 528, y: 196,        center of the tile, in viewBox units
 *                kind: "param",                    its color: a CSS variable name (data · param · pred · loss · grad · neutral · vec2 …)
 *                icon: "gpu",                      a key of AiLab.scene.icons (client user server gpu queue proxy shield db doc model tool search
 *                                                  loop chat image memory clock table target knobs cloud text bolt), or your own 24×24 path "M…"
 *                shape: "box",                     "box" (default) · "flat" (a low slab) · "cylinder" (a store)
 *                label: "GPU", sub: "vLLM",        plain text (drawn in the SVG). Keep both short: ≤ 14 and ≤ 22 characters
 *                subKind: "grad",                  the sub-label's own color, a CSS variable name like kind (default: none = the usual dim text).
 *                                                  For a sub-label that names a colored quantity ("× λ = 0.1"). Red (tone: "loss") still wins
 *                labelAt: "below",                 "below" (wide default) · "above" · "right" (narrow default) · "left"
 *                bar: { label: "KV cache", kind: "vec2", w: 96 },     a gauge; a step fills it with state.nodes.gpu.bar (0 … 1)
 *                queue: { kind: "data", cols: 8, rows: 2 },           waiting items as small squares; a step sets state.nodes.gpu.queue (a count)
 *                badgeAt: [dx, dy], barAt: [dx, dy], queueAt: [dx, dy],   move one of them (offsets from the tile's center; default: stacked by the label)
 *                narrow: { labelAt, badgeAt, barAt, queueAt, x, y } } ],   the phone layout's own options (the wide ones are NOT reused there);
 *                                                  x and y only to take the node out of the column
 *     wires: [ { id: "q-gpu", from: "queue", to: "gpu",               drawn from tile edge to tile edge, arrowhead at "to"
 *                both: true,                       two-way: an arrowhead at each end, and each direction's packets keep to their own side
 *                via: [[604, 168], [604, 226]],    corner points
 *                loop: "right",                    from === to = a self-loop (a decode loop, a retry): a bracket on this side of the tile.
 *                                                  "right" (default) · "left" · "below" · "above". Or your own shape: from === to + two via points
 *                dashed: true, arrow: false,
 *                labelAt: 0.5, labelOffset: [0, -14], labelAnchor: "middle",    where a step's label pill sits (share of the wire's length + offset)
 *                narrow: { via, straight, loop, labelAt, labelOffset, labelAnchor } } ],   narrow: the wide via is NOT reused. Column layout:
 *                                                  all optional. straight: true = one straight line from tile to tile instead of a detour
 *                                                  lane: for a wire that only skips slots that are empty while it is shown (hidden nodes).
 *                                                  via: [] does the same (any via, also an empty one, takes the wire out of the routing).
 *                                                  Its label then sits at the middle of the line, to the right. A self-loop in the column
 *                                                  is a small bracket under the tile's left half, clear of the wire to the next node
 *     packets: { req: { kind: "data", label: "request" }, tok: { kind: "pred", label: "generated token" } },
 *                                       the dot colors and their meaning: this is the legend under the picture (label: html)
 *     legend: [ { kind: "vec2", label: "KV cache", shape: "bar" } ],    more legend entries. shape: "square" (default) · "bar" · "dot"
 *     metrics: [ { id: "ttft", label: "TTFT", unit: "ms", digits: 0, kind: "pred", format: (v) => "text" } ],     the numbers strip.
 *                                       kind: only when the number IS data / a prediction / …; leave it out for times, counts and settings
 *                                       (a plain tile). Never kind: "loss": a tile is red only in a step that sets tone: "loss" on it.
 *                                       digits: decimals of a number that has any left after rounding; a whole number prints whole (32, not 32.0). fixed: true =
 *                                       always that many decimals (a loss column: 1.000). format: your own text for the number; the unit is
 *                                       added after it (leave unit out, or end your text with it, if you write the unit yourself).
 *                                       label: html, shown in capitals; Greek letters keep their case (τ, η). A long label or value shrinks to
 *                                       fit its tile (a phone at 390px shows 3 tiles in a row: a label fits about 12 characters at full size and 14 at its smallest,
 *                                       a value about 9 and 14); then a label wraps
 *                                       onto a second line and a value ends in "…". Aim for label ≤ 12, value with unit ≤ 10 characters.
 *     detailTitle: "On the wire", detailClass: "wire",                a box under the picture for each step's detail html (shown if any step has one).
 *                                       Shared span colors inside it, no page CSS needed: <span class="in"> data · "out" prediction · "par"
 *                                       parameters · "srv" infrastructure · "kv" cache · "bad" error.
 *                                       detailClass: "code" = a code listing (keeps its indentation, scrolls sideways): write every line as
 *                                       <span class="ln">…</span>, joined by "\n". "ln on" = the current line, "ln new" = an added line,
 *                                       "ln cut" = struck out, "ln bad" = the faulty line (model: 03-05 §9)
 *     state: { … },                     the base state, same shape as a step's state. Every step starts from it (steps do NOT pile up)
 *     steps: [ {
 *       name: "Prefill",                short: shown under the rail dot and on the Next button (≤ 10 characters)
 *       tag: "step",                    "step" · "technique" · "problem" (red: break it) · "fix" · "idea" (key idea)
 *       title: "html", body: "html" or ["html", …] (2 to 4 short sentences), tip: "html" or { label: "Good to know", html },
 *       changes: [ ["+", "html: something new"], ["~", "TTFT 8 → 3,244 ms"], ["-", "html: gone"], ["!", "html: broken"] ],
 *       metrics: { ttft: 8, tpot: "–", total: { value: 3244, tone: "loss" } },      a number counts up from the value shown before;
 *                                       a tile whose value differs from the step before is highlighted; tone "loss" = red tile
 *       detail: "html",
 *       state: {
 *         focus: ["api", "gpu"],        the nodes of this step; all others are dimmed (none given = all lit)
 *         nodes: { gpu: { badge: "prefill", tone: "loss" (the tile turns this color; "loss" also pulses), badgeTone: "pred",
 *                         label: "new name", sub: "new sub-label",       both only for this step (plain text)
 *                         subKind: "pred",                               the sub-label's color in this step ("" = none)
 *                         bar: 0.44, barText: "14 tokens · 168 KB", queue: 118, queueText: "waiting", queueKind: "loss",
 *                         hidden: true } },                      hidden: not in the picture in this step (its wires go with it)
 *         wires: { "q-gpu": { label: "14 token ids", tone: "loss", cut: true, hidden: true } },
 *                                       A component that joins later (a second replica, a guardrail, a reranker): hidden: true in the BASE state,
 *                                       hidden: false in the steps that have it. It fades in when you come from a step where it was hidden.
 *         flows: [ { path: ["c-p", "p-api"], packet: "req", count: 2, period: 2.4 } ],
 *                                       dots that loop along one wire (wire: "id") or several in a row (path). "-id" = against the wire's direction;
 *                                       reverse: true = the whole path backwards. count dots, one loop every period seconds, phase 0 … 1,
 *                                       spread 1 = evenly spaced, 0.2 = one clump (a burst). Wires that carry a flow are drawn brighter.
 *                  { path: ["x-m", "m-l"], packet: "x", once: true, delay: 1.5, period: 2, hold: true } ],
 *                                       once: true = ONE trip: the dots start delay seconds after the step opens (or after Replay), travel for
 *                                       period seconds, then are gone (hold: true = they stay at the end). count defaults to 1. A sequence =
 *                                       several once-flows with growing delays (forward 0 s → loss 2 s → gradient back 3 s → update 5 s).
 *         cycle: 8,                     play this step's once-flows again every 8 seconds (leave out = once, until Replay)
 *       } } ],
 *     start: 0, narrowBelow: 600,
 *     stableHeight: true,               true = wide layout (card beside the picture, > 860px): the card and the detail box are as tall as their
 *                                       tallest step, so the page below never moves. One column (≤ 860px, a phone): as tall as the current
 *                                       step, because the tallest step would leave up to half a screen of empty box under a short one; Back /
 *                                       Next are above the card there and do not move. "always" = reserve the tallest step on a phone too.
 *                                       false = never reserve
 *     onStep: (step, index, api) => { … }     your page's own side effects
 *   }
 *   Example:
 *     AiLab.scene($("demo"), { id: "demo", label: "A client calls a server", narrow: "column",
 *       nodes: [{ id: "c", x: 150, y: 200, kind: "data", icon: "client", label: "Client" },
 *               { id: "s", x: 400, y: 200, kind: "neutral", icon: "server", label: "Server", queue: { kind: "data" } },
 *               { id: "s2", x: 400, y: 80, kind: "neutral", icon: "server", label: "Server 2" }],
 *       wires: [{ id: "c-s", from: "c", to: "s", both: true }, { id: "c-s2", from: "c", to: "s2", both: true }, { id: "retry", from: "c", to: "c", loop: "left" }],
 *       packets: { req: { kind: "data", label: "request" }, res: { kind: "pred", label: "response" } },
 *       metrics: [{ id: "lat", label: "Latency", unit: "ms" }],
 *       state: { nodes: { s2: { hidden: true } } },
 *       steps: [{ name: "Ask", title: "The request", body: "One GET, once.", metrics: { lat: 20 }, state: { flows: [{ wire: "c-s", packet: "req", once: true }] } },
 *               { name: "Answer", title: "The response", body: "200 OK.", changes: [["+", "a response"]], metrics: { lat: 40 },
 *                 state: { cycle: 4, flows: [{ wire: "c-s", packet: "req", once: true, period: 1 }, { wire: "-c-s", packet: "res", once: true, delay: 1, period: 1 }] } },
 *               { name: "Overload", tag: "problem", title: "Too many", body: "Requests wait.", changes: [["~", "Latency 40 → 900 ms"]],
 *                 metrics: { lat: { value: 900, tone: "loss" } },
 *                 state: { nodes: { s: { tone: "loss", badge: "busy", queue: 14 } }, flows: [{ wire: "c-s", packet: "req", count: 6 }, { wire: "retry", packet: "req", count: 2 }] } },
 *               { name: "Scale out", tag: "fix", title: "A second server", body: "Half the load each.", changes: [["+", "Server 2"], ["~", "Latency 900 → 40 ms"]],
 *                 metrics: { lat: 40 },
 *                 state: { nodes: { s2: { hidden: false, badge: "new" } }, flows: [{ wire: "c-s", packet: "req" }, { wire: "c-s2", packet: "req", phase: 0.5 }] } }] });
 *   Rules: colors follow STUDY.md (a node's kind says what it IS: data source = data, model / weights = param, infra = neutral …); every
 *     packet kind is in packets (so it is in the legend); page-only colors also go in the page's colorkey. Red = loss / error only: a metric
 *     tile, node or wire is red through tone: "loss" in the step where something is wrong. Label every PROBLEM step with tag "problem"
 *     and follow it with a "fix". Texts in the picture are plain text; card texts are html. Look at it at 390px: every label readable.
 *   CSS: SCENE in style.css (everything is .scene / .sc-…).
 *
 * Small helpers:
 *   AiLab.$(id)                         document.getElementById. Given an element, it returns that element
 *   AiLab.setText(id, text)             set textContent                AiLab.setHtml(id, html) sets innerHTML
 *                                       id = an id ("out") or the element itself: setText(cell, "3") works too
 *   AiLab.keepCase(root = document)     table headers (<th>) are shown in capitals by CSS; Greek letters in them keep their case
 *                                       (γ must not become Γ, λ not Λ). Runs by itself, also for tables a script builds later:
 *                                       you never need to call it. It puts each Greek run in <span class="keep-case">,
 *                                       and so the letter a <sub> / <sup> hangs on (x in xᵢ). style.css keeps <code>, <var>,
 *                                       <sub>, <sup>, .mexpr and .formula in a header as written
 *   AiLab.svg(tag, attrs, parent)       create an SVG element
 *   AiLab.el(tag, className, html)      create an HTML element
 *   AiLab.esc(text)                     text → safe HTML (& < > " escaped)
 *   AiLab.chip(text, cls = "")          one token chip, as an HTML string:  <span class="tok cls">text</span>   (text is escaped)
 *                                       a leading "_" is the space marker and is dimmed:  chip("_fast") → <i class="sp">_</i>fast
 *                                       cls: extra classes, space-separated: "tk0" … "tk5" (force a color), "special", "unk",
 *                                            "byte", "ghost", "hit", "fresh", or your page's own
 *                                       put chips in <span class="toks">…</span>: there the 6 colors cycle by position
 *                                       setHtml("row", tokens.map((t) => chip(t)).join(""))
 *                                       CSS: .toks .tok .tok-id in style.css (TOKEN CHIPS). Needs no browser.
 *   AiLab.fmt(n, digits)                number → fixed string with a real minus sign:  −1.5 → "−1.50"
 *   AiLab.num(n, digits)                like fmt, without trailing zeros:  3 → "3", 0.6 → "0.6", −1.25 → "−1.25"
 *   AiLab.signed(n, digits)             like fmt, negatives in brackets (for formulas):  −1.5 → "(−1.50)"
 *   AiLab.clamp(v, lo, hi)              keep v between lo and hi
 *   AiLab.smoothstep(t)                 ease-in-out for t in 0..1
 *   AiLab.pointerToSvg(svg, event)      mouse / touch position → { x, y } in viewBox units
 *   AiLab.pointerToData(svg, plot, event, win)
 *                                       mouse / touch position → [x, y] in plot units, clamped to the plot
 *                                       win: { xMin, xMax, yMin, yMax } if it is not the plot's own window
 *   AiLab.rng(seed)                     seeded random numbers (same seed = same numbers, every reload)
 *                                       const r = AiLab.rng(7);  r() → 0..1   r.normal() → bell curve, mean 0, std 1
 *   AiLab.shuffled(n, seedOrRng)        a random order of 0 … n−1
 *   AiLab.sleep(ms)                     promise that resolves after ms
 *
 * Math (pure functions, also usable from node for tests):
 *   AiLab.math.predict(w, b, x)         ŷ = w·x + b
 *   AiLab.math.mse(points, w, b)        (1/n) Σ (ŷ − y)²           points: [{ x, y }]
 *   AiLab.math.gradient(points, w, b)   { dw: (2/n) Σ (ŷ − y)·x,  db: (2/n) Σ (ŷ − y) }
 *   AiLab.math.gdStep(points, w, b, lr) one gradient-descent step → { w, b, dw, db }
 *   AiLab.math.bestFit(points)          exact least-squares answer → { w, b }
 *   AiLab.math.leastSquares(rows, targets)
 *                                       exact least squares for any number of features (normal equation) → [w1, w2, …]
 *                                       rows: [[x1, x2, 1], …]  (add the 1 for the bias yourself)
 *   AiLab.math.mean(list)               average
 *   AiLab.math.sigmoid(z)               1 / (1 + e^−z)
 *
 * QUIZ — the lesson's self-test. No scores, nothing stored. How to write one: docs/briefs/quiz-pass.md.
 *   AiLab.quiz(container, questions)
 *   questions: [ { tag: "what", prompt: "html", options: [ { text: "html", correct: true, explain: "html" }, … ] },      multiple choice:
 *                                       exactly one correct option; after a click EVERY option shows its own explain, and "Try again" clears it
 *                { tag: "scenario", prompt: "html", hint: "html", reveal: "html: the model answer" } ]                  think, then reveal
 *   tag = which question it trains: what · why · where · how · notfor · scenario.
 *   THE ORDER OF THE OPTIONS IS THE WIDGET'S: write them in any order (the right one first is fine). The widget shows them in a
 *   stable order seeded from the prompt, and spreads the right ones: four questions in a row have it in four different places. So
 *   never name an option by its place or letter ("the first option", "answer B", "all of the above"). AiLab.quiz.order(questions) → the
 *   orders (Node too); node tools/check.mjs quiz checks the pages.
 *   CSS: QUIZ in style.css (.quiz, .quiz-…).
 */
const AiLab = (() => {
  /* ── Math ───────────────────────────────────────────── */
  const math = {
    predict: (w, b, x) => w * x + b,

    mse(points, w, b) {
      let sum = 0;
      for (const p of points) { const error = w * p.x + b - p.y; sum += error * error; }
      return sum / points.length;
    },

    gradient(points, w, b) {
      let dw = 0, db = 0;
      for (const p of points) {
        const error = w * p.x + b - p.y; // ŷ − y
        dw += error * p.x;
        db += error;
      }
      const scale = 2 / points.length;
      return { dw: dw * scale, db: db * scale };
    },

    gdStep(points, w, b, learningRate) {
      const { dw, db } = math.gradient(points, w, b);
      return { w: w - learningRate * dw, b: b - learningRate * db, dw, db };
    },

    bestFit(points) {
      const n = points.length;
      const meanX = points.reduce((s, p) => s + p.x, 0) / n;
      const meanY = points.reduce((s, p) => s + p.y, 0) / n;
      let covariance = 0, variance = 0;
      for (const p of points) {
        covariance += (p.x - meanX) * (p.y - meanY);
        variance += (p.x - meanX) ** 2;
      }
      const w = covariance / variance;
      return { w, b: meanY - w * meanX };
    },

    /* Normal equation: solve (FᵀF) w = Fᵀy with Gauss elimination. */
    leastSquares(rows, targets) {
      const d = rows[0].length;
      const M = Array.from({ length: d }, (_, i) => Array.from({ length: d + 1 }, (_, j) =>
        j < d ? rows.reduce((s, r) => s + r[i] * r[j], 0) : rows.reduce((s, r, k) => s + r[i] * targets[k], 0)));
      for (let col = 0; col < d; col += 1) {
        let pivot = col;
        for (let r = col + 1; r < d; r += 1) if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
        [M[col], M[pivot]] = [M[pivot], M[col]];
        for (let r = 0; r < d; r += 1) {
          if (r === col) continue;
          const factor = M[r][col] / M[col][col];
          for (let c = col; c <= d; c += 1) M[r][c] -= factor * M[col][c];
        }
      }
      return M.map((row, i) => row[d] / row[i]);
    },

    mean: (values) => values.reduce((s, v) => s + v, 0) / values.length,
    sigmoid: (z) => 1 / (1 + Math.exp(-z)),
  };

  /* ── Seeded random numbers (mulberry32) ─────────────── */
  function rng(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
    return next;
  }

  /* A random order of 0 … n−1 (Fisher–Yates). random = a seed, or a generator from rng() to keep drawing from. */
  function shuffled(n, random) {
    const r = typeof random === "function" ? random : rng(random);
    const order = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i -= 1) {
      const j = Math.floor(r() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }

  /* ── Small helpers ──────────────────────────────────── */
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function fmt(value, digits = 2) {
    if (!Number.isFinite(value)) return "∞";
    const text = Math.abs(value).toFixed(digits);
    return (value < 0 && Number(text) !== 0 ? "−" : "") + text;
  }

  /* number → short string: 3 → "3", 0.6 → "0.6", −1.25 → "−1.25" */
  function num(value, digits = 2) {
    const text = fmt(value, digits);
    return text.includes(".") ? text.replace(/\.?0+$/, "") : text;
  }
  const signed = (value, digits = 2) => (value < 0 ? `(${fmt(value, digits)})` : fmt(value, digits));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const smoothstep = (t) => t * t * (3 - 2 * t);
  /* an id or the element itself: $("out") and $(outElement) give the same element (so setText / setHtml take both) */
  const $ = (id) => (id && id.nodeType ? id : document.getElementById(id));
  const setText = (id, text) => { $(id).textContent = text; };
  const setHtml = (id, html) => { $(id).innerHTML = html; };
  const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* <th> is uppercased by style.css. Greek letters keep their case (γ must not become Γ, λ not Λ, η not Η, τ not Τ): each run of
   * Greek letters (with its accents; also the micro sign µ) gets <span class="keep-case">. The text nodes a page script may hold
   * stay in the page (they are split, not replaced). */
  const GREEK = /[\u00b5\u0370-\u03ff\u1f00-\u1fff][\u0300-\u036f\u00b5\u0370-\u03ff\u1f00-\u1fff]*/;
  function keepCaseIn(th) {
    /* the letter a subscript / superscript hangs on keeps its case too (x in xᵢ, e in e^coef): the last 1–3 characters before it.
     * (style.css keeps <sub>, <sup>, <var>, <code>, .mexpr and .formula themselves as written) */
    for (const script of th.querySelectorAll("sub, sup")) {
      const before = script.previousSibling;
      if (!before || before.nodeType !== 3 || before.parentElement.closest(".keep-case")) continue;
      const m = /(?:^|[\s\d()[\]{}=+\-−·×\/|,:;])([^\s\d()[\]{}=+\-−·×\/|,:;]{1,3})$/.exec(before.data);   // a short token, not the end of a word
      if (!m || m[1] === m[1].toUpperCase()) continue;
      const at = before.data.length - m[1].length, base = at ? before.splitText(at) : before, span = document.createElement("span");
      span.className = "keep-case";
      base.parentNode.insertBefore(span, base);
      span.appendChild(base);
    }
    if (!GREEK.test(th.textContent)) return;
    const walker = document.createTreeWalker(th, NodeFilter.SHOW_TEXT), nodes = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (!node.parentElement.closest(".keep-case")) nodes.push(node);
    for (let node of nodes) {
      for (let m = GREEK.exec(node.data); m; m = GREEK.exec(node.data)) {
        const greek = m.index ? node.splitText(m.index) : node, rest = greek.data.length > m[0].length ? greek.splitText(m[0].length) : null;
        const span = document.createElement("span");
        span.className = "keep-case";
        greek.parentNode.insertBefore(span, greek);
        span.appendChild(greek);
        if (!rest) break;
        node = rest;
      }
    }
  }
  function keepCase(root = document) {
    if (root.nodeType === 1 && root.closest("th")) keepCaseIn(root.closest("th"));
    else if (root.querySelectorAll) root.querySelectorAll("th").forEach(keepCaseIn);
  }
  if (typeof document !== "undefined" && typeof MutationObserver !== "undefined") {
    const start = () => {
      keepCase(document);
      /* tables a script builds or rewrites later */
      new MutationObserver((records) => {
        for (const record of records) {
          const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
          const th = target && target.closest("th");
          if (th) { keepCaseIn(th); continue; }
          for (const node of record.addedNodes) if (node.nodeType === 1 && (node.tagName === "TH" || node.getElementsByTagName("th").length)) keepCase(node);
        }
      }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  }

  function el(tag, className, html) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function svg(tag, attrs = {}, parent) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (parent) parent.append(node);
    return node;
  }

  /* ── Stepper ──────────────────────────────────────────
   * steps: [{ title, html }]
   * onEnter(step, index) is called whenever a step is shown (run your animation there).
   */
  function stepper(container, steps, onEnter = () => {}) {
    container.innerHTML = `
      <div class="btn-row">
        <button data-action="back">◀ Back</button>
        <button class="primary" data-action="next">Next ▶</button>
        <button data-action="replay">↻ Replay step</button>
        <button data-action="play">▶▶ Play all</button>
        <span class="stepper-count"></span>
      </div>
      <div class="stepper-panel"><h4></h4><div class="stepper-body"></div></div>`;
    const title = container.querySelector("h4");
    const body = container.querySelector(".stepper-body");
    const counter = container.querySelector(".stepper-count");
    const backButton = container.querySelector('[data-action="back"]');
    const nextButton = container.querySelector('[data-action="next"]');
    let index = 0;
    let playToken = 0; // bump to cancel a running "Play all"

    async function show(newIndex) {
      index = Math.max(0, Math.min(steps.length - 1, newIndex));
      const step = steps[index];
      title.textContent = step.title;
      body.innerHTML = step.html;
      counter.textContent = `step ${index + 1} / ${steps.length}`;
      backButton.disabled = index === 0;
      nextButton.disabled = index === steps.length - 1;
      await onEnter(step, index);
    }

    container.addEventListener("click", async (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const action = button.dataset.action;
      playToken += 1;
      const myToken = playToken;
      if (action === "back") show(index - 1);
      if (action === "next") show(index + 1);
      if (action === "replay") show(index);
      if (action === "play") {
        for (let i = 0; i < steps.length && myToken === playToken; i += 1) {
          await show(i);
          await sleep(steps[i].hold || 2200);
        }
      }
    });

    show(0);
    return { show, get index() { return index; } };
  }

  /* ── Slider ───────────────────────────────────────────
   * Builds:  <div class="control c-param"><label><span><b>w</b> slope</span><output>2.00</output></label>
   *          <input type="range"></div>
   */
  function slider(container, options) {
    const { label = "", symbol = "", kind = "neutral", min = 0, max = 1, step = 0.01, value = 0,
            format = (v) => fmt(v, 2), onInput = () => {} } = options;
    container.classList.add("control", `c-${kind}`);
    container.innerHTML = `<label><span>${symbol ? `<b>${symbol}</b> ` : ""}${label}</span><output></output></label>
      <input type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${symbol} ${label}">`;
    const input = container.querySelector("input");
    const output = container.querySelector("output");
    const show = () => { output.textContent = format(Number(input.value)); };
    input.addEventListener("input", () => { show(); onInput(Number(input.value)); });
    show();
    return {
      input,
      get value() { return Number(input.value); },
      /* set(v) moves the thumb and updates the readout. It does NOT call onInput. */
      set(newValue) { input.value = newValue; show(); },
      reset() { input.value = value; show(); },
    };
  }

  /* ── Plot ─────────────────────────────────────────────
   * The <svg> must have a viewBox. Returns scale functions and a clipped <g> to draw into.
   */
  /* The left pad when the page gives none: room for the widest y tick label and, left of it, the rotated y-axis title.
   * In viewBox units, for the PHONE font sizes of style.css (they are the bigger ones, so the desktop sizes fit too):
   *   tick labels: 17 units, monospace = 10.2 per character, right-aligned 7 left of the axis
   *   y title: 18 units, rotated, baseline at x = 13: its right edge (the descenders) is at about 17.4
   * The usual 46 stays while the two keep at least 1 unit apart (ticks of 1–2 characters, or up to 3 with no title);
   * wider ticks get their width + a gap of 3. Counted from the text (one monospace cell per character, also for superscripts and
   * subscripts: 10⁻⁸ = 4), so it also works in a hidden panel. Where the reader's monospace font has no glyph for a character
   * (⁻ ⁸ ₂ √ … then come from a fallback font, often wider), the label is also measured on a canvas and the wider value counts. */
  const PLOT_PAD_LEFT = 46, TICK_CHAR = 17 * 0.6, TICK_GAP = 7, Y_TITLE_RIGHT = 17.4;
  let tickRuler;     // a 2-D canvas context set to the phone tick font; null where there is no canvas (Node)
  function tickWidth(label) {
    const text = String(label ?? ""), counted = [...text].length * TICK_CHAR;
    if (/^[\x20-\x7e]*$/.test(text)) return counted;                     // plain ASCII: every monospace font has it
    if (tickRuler === undefined) {
      try {
        tickRuler = document.createElement("canvas").getContext("2d");
        tickRuler.font = `17px ${getComputedStyle(document.documentElement).getPropertyValue("--mono").trim() || "monospace"}`;
      } catch (error) { tickRuler = null; }
    }
    return tickRuler ? Math.max(counted, tickRuler.measureText(text).width) : counted;
  }
  function autoPadLeft(tickLabels, yLabel) {
    const widest = Math.max(0, ...tickLabels.map(tickWidth));
    const tight = (yLabel ? Y_TITLE_RIGHT : 0) + widest + TICK_GAP;
    return tight + 1 <= PLOT_PAD_LEFT ? PLOT_PAD_LEFT : Math.round(tight + 3);
  }
  function plot(svgNode, options) {
    const { xMin, xMax, yMin, yMax, xTicks = [], yTicks = [], xLabel = "", yLabel = "", yLog = false } = options;
    const tickAt = (tick) => (typeof tick === "object" ? tick.at : tick);
    const tickLabel = (tick) => (typeof tick === "object" ? tick.label : tick);
    const pad = { left: autoPadLeft(yTicks.map(tickLabel), yLabel), right: 14, top: 14, bottom: 40, ...options.pad };
    const [, , width, height] = svgNode.getAttribute("viewBox").split(/\s+/).map(Number);
    /* log axis: work in log₁₀ units; values outside yMin … yMax sit on the edge */
    const scaleY = yLog ? (v) => Math.log10(clamp(v, yMin, yMax)) : (v) => v;
    const yLow = scaleY(yMin), yHigh = scaleY(yMax);
    const x = (v) => pad.left + ((v - xMin) / (xMax - xMin)) * (width - pad.left - pad.right);
    const y = (v) => height - pad.bottom - ((scaleY(v) - yLow) / (yHigh - yLow)) * (height - pad.top - pad.bottom);

    for (const tick of xTicks) {
      const at = tickAt(tick);
      svg("line", { class: "gridline", x1: x(at), x2: x(at), y1: y(yMin), y2: y(yMax) }, svgNode);
      svg("text", { class: "tick", x: x(at), y: y(yMin) + 15, "text-anchor": "middle" }, svgNode).textContent = tickLabel(tick);
    }
    for (const tick of yTicks) {
      const at = tickAt(tick);
      svg("line", { class: "gridline", x1: x(xMin), x2: x(xMax), y1: y(at), y2: y(at) }, svgNode);
      svg("text", { class: "tick", x: x(xMin) - 7, y: y(at) + 4, "text-anchor": "end" }, svgNode).textContent = tickLabel(tick);
    }
    svg("path", { class: "axis", d: `M${x(xMin)},${y(yMax)} V${y(yMin)} H${x(xMax)}` }, svgNode);
    if (xLabel) svg("text", { class: "axis-label", x: x((xMin + xMax) / 2), y: height - 6, "text-anchor": "middle" }, svgNode).textContent = xLabel;
    if (yLabel) {
      const cy = yLog ? (y(yMin) + y(yMax)) / 2 : y((yMin + yMax) / 2);
      svg("text", { class: "axis-label", x: 13, y: cy, "text-anchor": "middle", transform: `rotate(-90 13 ${cy})` }, svgNode).textContent = yLabel;
    }

    plot.count = (plot.count || 0) + 1;
    const clipId = `ailab-clip-${plot.count}`;
    const clip = svg("clipPath", { id: clipId }, svgNode);
    svg("rect", { x: x(xMin), y: y(yMax), width: x(xMax) - x(xMin), height: y(yMin) - y(yMax) }, clip);
    const layer = svg("g", { "clip-path": `url(#${clipId})` }, svgNode);
    return { x, y, layer, width, height, pad, xMin, xMax, yMin, yMax };
  }

  /* ── Pointer position → picture / data coordinates ──── */
  function pointerToSvg(svgNode, event) {
    const point = svgNode.createSVGPoint();
    point.x = event.clientX; point.y = event.clientY;
    return point.matrixTransform(svgNode.getScreenCTM().inverse());
  }
  function pointerToData(svgNode, p, event, win = p) {
    const local = pointerToSvg(svgNode, event);
    const x = win.xMin + (local.x - p.x(win.xMin)) / (p.x(win.xMax) - p.x(win.xMin)) * (win.xMax - win.xMin);
    const y = win.yMin + (p.y(win.yMin) - local.y) / (p.y(win.yMin) - p.y(win.yMax)) * (win.yMax - win.yMin);
    return [clamp(x, win.xMin, win.xMax), clamp(y, win.yMin, win.yMax)];
  }

  /* ── Arrowhead marker ─────────────────────────────────
   * Use:  svg("path", { "marker-end": AiLab.arrowhead() }, layer)   or   marker-end="url(#arrowhead)" in the HTML.
   */
  function arrowhead(options = {}) {
    const { id = "arrowhead", size = 6, refX = 8, fill = "", orient = "auto-start-reverse" } = options;
    if (!document.getElementById(id)) {
      let defs = document.getElementById("ailab-defs");
      if (!defs) {
        const holder = svg("svg", { width: 0, height: 0, style: "position:absolute", "aria-hidden": "true" });
        defs = svg("defs", { id: "ailab-defs" }, holder);
        document.body.prepend(holder);
      }
      const marker = svg("marker", { id, viewBox: "0 0 10 10", refX, refY: 5, markerWidth: size, markerHeight: size, orient }, defs);
      /* context-stroke = the color of the line that uses the marker (gray where a browser lacks it) */
      svg("path", { d: "M0,0 L10,5 L0,10 z", style: fill ? `fill:${fill}` : "fill: var(--text-dim); fill: context-stroke;" }, marker);
    }
    return `url(#${id})`;
  }

  /* ── Scatter + fit line + error bars ────────────────── */
  function fitPicture(svgNode, points, plotOptions) {
    const p = plot(svgNode, plotOptions);
    const errorLines = points.map((h) => svg("line", { class: "err-line", x1: p.x(h.x), x2: p.x(h.x), y1: p.y(h.y), y2: p.y(h.y) }, p.layer));
    const line = svg("line", { class: "fit-line" }, p.layer);
    points.forEach((h) => svg("circle", { class: "pt", cx: p.x(h.x), cy: p.y(h.y), r: 6 }, p.layer));
    function update(w, b) {
      line.setAttribute("x1", p.x(p.xMin)); line.setAttribute("y1", p.y(math.predict(w, b, p.xMin)));
      line.setAttribute("x2", p.x(p.xMax)); line.setAttribute("y2", p.y(math.predict(w, b, p.xMax)));
      points.forEach((h, i) => errorLines[i].setAttribute("y2", p.y(math.predict(w, b, h.x))));
    }
    update.plot = p;
    return update;
  }

  /* ── Loss bowl + contour map ──────────────────────────
   * With two knobs and a squared-error loss, L is exactly quadratic:  L = Lmin + dᵀ H d,  H = FᵀF / n.
   * So every contour line is an ellipse we can draw in closed form. Gradient = 2·H·d. GD is stable while η < 1 / λmax(H).
   */
  function bowl(rows, best, lossMin = 0) {
    const a = math.mean(rows.map((f) => f[0] * f[0])), c = math.mean(rows.map((f) => f[0] * f[1])), d = math.mean(rows.map((f) => f[1] * f[1]));
    const mid = (a + d) / 2, root = Math.sqrt(mid * mid - (a * d - c * c));
    const unit = (lambda) => { const len = Math.hypot(c, lambda - a); return [c / len, (lambda - a) / len]; };
    const q = { a, c, d, big: mid + root, small: mid - root, vBig: unit(mid + root), vSmall: unit(mid - root) };
    const loss = (u, v) => { const du = u - best[0], dv = v - best[1]; return lossMin + q.a * du * du + 2 * q.c * du * dv + q.d * dv * dv; };
    const grad = (u, v) => { const du = u - best[0], dv = v - best[1]; return [2 * (q.a * du + q.c * dv), 2 * (q.c * du + q.d * dv)]; };
    /* point number t (0 … 2π) on the ellipse where the loss equals level */
    const ring = (level, t) => {
      const r = Math.sqrt(Math.max(0, level - lossMin));
      const along = r * Math.cos(t) / Math.sqrt(q.big), across = r * Math.sin(t) / Math.sqrt(q.small);
      return [best[0] + along * q.vBig[0] + across * q.vSmall[0], best[1] + along * q.vBig[1] + across * q.vSmall[1]];
    };
    return { q, best, lossMin, loss, grad, ring, limit: 1 / q.big, kappa: q.big / q.small };
  }

  function heatUrl(cols, rows, win, f, shade, colors = {}) {
    const canvas = document.createElement("canvas");
    canvas.width = cols; canvas.height = rows;
    const ctx = canvas.getContext("2d"), image = ctx.createImageData(cols, rows);
    const low = colors.low || [12, 18, 28], high = colors.high || [140, 38, 44];
    for (let row = 0; row < rows; row += 1) for (let col = 0; col < cols; col += 1) {
      const x = win.xMin + (col + 0.5) / cols * (win.xMax - win.xMin), y = win.yMax - (row + 0.5) / rows * (win.yMax - win.yMin);
      const t = clamp(shade(f(x, y)), 0, 1), k = (row * cols + col) * 4;
      for (let ch = 0; ch < 3; ch += 1) image.data[k + ch] = low[ch] + (high[ch] - low[ch]) * t;
      image.data[k + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
    return canvas.toDataURL();
  }

  /* SVG coordinate with 1 decimal, as a plain string (fmt() would write a typographic minus). */
  const px = (v) => String(Math.round(v * 10) / 10);
  /* attention weight (a softmax output, 0 … 1) → heat color: --heat0 (dark gray) … --heat1 (white); heatInk = readable text color on it */
  const heatColor = (weight) => `color-mix(in srgb, var(--heat1) ${(clamp(weight, 0, 1) * 100).toFixed(1)}%, var(--heat0))`;
  const heatInk = (weight) => (weight > 0.45 ? "#0d1117" : "#e6edf3");

  /* Paints f(x, y) in 0 … 1 as a heatmap (dark → green; colors: { low, high } for other RGB ends) on a <canvas> that sits behind the plot area of the <svg>. Returns paint(f).
     (A canvas, not an <image href="data:…">: no big data URL to rebuild on every frame.) */
  function heatLayer(svgNode, p, win, cols, rows, colors = {}) {
    const wrap = document.createElement("div"), canvas = document.createElement("canvas");
    wrap.style.position = "relative";
    svgNode.parentNode.insertBefore(wrap, svgNode);
    canvas.width = cols; canvas.height = rows;
    const left = p.x(win.xMin), top = p.y(win.yMax), percent = (value, whole) => `${value / whole * 100}%`;
    Object.assign(canvas.style, { position: "absolute", left: percent(left, p.width), top: percent(top, p.height),
      width: percent(p.x(win.xMax) - left, p.width), height: percent(p.y(win.yMin) - top, p.height) });
    wrap.append(canvas, svgNode);
    svgNode.style.position = "relative";
    const ctx = canvas.getContext("2d"), pixels = ctx.createImageData(cols, rows);
    const LOW = colors.low || [12, 18, 28], HIGH = colors.high || [38, 122, 62];
    return (f) => {
      for (let row = 0; row < rows; row += 1) for (let col = 0; col < cols; col += 1) {
        const x = win.xMin + (col + 0.5) / cols * (win.xMax - win.xMin), y = win.yMax - (row + 0.5) / rows * (win.yMax - win.yMin);
        const t = clamp(f(x, y), 0, 1), k = (row * cols + col) * 4;
        for (let ch = 0; ch < 3; ch += 1) pixels.data[k + ch] = LOW[ch] + (HIGH[ch] - LOW[ch]) * t;
        pixels.data[k + 3] = 255;
      }
      ctx.putImageData(pixels, 0, 0);
    };
  }

  /* ── AiLab.Net: tiny fully-connected network: hidden layers use one activation, the output neuron is a sigmoid. */
  const Net = {
    /* each activation: f(z), and its slope d(a) written with the OUTPUT a = f(z) */
    acts: {
      tanh: { f: Math.tanh, d: (a) => 1 - a * a },
      sigmoid: { f: (z) => 1 / (1 + Math.exp(-z)), d: (a) => a * (1 - a) },
      relu: { f: (z) => Math.max(0, z), d: (a) => (a > 0 ? 1 : 0) },
    },
    /* sizes = [2, 3, 1]. W[l][i][j] = weight from input j to neuron i of layer l. */
    create(sizes, random, hidden = "tanh", scale = 1) {
      const W = [], b = [];
      for (let l = 1; l < sizes.length; l += 1) {
        const spread = scale * Math.sqrt(1 / sizes[l - 1]);
        W.push(Array.from({ length: sizes[l] }, () => Array.from({ length: sizes[l - 1] }, () => random.normal() * spread)));
        b.push(new Array(sizes[l]).fill(0));
      }
      return { sizes, hidden, W, b };
    },
    /* forward pass → [x, h¹, h², …, ŷ]  (every layer's output) */
    forward(net, x) {
      const outs = [x], last = net.W.length - 1;
      for (let l = 0; l <= last; l += 1) {
        const f = l === last ? Net.acts.sigmoid.f : Net.acts[net.hidden].f, input = outs[l];
        outs.push(net.W[l].map((row, i) => f(row.reduce((sum, w, j) => sum + w * input[j], net.b[l][i]))));
      }
      return outs;
    },
    predict: (net, x) => { const outs = Net.forward(net, x); return outs[outs.length - 1][0]; },
    /* mean cross-entropy over data [{ x: [..], y: 0 | 1 }] */
    loss(net, data) {
      let total = 0;
      for (const row of data) {
        const p = Math.min(1 - 1e-12, Math.max(1e-12, Net.predict(net, row.x)));
        total -= row.y * Math.log(p) + (1 - row.y) * Math.log(1 - p);
      }
      return total / data.length;
    },
    /* backprop → { loss, dW, db }, averaged over the data */
    grads(net, data) {
      const dW = net.W.map((layer) => layer.map((row) => row.map(() => 0))), db = net.b.map((layer) => layer.map(() => 0));
      const slope = Net.acts[net.hidden].d;
      for (const row of data) {
        const outs = Net.forward(net, row.x);
        let delta = [outs[outs.length - 1][0] - row.y];           // sigmoid + cross-entropy: δ = ŷ − y
        for (let l = net.W.length - 1; l >= 0; l -= 1) {
          const input = outs[l], before = new Array(input.length).fill(0);
          for (let i = 0; i < delta.length; i += 1) {
            db[l][i] += delta[i] / data.length;
            for (let j = 0; j < input.length; j += 1) {
              dW[l][i][j] += delta[i] * input[j] / data.length;     // dL/dW = δ · inputᵀ
              before[j] += net.W[l][i][j] * delta[i];               // Wᵀ δ
            }
          }
          delta = l > 0 ? before.map((value, j) => value * slope(input[j])) : before;   // ⊙ act′
        }
      }
      return { loss: Net.loss(net, data), dW, db };
    },
    count: (sizes) => sizes.slice(1).reduce((sum, n, l) => sum + n * sizes[l] + n, 0),
  };

  function contourMap(svgNode, theBowl, options) {
    const { levels, steps = 160, heat = "", labels = null, ...plotOptions } = options;
    const p = plot(svgNode, plotOptions);
    const { xMin, xMax, yMin, yMax } = p;
    if (heat) svg("image", { href: heat, x: p.x(xMin), y: p.y(yMax), width: p.x(xMax) - p.x(xMin),
      height: p.y(yMin) - p.y(yMax), preserveAspectRatio: "none" }, p.layer);
    for (const level of levels) {
      const points = [];
      for (let i = 0; i <= steps; i += 1) { const c = theBowl.ring(level, (i / steps) * 2 * Math.PI); points.push(`${p.x(c[0])},${p.y(c[1])}`); }
      svg("polyline", { class: "contour", points: points.join(" ") }, p.layer);
      /* one "L=…" tag per ellipse: at the first of the given angles that is safely inside the picture */
      for (const t of labels ? labels.angles : []) {
        const c = theBowl.ring(level, t), inset = labels.inset;
        if (c[0] > xMin + inset.left && c[0] < xMax - inset.right && c[1] > yMin + inset.bottom && c[1] < yMax - inset.top) {
          svg("text", { class: "contour-label", x: p.x(c[0]) + 4, y: p.y(c[1]) - 4 }, p.layer).textContent = `L=${level}`;
          break;
        }
      }
    }
    svg("text", { class: "best-mark", x: p.x(theBowl.best[0]), y: p.y(theBowl.best[1]) + 6, "text-anchor": "middle" }, p.layer).textContent = "★";
    p.toData = (event) => pointerToData(svgNode, p, event);
    p.pt = (point) => `${p.x(point[0])},${p.y(point[1])}`;
    return p;
  }

  /* ── Vector grid ──────────────────────────────────────
   * Coordinates are MATH units (y points up). See the header for arrow() and handle().
   */
  function vecGrid(svgNode, options = {}) {
    const { xMin = -5, xMax = 5, yMin = -5, yMax = 5, unit = 44, pad = 22 } = options;
    const width = (xMax - xMin) * unit + 2 * pad, height = (yMax - yMin) * unit + 2 * pad;
    svgNode.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const X = (v) => pad + (v - xMin) * unit;
    const Y = (v) => pad + (yMax - v) * unit;
    for (let i = Math.ceil(xMin); i <= xMax; i += 1) {
      svg("line", { class: "gridline", x1: X(i), x2: X(i), y1: Y(yMin), y2: Y(yMax) }, svgNode);
      if (i !== 0) svg("text", { class: "tick", x: X(i), y: Y(0) + 17, "text-anchor": "middle" }, svgNode).textContent = fmt(i, 0);
    }
    for (let i = Math.ceil(yMin); i <= yMax; i += 1) {
      svg("line", { class: "gridline", x1: X(xMin), x2: X(xMax), y1: Y(i), y2: Y(i) }, svgNode);
      if (i !== 0) svg("text", { class: "tick", x: X(0) - 7, y: Y(i) + 5, "text-anchor": "end" }, svgNode).textContent = fmt(i, 0);
    }
    svg("line", { class: "grid-axis", x1: X(xMin), x2: X(xMax), y1: Y(0), y2: Y(0) }, svgNode);
    svg("line", { class: "grid-axis", x1: X(0), x2: X(0), y1: Y(yMin), y2: Y(yMax) }, svgNode);
    const layer = svg("g", {}, svgNode);
    const handleLayer = svg("g", {}, svgNode);

    function arrow(cls, parent = layer) {
      const g = svg("g", { class: `vec ${cls}` }, parent);
      const line = svg("line", {}, g), head = svg("polygon", {}, g);
      const text = svg("text", { "text-anchor": "middle" }, g);
      return { g, set(x0, y0, x1, y1, label = "") {
        const ax = X(x0), ay = Y(y0), bx = X(x1), by = Y(y1);
        const length = Math.hypot(bx - ax, by - ay);
        let ux = 0, uy = -1, cx = bx, cy = by;
        if (length < 2) {
          head.setAttribute("points", "");
        } else {
          ux = (bx - ax) / length; uy = (by - ay) / length;
          const size = Math.min(15, length * 0.6);
          cx = bx - ux * size; cy = by - uy * size;
          head.setAttribute("points", `${bx},${by} ${cx - uy * size * 0.5},${cy + ux * size * 0.5} ${cx + uy * size * 0.5},${cy - ux * size * 0.5}`);
        }
        line.setAttribute("x1", ax); line.setAttribute("y1", ay);
        line.setAttribute("x2", cx); line.setAttribute("y2", cy);
        text.textContent = label;
        if (label) {
          /* label sits beside the arrow, about two thirds of the way along */
          text.setAttribute("x", ax + (bx - ax) * 0.68 + uy * 17);
          text.setAttribute("y", ay + (by - ay) * 0.68 - ux * 17 + 5);
        }
      } };
    }

    function handle(config) {
      const { cls = "c-data", snap = 0.5, lim = null, label = "vector", onMove = () => {} } = config;
      const lowX = lim ? -lim : xMin, highX = lim ? lim : xMax, lowY = lim ? -lim : yMin, highY = lim ? lim : yMax;
      const g = svg("g", { class: `handle ${cls}`, tabindex: 0, role: "slider",
        "aria-label": `Tip of ${label}. Drag it, or use the arrow keys.` }, handleLayer);
      const hit = svg("circle", { class: "hit", r: 24 }, g), knob = svg("circle", { class: "knob", r: 9 }, g);
      const api = { x: config.x, y: config.y, g, set(x, y) {
        api.x = x; api.y = y;
        for (const circle of [hit, knob]) { circle.setAttribute("cx", X(x)); circle.setAttribute("cy", Y(y)); }
        g.setAttribute("aria-valuetext", `${num(x)}, ${num(y)}`);
      } };
      function moveTo(x, y) {
        const nx = Math.max(lowX, Math.min(highX, Math.round(x / snap) * snap));
        const ny = Math.max(lowY, Math.min(highY, Math.round(y / snap) * snap));
        if (nx === api.x && ny === api.y) return;
        api.set(nx, ny);
        onMove(api);
      }
      let dragging = false;
      g.addEventListener("pointerdown", (event) => {
        dragging = true; g.classList.add("drag");
        try { g.setPointerCapture(event.pointerId); } catch (error) { /* synthetic events have no capture */ }
      });
      g.addEventListener("pointermove", (event) => {
        if (!dragging) return;
        const point = pointerToSvg(svgNode, event);
        moveTo(xMin + (point.x - pad) / unit, yMax - (point.y - pad) / unit);
      });
      const stop = () => { dragging = false; g.classList.remove("drag"); };
      g.addEventListener("pointerup", stop);
      g.addEventListener("pointercancel", stop);
      g.addEventListener("keydown", (event) => {
        const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
        if (!delta) return;
        event.preventDefault();
        moveTo(api.x + delta[0] * snap, api.y + delta[1] * snap);
      });
      api.set(config.x, config.y);
      return api;
    }
    return { X, Y, unit, layer, arrow, handle, width, height };
  }

  /* ── Replayable CSS animations ──────────────────────── */
  function replay(block) {
    block.classList.remove("run");
    void block.getBoundingClientRect(); // force layout so the animations restart
    block.classList.add("run");
  }

  function wireAnimations(root = document) {
    const blocks = root.querySelectorAll("[data-anim]");
    const canObserve = typeof IntersectionObserver !== "undefined";
    const observer = canObserve && new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        replay(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.35 });
    blocks.forEach((block) => {
      if (observer) observer.observe(block); else replay(block);
      block.querySelectorAll("[data-replay]").forEach((button) => {
        if (button.closest("[data-anim]") === block) button.addEventListener("click", () => replay(block));
      });
    });
  }

  /* ── Ticker ─────────────────────────────────────────── */
  function ticker(onTick, intervalMs = 60) {
    let timer = null;
    const api = {
      get running() { return timer !== null; },
      start() {
        if (timer !== null) return;
        timer = setInterval(() => { if (onTick() === false) api.stop(); }, intervalMs);
      },
      stop() { clearInterval(timer); timer = null; },
    };
    return api;
  }

  /* ── Tween ────────────────────────────────────────────
   * onFrame(t) for t = 0 → 1 over ms, then onDone(). Returns a cancel function.
   */
  function tween(ms, onFrame, onDone = () => {}, options = {}) {
    const ease = options.ease || ((t) => t);
    if ((reducedMotion() && !options.always) || ms <= 0) { onFrame(ease(1)); onDone(); return () => {}; }
    const start = performance.now();
    let frame = 0, cancelled = false;
    const tick = (now) => {
      if (cancelled) return;
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      onFrame(ease(t));
      if (t < 1) frame = requestAnimationFrame(tick); else onDone();
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelled = true; cancelAnimationFrame(frame); };
  }

  /* ── Run / Pause player ───────────────────────────────
   * tick() returns false when the animation is over. delay(k) = ms before tick k (or one number).
   */
  function player(button, idleLabel, tick, delay) {
    const wait = typeof delay === "function" ? delay : () => delay;
    let timer = null, count = 0;
    const api = {
      get running() { return timer !== null; },
      stop() { clearTimeout(timer); timer = null; button.textContent = idleLabel; },
      start() {
        if (timer !== null) return;
        button.textContent = "❚❚ Pause";
        const loop = () => { count += 1; if (tick() === false) { api.stop(); return; } timer = setTimeout(loop, wait(count)); };
        count = 0; timer = setTimeout(loop, 0);
      },
    };
    return api;
  }

  /* ── Token chips (CSS: TOKEN CHIPS in style.css) ───── */
  const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const chip = (text, cls = "") => `<span class="tok${cls ? " " + cls : ""}">${text[0] === "_" ? `<i class="sp">_</i>${esc(text.slice(1))}` : esc(text)}</span>`;

  function pressOne(container, attribute, value) {
    container.querySelectorAll(`[${attribute}]`).forEach((button) => button.setAttribute("aria-pressed", button.getAttribute(attribute) === value));
  }

  function markCurrentNav() {
    const here = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".topbar a").forEach((link) => {
      if (link.getAttribute("href").split("#")[0].endsWith(here)) link.classList.add("current");
    });
    /* phones: the top bar is a sideways-scrolling strip (style.css). Bring the current lesson to its middle. */
    const bar = document.querySelector(".topbar"), current = bar && bar.querySelector("a.current:not(.brand)");
    if (current && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = current.offsetLeft - (bar.clientWidth - current.offsetWidth) / 2;
  }

  /* ── Formula explainer ────────────────────────────────
   * AiLab.explain(formulaEl, spec): the "👁 See it" button + panel under a .formula. Spec format: see FORMULA EXPLAINERS in the header.
   */

  /* "{dw}" → "−11.72".  {name|3} = 3 digits, {name|s} = negatives in brackets, {name|+} = with a plus sign. Unknown names stay as they are. */
  function fillTokens(html, values) {
    const digits = values["#digits"] || {};
    return String(html).replace(/\{([\w.]+)(?:\|([\w+]+))?\}/g, (all, name, mod) => {
      if (!(name in values)) return all;
      const v = values[name];
      if (typeof v !== "number") return v;
      const d = digits[name] === undefined ? 2 : digits[name];
      if (mod === "s") return signed(v, d);
      if (mod === "+") return (v > 0 ? "+" : "") + fmt(v, d);
      return fmt(v, mod === undefined ? d : Number(mod));
    });
  }

  function explain(formulaEl, spec) {
    const steps = spec.steps || [], whatIfs = spec.whatIf || [], parts = spec.parts || [];
    const makeFigure = spec.figure && (typeof spec.figure === "function" ? spec.figure : explain.figures[spec.figure.kind]);

    /* the symbol shown in the "piece by piece" list: given, or copied from the formula */
    const symbolOf = (part) => {
      if (part.symbol) return part.symbol;
      const node = formulaEl.querySelector(`[data-sym~="${part.key}"]`);
      if (!node) return esc(part.key);
      const copy = node.cloneNode(true);
      [copy, ...copy.querySelectorAll("[data-sym], [id]")].forEach((n) => { n.removeAttribute("data-sym"); n.removeAttribute("id"); });
      return copy.outerHTML;
    };

    let count = 0;
    const section = (title, hint, body) => {
      count += 1;
      return `<section class="ex-sec"><h5><i>${count}</i>${title}${hint ? `<small>${hint}</small>` : ""}</h5>${body}</section>`;
    };
    const html = [];
    if (spec.says) html.push(section("In one sentence", "", `<p class="ex-says">${spec.says}</p>`));
    /* read aloud: one sentence, or one per equation. A chunk with a key lights up with its symbol. */
    const aloud = spec.readAloud || [], sentences = Array.isArray(aloud[0]) ? aloud : aloud.length ? [aloud] : [];
    if (sentences.length) html.push(section("How to read it aloud", "tap a chunk: its symbol lights up", sentences.map((chunks) =>
      `<p class="ex-aloud">“${chunks.map((chunk) => (typeof chunk === "string" ? `<span>${chunk}</span>`
        : `<span class="ex-chunk"${chunk.key ? ` data-key="${esc(chunk.key)}"` : ""}>${chunk.say}</span>`)).join(" ")}”</p>`).join("")));
    const symbols = spec.symbols || [];
    if (symbols.length) html.push(section("Symbol dictionary", "name · how to say it · meaning", `<div class="ex-dict">${symbols.map((entry) =>
      `<div class="ex-word"${entry.key ? ` data-key="${esc(entry.key)}"` : ""}><span class="ex-sym">${entry.symbol}</span><span><b>${entry.name || ""}</b>` +
      `${entry.say ? ` <i>say “${entry.say}”</i>` : ""}<br>${entry.means || ""}${entry.example ? `<small>${entry.example}</small>` : ""}</span></div>`).join("")}</div>` +
      (spec.symbolsRule ? `<p class="ex-rule">${spec.symbolsRule}</p>` : "")));
    if (parts.length) html.push(section("Piece by piece", "hover or tap a symbol", `<div class="ex-parts">${parts.map((part) =>
      `<button type="button" class="ex-part" data-key="${esc(part.key)}" aria-pressed="false"><span class="ex-sym">${symbolOf(part)}</span>` +
      `<span>${part.means || ""}${part.depends ? `<small>depends on: ${part.depends}</small>` : ""}</span></button>`).join("")}</div>`));
    const build = spec.buildSteps || [];
    if (build.length) html.push(section("How the formula is built", "one small step per line", `<div class="btn-row ex-ctl">
        <button type="button" class="primary" data-ex-build="next">Next line ▶</button><button type="button" data-ex-build="back">◀ Back</button>
        <button type="button" data-ex-build="all">Show all</button><button type="button" data-ex-build="reset">↺ Reset</button>
        <span class="stepper-count ex-build-count"></span></div>
      <ol class="ex-build">${build.map((row, k) => `<li class="ex-row"${row.key ? ` data-key="${esc(row.key)}"` : ""}><div class="ex-math">${row.math}</div>` +
        `<p>${row.caption || ""}${row.step !== undefined && makeFigure ? ` <button type="button" class="ex-see" data-ex-see="${k}">▶ see it</button>` : ""}</p></li>`).join("")}</ol>`));
    if (makeFigure) html.push(section(spec.figureTitle || "Watch it compute", "", `<div class="ex-fig">
      <div><div class="stage ex-stage"></div><p class="ex-calc"></p><p class="ex-item"></p></div>
      <div><div class="btn-row ex-ctl">
          <button type="button" class="primary" data-ex="play">▶ Play</button><button type="button" data-ex="next">Step ▶</button>
          <button type="button" data-ex="back">◀ Back</button><button type="button" data-ex="replay">↻ Replay</button>
          <button type="button" data-ex="reset">↺ Reset</button><span class="stepper-count ex-count"></span></div>
        <div class="ex-step"><h4></h4><div class="ex-step-body"></div></div>
        <div class="ex-results"></div></div></div>`));
    if (makeFigure && whatIfs.length) html.push(section("What if…", "change one thing, watch the result", `<div class="btn-row pick ex-whatif">${
      whatIfs.map((item, k) => `<button type="button" data-ex-if="${k}" aria-pressed="false">${item.label}</button>`).join("")
      }<button type="button" data-ex-if="-1">↺ ${spec.whatIfReset || "Back to the real data"}</button></div><p class="ex-whatif-text"></p>`));
    if (spec.why && spec.why.length) html.push(section("Why it's built this way", "", `<ul class="ex-list">${spec.why.map((line) => `<li>${line}</li>`).join("")}</ul>`));
    if (spec.again && spec.again.length) html.push(section("Where you'll meet it again in AI", "", `<ul class="ex-list">${
      spec.again.map((link) => `<li><a href="${esc(link.href)}">${link.label}</a>${link.note ? ` ${link.note}` : ""}</li>`).join("")}</ul>`));

    const wrap = el("div", "ex", `<div class="ex-bar"><button type="button" class="ex-open" aria-expanded="false"></button></div><div class="ex-panel" hidden>${html.join("")}</div>`);
    formulaEl.after(wrap);
    const panel = wrap.querySelector(".ex-panel"), openButton = wrap.querySelector(".ex-open");
    const find = (selector) => panel.querySelector(selector);
    const partButtons = [...panel.querySelectorAll(".ex-part")];
    const figure = makeFigure ? makeFigure(find(".ex-stage"), spec.figure, { calc: find(".ex-calc"), item: find(".ex-item") }) : null;

    /* ── piece by piece: formula symbol ↔ list row ↔ figure ── */
    let pinned = "", hovered = "";
    function showPart() {
      const key = hovered || pinned, part = parts.find((x) => x.key === key);
      formulaEl.querySelectorAll(".ex-hit").forEach((node) => node.classList.remove("ex-hit"));
      panel.querySelectorAll("[data-key]").forEach((node) => node.classList.toggle("ex-hit", Boolean(key) && node.dataset.key === key));
      partButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.key === pinned));
      if (key) formulaEl.querySelectorAll(`[data-sym~="${key}"]`).forEach((node) => node.classList.add("ex-hit"));
      if (figure && figure.highlight) figure.highlight(String(part && part.fig !== undefined ? part.fig : key).split(/\s+/).filter(Boolean));
    }
    const keyAt = (event) => {
      const node = event.target.closest("[data-sym], [data-key]");
      if (!node || panel.hidden || event.target.closest("a, .ex-see")) return "";
      return node.dataset.key || node.getAttribute("data-sym").split(/\s+/)[0];
    };
    for (const zone of [formulaEl, panel]) {
      zone.addEventListener("pointerover", (event) => { if (event.pointerType === "mouse") { hovered = keyAt(event); showPart(); } });
      zone.addEventListener("pointerout", (event) => { if (event.pointerType === "mouse") { hovered = ""; showPart(); } });
      zone.addEventListener("click", (event) => {
        const key = keyAt(event);
        if (!key) return;
        pinned = pinned === key ? "" : key;
        showPart();
      });
    }

    /* ── steps ── */
    let index = 0, run = 0, activeIf = -1, dirty = false;
    const playButton = find('[data-ex="play"]');
    function fillTexts() {
      if (!figure) return;
      const values = figure.values ? figure.values() : {}, step = steps[index];
      if (step) {
        find(".ex-step h4").innerHTML = fillTokens(step.title || "", values);
        find(".ex-step-body").innerHTML = fillTokens(step.html || "", values);
      }
      find(".ex-count").textContent = `step ${index + 1} / ${steps.length}`;
      find('[data-ex="back"]').disabled = index === 0;
      find('[data-ex="next"]').disabled = index >= steps.length - 1;
      find(".ex-results").innerHTML = (figure.results ? figure.results() : []).map((r) =>
        `<span>${r.label} = <b class="s-${r.kind}">${r.text === undefined ? fmt(r.value, r.digits) : esc(r.text)}</b>${r.before === undefined ? "" : ` <small>before: ${r.beforeText === undefined ? fmt(r.before, r.digits) : esc(r.beforeText)}</small>`}</span>`).join("");
      const text = find(".ex-whatif-text");
      if (text) text.innerHTML = activeIf >= 0 ? fillTokens(whatIfs[activeIf].html || "", values) : (spec.whatIfHint || "Pick one. The figure and the result change.");
    }
    function stopPlay() { run += 1; if (playButton) playButton.textContent = "▶ Play"; }
    /* show step i. animate = play its animation, starting from the picture of step `from` (nothing = an empty picture) */
    function go(i, animate = false, from = null) {
      index = clamp(i, 0, Math.max(0, steps.length - 1));
      fillTexts();
      return figure && steps[index] ? figure.go(steps[index], animate, from) : Promise.resolve(true);
    }
    const before = (i) => (i > 0 ? steps[i - 1] : null);
    async function play() {
      run += 1;
      const mine = run;
      playButton.textContent = "❚❚ Pause";
      for (let i = index >= steps.length - 1 ? 0 : index; ; i += 1) {
        const finished = await go(i, true, before(i));
        if (mine !== run || !finished) return;
        if (i >= steps.length - 1) break;
        await sleep(steps[i].hold || 1500);
        if (mine !== run) return;
      }
      stopPlay();
    }
    function whatIf(k) {
      stopPlay();
      activeIf = k >= 0 && k < whatIfs.length && k !== activeIf ? k : -1;
      const item = whatIfs[activeIf];
      pressOne(find(".ex-whatif"), "data-ex-if", String(activeIf));
      go(item && item.step !== undefined ? item.step : index);
      if (figure.apply) figure.apply(item ? item.set : null, true);
      fillTexts();
    }
    /* ── how the formula is built: one more line per click ── */
    const rows = [...panel.querySelectorAll(".ex-row")];
    let built = 1;
    function showBuild(count, fresh = false) {
      built = clamp(count, 1, Math.max(1, rows.length));
      rows.forEach((row, k) => { row.hidden = k >= built; row.classList.toggle("ex-new", fresh && k === built - 1); });
      if (!rows.length) return;
      find(".ex-build-count").textContent = `line ${built} / ${rows.length}`;
      find('[data-ex-build="back"]').disabled = built <= 1;
      find('[data-ex-build="next"]').disabled = built >= rows.length;
    }
    showBuild(1);
    panel.addEventListener("click", (event) => {
      const button = event.target.closest("[data-ex-build], [data-ex-see]");
      if (!button) return;
      const action = button.dataset.exBuild;
      if (action === "next") showBuild(built + 1, true);
      if (action === "back") showBuild(built - 1);
      if (action === "all") showBuild(rows.length);
      if (action === "reset") showBuild(1, true);
      if (button.dataset.exSee !== undefined && figure) {      // play the matching step of the figure
        const k = build[Number(button.dataset.exSee)].step;
        stopPlay();
        go(k, true, before(k));
        if (!panel.hidden) find(".ex-stage").scrollIntoView({ block: "nearest" });
      }
    });
    panel.addEventListener("click", (event) => {
      const button = event.target.closest("[data-ex], [data-ex-if]");
      if (!button || !figure) return;
      if (button.dataset.exIf !== undefined) { whatIf(Number(button.dataset.exIf)); return; }
      const action = button.dataset.ex, wasPlaying = playButton.textContent !== "▶ Play";
      stopPlay();
      if (action === "play") { if (wasPlaying) figure.stop(); else play(); }
      if (action === "next") go(index + 1, true, steps[index]);
      if (action === "back") go(index - 1);
      if (action === "replay") go(index, true, before(index));
      if (action === "reset") {
        if (activeIf >= 0) whatIf(-1);
        pinned = ""; showPart();
        go(0);
      }
    });

    /* ── open / close ── */
    const label = spec.button || "👁 See it";
    function setOpen(open) {
      panel.hidden = !open;
      openButton.setAttribute("aria-expanded", open);
      openButton.textContent = open ? "✕ Hide" : label;
      formulaEl.classList.toggle("ex-on", open);
      if (!open) { stopPlay(); if (figure) figure.stop(); hovered = ""; showPart(); }
      if (open && dirty) { dirty = false; if (figure) figure.refresh(); fillTexts(); }
    }
    openButton.addEventListener("click", () => setOpen(panel.hidden));
    go(0);
    setOpen(Boolean(spec.open));

    return {
      el: wrap, figure, go, whatIf, showBuild,
      open: () => setOpen(true), close: () => setOpen(false),
      get index() { return index; },
      /* the page's live numbers changed: redraw with them (waits until the panel is open) */
      refresh() { if (panel.hidden) { dirty = true; return; } if (figure) figure.refresh(); fillTexts(); },
    };
  }

  /* Figure kind "fitSum": a line fit y = w·x + b, and a result of the shape  (numerator / n) · Σ (ŷᵢ − yᵢ) · weightᵢ.
   * Top: scatter + line + red error sticks. Middle: one bar per point (its piece). Bottom: all pieces added up, then scaled. */
  function fitSumFigure(stageEl, f, ui) {
    const results = f.results.map((r) => ({ numerator: 1, kind: "grad", digits: 2, ...r, square: r.weight === "err" }));
    const n = f.points.length, item = f.item || "point", eta = f.eta === undefined ? 0 : f.eta;
    const weightOf = (r, x, y, error, i) => (r.weight === "x" ? x : r.weight === "err" ? error : typeof r.weight === "function" ? r.weight({ x, y }, error, i) : 1);
    const pieceText = (r) => r.piece || (r.weight === "x" ? "(ŷ − y) · x" : r.square ? "(ŷ − y)²" : "ŷ − y");

    /* the numbers: live knobs from the page, changed by the active "what if" */
    function scenario(set) {
      const model = typeof f.model === "function" ? f.model() : f.model;
      let w = model.w, b = model.b, xs = f.points.map((p) => p.x), ys = f.points.map((p) => p.y);
      if (set) {
        if (set.fit === "best") ({ w, b } = math.bestFit(f.points));
        if (set.w !== undefined) w = set.w;
        if (set.b !== undefined) b = set.b;
        if (set.tilt) { w += set.tilt; b -= set.tilt * math.mean(xs); }
        if (set.lift) b += set.lift;
        if (set.scaleX) { xs = xs.map((x) => x * set.scaleX); w /= set.scaleX; }
        for (const move of [].concat(set.move || [])) ys[move.i] += move.dy;
        if (set.errScale !== undefined) ys = ys.map((y, i) => { const guess = w * xs[i] + b; return guess - set.errScale * (guess - y); });
        if (set.onLine) ys = xs.map((x) => w * x + b);
      }
      return { w, b, xs, ys };
    }
    const mix = (a, z, t) => ({ w: a.w + (z.w - a.w) * t, b: a.b + (z.b - a.b) * t,
      xs: a.xs.map((x, i) => x + (z.xs[i] - x) * t), ys: a.ys.map((y, i) => y + (z.ys[i] - y) * t) });
    function measure(state) {
      const errors = state.xs.map((x, i) => state.w * x + state.b - state.ys[i]);
      const out = { errors, loss: math.mean(errors.map((e) => e * e)), next: { w: state.w, b: state.b }, by: {} };
      for (const r of results) {
        const terms = errors.map((e, i) => e * weightOf(r, state.xs[i], state.ys[i], e, i));
        const sum = terms.reduce((s, t) => s + t, 0), value = sum * r.numerator / n;
        let big = 0;
        terms.forEach((t, i) => { if (Math.abs(t) > Math.abs(terms[big])) big = i; });
        out.by[r.key] = { terms, sum, value, big, pos: terms.reduce((s, t) => s + Math.max(t, 0), 0), neg: terms.reduce((s, t) => s + Math.min(t, 0), 0) };
        if (r.knob) out.next[r.knob] = state[r.knob] - eta * value;
      }
      const after = state.xs.map((x, i) => out.next.w * x + out.next.b - state.ys[i]);
      out.lossNext = math.mean(after.map((e) => e * e));
      return out;
    }

    /* ── build the picture ── */
    const W = 560, H1 = 250, H2 = 150, H3 = 78;
    const root = svg("svg", { class: "ex-svg", viewBox: `0 0 ${W} ${H1 + H2 + H3}`, role: "img", "aria-label": f.label || "The formula, computed step by step" }, stageEl);
    const top = svg("g", { viewBox: `0 0 ${W} ${H1}` }, root);   // AiLab.plot reads the viewBox attribute for its size
    const p = plot(top, { ...f.plot, pad: { right: 14, top: 12, bottom: 38, ...(f.plot.pad || {}) } });
    const xL = p.x(p.xMin), xR = p.x(p.xMax);
    const make = (tag, cls, fig, parent, attrs = {}) => svg(tag, fig ? { class: cls, "data-fig": fig, ...attrs } : { class: cls, ...attrs }, parent);
    const each = (fn) => f.points.map((_, i) => fn(i));
    const drops = each(() => make("line", "ex-xdrop", "x", p.layer));
    const squares = each(() => make("rect", "ex-sq", "sq", p.layer));
    const sticks = each(() => make("line", "err-line", "err", p.layer));
    const oldLine = make("line", "fit-line ex-ghost", "", p.layer);
    const line = make("line", "fit-line", "pred", p.layer);
    const hats = each(() => make("circle", "ex-hat", "pred", p.layer, { r: 3.5 }));
    const dots = each(() => make("circle", "pt", "data", p.layer, { r: 6 }));

    const barsGroup = svg("g", { transform: `translate(0 ${H1})` }, root), barTop = 28, barBottom = H2 - 8;
    const oneMark = make("g", "ex-one", "x", barsGroup);
    svg("line", { x1: p.x(1), x2: p.x(1), y1: barTop - 4, y2: barBottom }, oneMark);
    svg("text", { class: "ex-cap", x: p.x(1) + 5, y: barBottom - 2 }, oneMark).textContent = "× 1";
    const zeroLine = svg("line", { class: "axis", x1: xL, x2: xR }, barsGroup);
    const ghosts = each(() => make("rect", "ex-bar-ghost", "err", barsGroup));
    const bars = each(() => make("rect", "ex-bar", "err term", barsGroup));
    const barCaption = svg("text", { class: "ex-cap", x: xL, y: 16 }, barsGroup);

    const sumGroup = svg("g", { transform: `translate(0 ${H1 + H2})` }, root);
    const sumCaption = make("text", "ex-cap", "sum", sumGroup, { x: xL, y: 13 });
    const zeroTick = make("line", "axis", "sum", sumGroup, { y1: 18, y2: 72 });
    const segments = each(() => make("rect", "ex-seg", "sum", sumGroup, { y: 22, height: 15 }));
    const arrowOf = (cls, fig, y) => { const g = make("g", cls, fig, sumGroup); return { g, y, line: svg("line", {}, g), head: svg("polygon", {}, g) }; };
    const netArrow = arrowOf("ex-net", "sum", 49), resultArrow = arrowOf("ex-res", "result scale", 64);
    function setArrow(arrow, x0, x1, visible) {
      const length = Math.abs(x1 - x0), head = Math.min(9, length), dir = x1 < x0 ? -1 : 1;
      arrow.g.style.display = visible ? "" : "none";
      arrow.line.setAttribute("x1", x0); arrow.line.setAttribute("x2", x1 - dir * head);
      arrow.line.setAttribute("y1", arrow.y); arrow.line.setAttribute("y2", arrow.y);
      arrow.head.setAttribute("points", `${x1},${arrow.y} ${x1 - dir * head},${arrow.y - 6} ${x1 - dir * head},${arrow.y + 6}`);
    }

    /* one invisible column per point: hover or tap to read its numbers */
    const sorted = f.points.map((q) => p.x(q.x)).sort((a, z) => a - z);
    let gap = xR - xL;
    for (let i = 1; i < sorted.length; i += 1) if (sorted[i] - sorted[i - 1] > 0.5) gap = Math.min(gap, sorted[i] - sorted[i - 1]);
    const barWidth = clamp(gap * 0.62, 4, 22), hitWidth = clamp(gap, 10, 44);
    let selected = -1, pinnedItem = -1;
    const columns = each((i) => {
      const column = svg("rect", { class: "ex-col", y: 0, height: H1 + H2, width: hitWidth }, root);
      column.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") { selected = i; draw(); } });
      column.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") { selected = pinnedItem; draw(); } });
      column.addEventListener("click", () => { pinnedItem = pinnedItem === i ? -1 : i; selected = pinnedItem; draw(); });
      return column;
    });

    /* ── draw one frame: S = the numbers, V = how far each stage of the story has played (0 … 1) ── */
    const BLANK = { e: 0, m: 0, s: 0, c: 0, u: 0 }, ORDER = ["e", "m", "s", "c", "u"], TIME = { e: 700, m: 900, s: 1300, c: 800, u: 1000 };
    const STAGES = { data: {}, errors: { e: 1 }, weigh: { e: 1, m: 1 }, sum: { e: 1, m: 1, s: 1 }, scale: { e: 1, m: 1, s: 1, c: 1 },
      update: { e: 1, m: 1, s: 1, c: 1, u: 1 } };
    const viewOf = (step) => ({ ...BLANK, ...(STAGES[step.stage] || STAGES.scale), r: Math.max(0, results.findIndex((r) => r.key === step.result)) });
    let active = null, S = scenario(null), V = { ...BLANK, r: 0 }, glow = [], shown = {};
    const say = (node, text) => { if (node && shown[node.className] !== text) { shown[node.className] = text; node.innerHTML = text; } };
    const attr = (node, values) => { for (const key in values) node.setAttribute(key, values[key]); };

    function draw() {
      const r = results[V.r], M = measure(S), me = M.by[r.key], { errors } = M, { terms } = me;
      const w = S.w + V.u * (M.next.w - S.w), b = S.b + V.u * (M.next.b - S.b);
      const setLine = (node, lw, lb) => attr(node, { x1: xL, y1: p.y(lw * p.xMin + lb), x2: xR, y2: p.y(lw * p.xMax + lb) });
      setLine(line, w, b); setLine(oldLine, S.w, S.b);
      oldLine.style.display = V.u > 0 ? "" : "none";

      /* bars share the x axis with the dots. Their scale fits the misses and the pieces, so growing and shrinking shows. */
      let low = Math.min(0, ...errors, ...terms), high = Math.max(0, ...errors, ...terms);
      if (high - low < 0.4) { low -= 0.2; high += 0.2; }
      const barY = (v) => barTop + (high - v) / (high - low) * (barBottom - barTop);
      attr(zeroLine, { y1: barY(0), y2: barY(0) });
      const weighed = V.m >= 0.5;
      barsGroup.setAttribute("class", `c-${r.kind}${weighed ? " ex-weighed" : ""}`);
      sumGroup.setAttribute("class", `c-${r.kind}`);
      oneMark.style.display = r.weight === "x" && p.xMin < 1 && p.xMax > 1 ? "" : "none";
      barCaption.textContent = `each ${item}: ${weighed ? pieceText(r) : "ŷ − y"}`;

      /* the sum strip: pieces line up from 0 (＋ to the right, − to the left), then the net arrow, then the scaled result */
      const span = Math.max(me.pos, -me.neg, 1e-9);
      const zeroX = r.square ? xL + 2 : (xL + xR) / 2, reach = r.square ? xR - xL - 14 : (xR - xL) / 2 - 12;
      const sumX = (v) => zeroX + clamp(v / span, -1, 1) * reach;
      attr(zeroTick, { x1: zeroX, x2: zeroX });
      let up = 0, down = 0;

      S.xs.forEach((x, i) => {
        const X = p.x(x), Y = p.y(S.ys[i]), guessY = p.y(w * x + b), stickEnd = Y + (guessY - Y) * V.e;
        attr(dots[i], { cx: X, cy: Y });
        attr(hats[i], { cx: X, cy: guessY });
        hats[i].style.display = V.e > 0 ? "" : "none";
        attr(sticks[i], { x1: X, x2: X, y1: Y, y2: stickEnd });
        attr(drops[i], { x1: X, x2: X, y1: Y, y2: p.y(p.yMin) });
        const side = Math.abs(guessY - Y), width = r.square ? side * V.m * V.e : 0;
        attr(squares[i], { x: X + side > xR ? X - width : X, y: Math.min(Y, guessY), width, height: width > 0 ? side : 0 });

        const value = (errors[i] + V.m * (terms[i] - errors[i])) * V.e;
        attr(bars[i], { x: X - barWidth / 2, width: barWidth, y: Math.min(barY(value), barY(0)), height: Math.abs(barY(value) - barY(0)),
          "data-fig": weighed ? `term${r.square ? " sq" : ""}` : "err term" });
        attr(ghosts[i], { x: X - barWidth / 2, width: barWidth, y: Math.min(barY(errors[i]), barY(0)), height: Math.abs(barY(errors[i]) - barY(0)) });
        ghosts[i].style.display = V.m > 0 && r.weight ? "" : "none";

        const part = terms[i] * clamp(V.s * n - i, 0, 1);
        const from = part >= 0 ? up : down + part, to = part >= 0 ? up + part : down;
        if (part >= 0) up += part; else down += part;
        attr(segments[i], { x: sumX(from), width: Math.max(0, sumX(to) - sumX(from)) });
        attr(columns[i], { x: X - hitWidth / 2 });
        for (const node of [dots[i], sticks[i], bars[i], segments[i]]) node.classList.toggle("ex-sel", i === selected);
      });
      const net = up + down, scale = r.numerator / n;
      setArrow(netArrow, zeroX, sumX(net), V.s > 0);
      setArrow(resultArrow, zeroX, sumX(net * (1 + V.c * (scale - 1))), V.c > 0);
      sumCaption.textContent = V.s <= 0 ? "" : V.c > 0 ? `Σ, then × ${r.numerator}/${n}` : "Σ: all pieces added up";

      /* the two text lines under the picture */
      const kind = `s-${r.kind}`;
      let calc = `<span class="s-data">●</span> the ${item}s &nbsp; <span class="s-pred">▬</span> the line`;
      if (V.u > 0) calc = `<span class="s-loss">loss</span> ${fmt(M.loss, 3)} → <b class="s-loss">${fmt(M.loss + V.u * (M.lossNext - M.loss), 3)}</b>`;
      else if (V.s > 0) calc = `Σ = <b class="${kind}">${fmt(net)}</b>${V.c >= 1 ? ` &nbsp;→&nbsp; × ${r.numerator}/${n} &nbsp;→&nbsp; ${r.label} = <b class="${kind}">${fmt(me.value, r.digits)}</b>` : ""}`;
      else if (weighed) calc = `each bar = one ${item}'s piece: <span class="${kind}">${pieceText(r)}</span>`;
      else if (V.e > 0) calc = `<span class="s-loss">red</span> = one ${item}'s miss: ŷ − y`;
      say(ui.calc, calc);
      let about = `Tap a ${item} (dot or bar) to read its numbers.`;
      if (selected >= 0) {
        const i = selected;
        about = `${item} ${i + 1}: x = ${fmt(S.xs[i])}, y = ${fmt(S.ys[i])}, ŷ = ${fmt(S.w * S.xs[i] + S.b)} → miss <b class="s-loss">${fmt(errors[i])}</b>` +
          (weighed && r.weight ? ` → piece <b class="${kind}">${fmt(terms[i])}</b>` : "");
      }
      say(ui.item, about);
      if (glow.length) highlight(glow);
    }

    function highlight(names) {
      glow = names;
      root.classList.toggle("ex-dim", names.length > 0);
      root.querySelectorAll("[data-fig]").forEach((node) => {
        const mine = node.getAttribute("data-fig").split(" ");
        node.classList.toggle("ex-glow", names.some((name) => mine.includes(name)));
      });
    }

    /* ── animation: one tween per stage that changes, in order ── */
    let cancel = () => {}, cancelData = () => {}, finish = null;
    function stop() {
      cancel(); cancel = () => {};
      if (finish) { const done = finish; finish = null; done(false); }
    }
    function go(step, animate, from) {
      stop();
      const target = viewOf(step);
      if (!animate) { V = target; draw(); return Promise.resolve(true); }
      let start = from ? viewOf(from) : { ...BLANK, r: target.r };
      if (start.r !== target.r) start = { ...BLANK, e: target.e, r: target.r };      // another result: back to the plain misses first
      if (!results[target.r].weight) start.m = target.m;                           // no weight = nothing to morph
      V = { ...start }; draw();
      const queue = ORDER.filter((key) => start[key] !== target[key]);
      return new Promise((resolve) => {
        finish = resolve;
        const next = () => {
          const key = queue.shift();
          if (!key) { finish = null; resolve(true); return; }
          const a = V[key], z = target[key];
          cancel = tween(TIME[key], (t) => { V[key] = a + (z - a) * t; draw(); }, next, { ease: key === "s" ? undefined : smoothstep });
        };
        next();
      });
    }
    function apply(set, animate) {
      cancelData();
      active = set || null;
      const from = S, to = scenario(active);
      if (!animate) { S = to; draw(); return; }
      cancelData = tween(700, (t) => { S = mix(from, to, t); draw(); }, () => { S = to; draw(); }, { ease: smoothstep });
    }
    function refresh() { cancelData(); S = scenario(active); draw(); }

    /* ── numbers for {tokens} and for the result line ── */
    function values() {
      const state = scenario(active), M = measure(state), base = active ? measure(scenario(null)) : M;
      const out = { n: String(n), w: state.w, b: state.b, eta: num(eta, 4), loss: M.loss, "loss.new": M.lossNext, "w.new": M.next.w, "b.new": M.next.b, "#digits": {} };
      for (const r of results) {
        const me = M.by[r.key], k = r.key, i = me.big;
        Object.assign(out, { [k]: me.value, [`${k}.before`]: base.by[k].value, [`${k}.sum`]: me.sum, [`${k}.pos`]: me.pos, [`${k}.neg`]: me.neg,
          [`${k}.scale`]: `${r.numerator}/${n}`, [`${k}.big`]: String(i + 1), [`${k}.big.val`]: me.terms[i], [`${k}.big.err`]: M.errors[i],
          [`${k}.big.x`]: state.xs[i], [`${k}.dir`]: Math.abs(me.value) < 0.005 ? "nowhere" : me.value > 0 ? "down" : "up" });
        if (r.knob) Object.assign(out, { [`${k}.knob`]: state[r.knob], [`${k}.new`]: M.next[r.knob] });
        out["#digits"][k] = r.digits; out["#digits"][`${k}.before`] = r.digits;
      }
      return out;
    }
    function resultList() {
      const now = measure(scenario(active)), base = active ? measure(scenario(null)) : null;
      return results.map((r) => ({ label: r.label, kind: r.kind, digits: r.digits, value: now.by[r.key].value, before: base ? base.by[r.key].value : undefined }));
    }

    draw();
    return { go, stop, highlight, apply, refresh, values, results: resultList, svg: root };
  }
  /* ── Shared engine for the figure kinds below (fitSum above has its own copy) ──
   * A figure draws from S (the numbers: live page values, changed by the active "what if") and V (how far each part of the story has
   * played, 0 … 1). stagedFigure does the step tweens, the what-if tween, refresh and highlight; the kind only writes scenario() and draw().
   *   order:  the V keys, in the order they animate          time: { key: ms }
   *   stages: { stageName: { key: 1, … } }                   what is fully shown at each step.stage (unknown stage = the last one)
   *   pick(step) → { r: … }                                  extra V values that are not animated (which row, which curve)
   *   scenario(set) → S                                      set = whatIf.set, or nothing        draw(S, V) */
  const mixDeep = (a, z, t) => {
    if (typeof a === "number" && typeof z === "number") return a + (z - a) * t;
    if (Array.isArray(a) && Array.isArray(z) && a.length === z.length) return a.map((v, i) => mixDeep(v, z[i], t));
    if (a && z && typeof a === "object" && typeof z === "object" && !Array.isArray(a) && !Array.isArray(z)) {
      const out = {};
      for (const key in z) out[key] = key in a ? mixDeep(a[key], z[key], t) : z[key];
      return out;
    }
    return z;
  };
  function stagedFigure({ root, order, time = {}, stages, pick = () => ({}), scenario, draw }) {
    const blank = {};
    order.forEach((key) => { blank[key] = 0; });
    const names = Object.keys(stages), viewOf = (step) => ({ ...blank, ...(stages[step.stage] || stages[names[names.length - 1]]), ...pick(step) });
    const me = { S: scenario(null), V: { ...blank, ...pick({}) }, active: null };
    let glow = [], cancel = () => {}, cancelData = () => {}, finish = null;
    me.highlight = (layers) => {
      glow = layers;
      root.classList.toggle("ex-dim", layers.length > 0);
      root.querySelectorAll("[data-fig]").forEach((node) => {
        const mine = node.getAttribute("data-fig").split(" ");
        node.classList.toggle("ex-glow", layers.some((name) => mine.includes(name)));
      });
    };
    me.paint = () => { draw(me.S, me.V); if (glow.length) me.highlight(glow); };
    me.stop = () => {
      cancel(); cancel = () => {};
      if (finish) { const done = finish; finish = null; done(false); }
    };
    me.go = (step, animate, from) => {
      me.stop();
      const target = viewOf(step);
      if (!animate) { me.V = target; me.paint(); return Promise.resolve(true); }
      let start = from ? viewOf(from) : { ...blank, ...pick(step) };
      if (Object.keys(target).some((key) => !order.includes(key) && start[key] !== target[key])) start = { ...blank, ...pick(step) };   // another row / curve: from the start
      me.V = { ...start }; me.paint();
      const queue = order.filter((key) => start[key] !== target[key]);
      return new Promise((resolve) => {
        finish = resolve;
        const next = () => {
          const key = queue.shift();
          if (!key) { finish = null; resolve(true); return; }
          const a = me.V[key], z = target[key];
          cancel = tween(time[key] || 800, (t) => { me.V[key] = a + (z - a) * t; me.paint(); }, next, { ease: smoothstep });
        };
        next();
      });
    };
    me.apply = (set, animate) => {
      cancelData();
      me.active = set || null;
      const from = me.S, to = scenario(me.active);
      if (!animate) { me.S = to; me.paint(); return; }
      cancelData = tween(700, (t) => { me.S = mixDeep(from, to, t); me.paint(); }, () => { me.S = to; me.paint(); }, { ease: smoothstep });
    };
    me.refresh = () => { cancelData(); me.S = scenario(me.active); me.paint(); };
    return me;
  }
  const setAttrs = (node, values) => { for (const key in values) node.setAttribute(key, values[key]); };
  /* a thick arrow on one line: { g, set(x0, x1, visible) } */
  function stripArrow(cls, fig, y, parent) {
    const g = svg("g", { class: cls, "data-fig": fig }, parent), line = svg("line", {}, g), head = svg("polygon", {}, g);
    return { g, set(x0, x1, visible) {
      const length = Math.abs(x1 - x0), size = Math.min(9, length), dir = x1 < x0 ? -1 : 1;
      g.style.display = visible ? "" : "none";
      setAttrs(line, { x1: x0, x2: x1 - dir * size, y1: y, y2: y });
      head.setAttribute("points", `${x1},${y} ${x1 - dir * size},${y - 6} ${x1 - dir * size},${y + 6}`);
    } };
  }

  /* Figure kind "dotSum": two rows of numbers → multiply pair by pair → add up (→ + bias → a last operation such as √).
   * Top: the pairs as chips. Middle: one bar per pair (its product). Bottom: all products added up on one strip. Spec: see the header. */
  function dotSumFigure(stageEl, f, ui) {
    /* the picture is built for one number of pairs. When the page's live data has another number of pairs at refresh(), it is built
       again, at the same step, with the same what-if and highlight */
    const pairs = () => { const d = typeof f.data === "function" ? f.data() : f.data; return ((d.rows || [d])[0].a || []).length; };
    let inner = dotSumBuild(stageEl, f, ui);
    return { go: (...args) => inner.go(...args), stop: () => inner.stop(), highlight: (layers) => inner.highlight(layers), apply: (...args) => inner.apply(...args),
      values: () => inner.values(), results: () => inner.results(), get svg() { return inner.svg; },
      refresh() {
        if (pairs() === inner.n) { inner.refresh(); return; }
        const old = inner, state = old.state();
        old.stop();
        inner = dotSumBuild(stageEl, f, ui, state);
        old.svg.replaceWith(inner.svg);
      } };
  }
  function dotSumBuild(stageEl, f, ui, state) {
    const digits = f.digits === undefined ? 2 : f.digits, post = f.post || null;
    const aLabel = f.aLabel || "a", bLabel = f.bLabel || "b", resultKind = f.resultKind || "pred", names = f.names || [];
    const read = () => (typeof f.data === "function" ? f.data() : f.data);
    const first = read(), firstRows = first.rows || [first], n = firstRows[0].a.length;
    const hasBias = firstRows.some((row) => row.bias !== undefined);
    const fit = (list) => Array.from({ length: n }, (_, i) => Number((list || [])[i]) || 0);
    function scenario(set) {
      const d = read();
      let rows = (d.rows || [d]).map((row, k) => ({ label: row.label || "", out: row.out || (d.rows ? `${f.resultLabel || "result"} ${k + 1}` : f.resultLabel || "a · b"),
        a: fit(row.a), b: fit(row.b || d.b), bias: Number(row.bias) || 0 }));
      if (set) rows = rows.map((row, k) => {
        let { a, b, bias } = row;
        if (set.a) a = fit(set.a);
        if (set.b) b = fit(set.b);
        if (set.bias !== undefined) bias = set.bias;
        if (set.scaleA !== undefined) a = a.map((v) => v * set.scaleA);
        if (set.scaleB !== undefined) b = b.map((v) => v * set.scaleB);
        if (set.sameAsA) b = a.slice();
        if (set.zeroA !== undefined) a = a.map((v, i) => (i === set.zeroA ? 0 : v));
        if (set.zeroB !== undefined) b = b.map((v, i) => (i === set.zeroB ? 0 : v));
        if (set.swap) [a, b] = [b, a];
        const out = { ...row, a, b, bias };
        return set.fn ? { ...out, ...set.fn(out, k) } : out;
      });
      return { rows };
    }
    function measure(row) {
      const products = row.a.map((v, i) => v * row.b[i]), sum = products.reduce((s, v) => s + v, 0), total = sum + row.bias;
      let big = 0;
      products.forEach((v, i) => { if (Math.abs(v) > Math.abs(products[big])) big = i; });
      const result = post ? post.fn(total, row) : total;
      return { products, sum, total, result: Number.isFinite(result) ? result : 0, big,
        pos: products.reduce((s, v) => s + Math.max(v, 0), 0), neg: products.reduce((s, v) => s + Math.min(v, 0), 0) };
    }

    /* ── build the picture ── */
    const W = 560, xL = 74, xR = 548, gap = (xR - xL) / n, chipW = clamp(gap - 12, 22, 86), chipH = 28, colX = (i) => xL + (i + 0.5) * gap;
    const yN = 13, yA = 22, yB = 72, barTop = 138, barBottom = 208, H2 = 226, H = H2 + 78;
    const root = svg("svg", { class: "ex-svg", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": f.label || "Pairs multiplied, then added up" }, stageEl);
    const make = (tag, cls, fig, parent, attrs = {}) => svg(tag, fig ? { class: cls, "data-fig": fig, ...attrs } : { class: cls, ...attrs }, parent);
    const tint = (name) => `--c:var(--${name})`;
    const each = (fn) => Array.from({ length: n }, (_, i) => fn(i));
    make("text", "ex-lab", "a", root, { x: 6, y: yA + 19, style: tint(f.aKind || "data") }).textContent = aLabel;
    make("text", "ex-lab", "b", root, { x: 6, y: yB + 19, style: tint(f.bKind || "param") }).textContent = bLabel;
    make("text", "ex-cap", "prod", root, { x: 6, y: yA + chipH + 15 }).textContent = "×";
    each((i) => { if (names[i]) make("text", "ex-cap", "", root, { x: colX(i), y: yN, "text-anchor": "middle" }).textContent = names[i]; });
    const chipRow = (y, fig, kind) => each((i) => {
      const g = make("g", "ex-chip", fig, root, { style: tint(kind) });
      svg("rect", { x: colX(i) - chipW / 2, y, width: chipW, height: chipH, rx: 6 }, g);
      return svg("text", { x: colX(i), y: y + 19, "text-anchor": "middle" }, g);
    });
    const aText = chipRow(yA, "a", f.aKind || "data"), bText = chipRow(yB, "b", f.bKind || "param");
    each((i) => { make("text", "ex-cap", "prod", root, { x: colX(i), y: yA + chipH + 15, "text-anchor": "middle" }).textContent = "×"; });
    const barsGroup = svg("g", { style: tint(resultKind) }, root);
    const barCaption = make("text", "ex-cap", "prod", barsGroup, { x: xL, y: barTop - 25 });
    const zeroLine = svg("line", { class: "axis", x1: xL, x2: xR }, barsGroup);
    const barWidth = clamp(gap * 0.5, 6, 40);
    const bars = each(() => make("rect", "ex-pbar", "prod", barsGroup));
    const barText = each((i) => make("text", "ex-num", "prod", barsGroup, { x: colX(i), "text-anchor": "middle" }));
    const sumGroup = svg("g", { transform: `translate(0 ${H2})`, style: tint(resultKind) }, root);
    const sumCaption = make("text", "ex-cap", "sum", sumGroup, { x: xL, y: 13 });
    const zeroTick = make("line", "axis", "sum", sumGroup, { y1: 18, y2: 72 });
    const segments = each(() => make("rect", "ex-seg", "sum", sumGroup, { y: 22, height: 15 }));
    const biasSegment = make("rect", "ex-seg", "bias", sumGroup, { y: 22, height: 15, style: tint(f.biasKind || "param") });
    const netArrow = stripArrow("ex-net", "sum result", 49, sumGroup), resultArrow = stripArrow("ex-res", "post result", 64, sumGroup);
    let selected = -1, pinnedItem = -1;
    const columns = each((i) => {
      const column = svg("rect", { class: "ex-col", x: colX(i) - gap / 2, y: 0, width: gap, height: H2 }, root);
      column.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") { selected = i; engine.paint(); } });
      column.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") { selected = pinnedItem; engine.paint(); } });
      column.addEventListener("click", () => { pinnedItem = pinnedItem === i ? -1 : i; selected = pinnedItem; engine.paint(); });
      return column;
    });
    const shown = {}, say = (node, text) => { if (node && shown[node.className] !== text) { shown[node.className] = text; node.innerHTML = text; } };

    function draw(S, V) {
      const row = S.rows[clamp(V.r || 0, 0, S.rows.length - 1)], M = measure(row), { products } = M;
      let low = Math.min(0, ...products), high = Math.max(0, ...products);
      if (high - low < 1e-9) high = low + 1;
      const barY = (v) => barTop + (high - v) / (high - low) * (barBottom - barTop);
      setAttrs(zeroLine, { y1: barY(0), y2: barY(0) });
      barCaption.textContent = V.m > 0 ? `each pair: ${aLabel} × ${bLabel}` : "";
      /* the strip: every piece fits, zero sits where the minus pieces end */
      const posAll = M.pos + Math.max(row.bias, 0), negAll = -M.neg + Math.max(-row.bias, 0), span = Math.max(posAll + negAll, 1e-9);
      const scale = (xR - xL - 20) / span, zeroX = xL + 5 + negAll * scale, sumX = (v) => clamp(zeroX + v * scale, xL, xR);
      setAttrs(zeroTick, { x1: zeroX, x2: zeroX });
      let up = 0, down = 0;
      const place = (node, part) => {
        const from = part >= 0 ? up : down + part, to = part >= 0 ? up + part : down;
        if (part >= 0) up += part; else down += part;
        setAttrs(node, { x: sumX(from), width: Math.max(0, sumX(to) - sumX(from)) });
      };
      products.forEach((product, i) => {
        aText[i].textContent = num(row.a[i], digits);
        bText[i].textContent = num(row.b[i], digits);
        const value = product * V.m;
        setAttrs(bars[i], { x: colX(i) - barWidth / 2, width: barWidth, y: Math.min(barY(value), barY(0)), height: Math.abs(barY(value) - barY(0)) });
        barText[i].textContent = V.m > 0.5 && (n <= 8 || i === selected) ? fmt(product, digits) : "";
        barText[i].setAttribute("y", product >= 0 ? barY(value) - 4 : barY(value) + 13);
        place(segments[i], product * clamp(V.s * n - i, 0, 1));
        for (const node of [bars[i], segments[i], aText[i].parentNode, bText[i].parentNode]) node.classList.toggle("ex-sel", i === selected);
      });
      place(biasSegment, row.bias * V.c);
      const net = up + down, final = net + V.q * (M.result - net);
      netArrow.set(zeroX, sumX(net), V.s > 0);
      netArrow.g.classList.toggle("ex-final", !post);
      resultArrow.set(zeroX, sumX(final), Boolean(post) && V.q > 0);
      sumCaption.textContent = V.s <= 0 ? "" : V.q > 0 && post ? `Σ, then ${post.label || "the last step"}` : V.c > 0 && hasBias ? `Σ, then + ${f.biasLabel || "b"}` : "Σ: all products added up";

      const kind = `s-${resultKind}`, where = row.label ? `${row.label}: ` : "";
      let calc = `${where}pair the numbers up by position`;
      if (V.q > 0 && post) calc = `${where}${post.label || ""} of ${fmt(M.total, digits)} &nbsp;→&nbsp; ${row.out} = <b class="${kind}">${fmt(M.result, digits)}</b>`;
      else if (V.c > 0 && hasBias) calc = `${where}Σ = ${fmt(M.sum, digits)}, + ${f.biasLabel || "b"} ${signed(row.bias, digits)} &nbsp;→&nbsp; <b class="${kind}">${fmt(M.total, digits)}</b>`;
      else if (V.s > 0) calc = `${where}Σ = <b class="${kind}">${fmt(net, digits)}</b>`;
      else if (V.m > 0) calc = `${where}each bar = one pair's product`;
      say(ui.calc, calc);
      let about = "Tap a pair (a column) to read its numbers.";
      if (selected >= 0) {
        const i = selected;
        about = `pair ${i + 1}${names[i] ? ` (${esc(names[i])})` : ""}: ${fmt(row.a[i], digits)} × ${signed(row.b[i], digits)} = <b class="${kind}">${fmt(products[i], digits)}</b>`;
      }
      say(ui.item, about);
    }
    const engine = stagedFigure({ root, order: ["m", "s", "c", "q"], time: { m: 800, s: 1200, c: 700, q: 800 }, scenario, draw,
      stages: { pairs: {}, multiply: { m: 1 }, sum: { m: 1, s: 1 }, bias: { m: 1, s: 1, c: 1 }, post: { m: 1, s: 1, c: 1, q: 1 } },
      pick: (step) => ({ r: step.row || 0 }) });

    function values() {
      const rows = scenario(engine.active).rows, base = scenario(null).rows, out = { n: String(n), "#digits": {} };
      rows.forEach((row, k) => {
        const M = measure(row), before = measure(base[k] || row), mine = { sum: M.sum, bias: row.bias, total: M.total, result: M.result, "result.before": before.result,
          "sum.before": before.sum, pos: M.pos, neg: M.neg, big: String(M.big + 1), "big.val": M.products[M.big], "big.a": row.a[M.big], "big.b": row.b[M.big],
          row: row.label, out: row.out };
        row.a.forEach((v, i) => { mine[`a${i + 1}`] = v; mine[`b${i + 1}`] = row.b[i]; mine[`p${i + 1}`] = M.products[i]; });
        for (const key in mine) {
          out[`r${k + 1}.${key}`] = mine[key];
          if (k === 0) out[key] = mine[key];
          out["#digits"][`r${k + 1}.${key}`] = digits; out["#digits"][key] = digits;
        }
      });
      return out;
    }
    function resultList() {
      const rows = scenario(engine.active).rows, base = engine.active ? scenario(null).rows : null;
      return rows.map((row, k) => ({ label: row.out, kind: resultKind, digits, value: measure(row).result, before: base && base[k] ? measure(base[k]).result : undefined }));
    }
    let glowing = [];
    if (state) {                                  /* built again for another number of pairs: same view, same what-if, same highlight */
      engine.V = { ...engine.V, ...state.V };
      engine.active = state.active;
      engine.S = scenario(engine.active);
      glowing = state.glowing;
      if (glowing.length) engine.highlight(glowing);
    }
    engine.paint();
    return { go: engine.go, stop: engine.stop, highlight: (layers) => { glowing = layers; engine.highlight(layers); }, apply: engine.apply, refresh: engine.refresh,
      values, results: resultList, svg: root, n, state: () => ({ V: { ...engine.V }, active: engine.active, glowing }) };
  }

  /* Figure kind "curve": one or more functions on a plot, a point on the curve, a second point h further, the rise / run triangle,
   * the step shrinking to nothing, the tangent. Spec: see the header. */
  function curveFigure(stageEl, f, ui) {
    const fns = f.fns.map((fn, k) => ({ key: `f${k + 1}`, kind: "pred", label: "f(x)", ...fn })), xName = f.xName || "x", hName = f.hName || "h";
    const digits = f.digits === undefined ? 2 : f.digits, SMALL = 0.02;
    function scenario(set) {
      let d = { h: 1, ...(typeof f.data === "function" ? f.data() : f.data) };
      for (const key in set || {}) {
        if (key === "add") for (const name in set.add) d[name] += set.add[name];
        else if (key === "fn") d = { ...d, ...set.fn(d) };
        else d[key] = set[key];
      }
      if (!d.h) d.h = 1e-6;
      return d;
    }
    const safe = (v) => (Number.isFinite(v) ? v : 0);
    function measure(fn, d, h = d.h) {
      const y = fn.f(d.x, d), y2 = fn.f(d.x + h, d), eps = 1e-4;
      const tangent = fn.df ? fn.df(d.x, d) : (fn.f(d.x + eps, d) - fn.f(d.x - eps, d)) / (2 * eps);
      return { y: safe(y), y2: safe(y2), rise: safe(y2 - y), slope: safe((y2 - y) / h), tangent: safe(tangent) };
    }

    const W = 560, H = 330;
    const root = svg("svg", { class: "ex-svg", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": f.label || "A curve, a point on it, and its slope" }, stageEl);
    const p = plot(root, { ...f.plot, pad: { right: 14, top: 12, bottom: 38, ...(f.plot.pad || {}) } });
    const make = (tag, cls, fig, attrs = {}) => svg(tag, fig ? { class: cls, "data-fig": fig, ...attrs } : { class: cls, ...attrs }, p.layer);
    const yLow = p.yMin - (p.yMax - p.yMin), yHigh = p.yMax + (p.yMax - p.yMin), PX = (x) => p.x(x), PY = (y) => p.y(clamp(y, yLow, yHigh));
    const paths = fns.map((fn) => make("path", "ex-curve", `curve ${fn.key}`, { style: `--c:var(--${fn.kind})` }));
    const dropX = make("line", "ex-drop", "x"), dropY = make("line", "ex-drop", "y");
    const secant = make("line", "ex-secant", "secant"), tangentLine = make("line", "ex-tan", "tangent");
    const run = make("line", "ex-run", "run"), rise = make("line", "ex-rise", "rise");
    const runText = make("text", "ex-num ex-run-t", "run", { "text-anchor": "middle" }), riseText = make("text", "ex-num ex-rise-t", "rise");
    const dotQ = make("circle", "ex-dot ex-dot2", "second", { r: 5.5 }), dotP = make("circle", "ex-dot", "point", { r: 6.5 });
    const shown = {}, say = (node, text) => { if (node && shown[node.className] !== text) { shown[node.className] = text; node.innerHTML = text; } };
    const show = (node, on) => { node.style.display = on ? "" : "none"; };
    const lineThrough = (node, x0, y0, slope, reach = 1) => {
      const xa = x0 - (x0 - p.xMin) * reach, xb = x0 + (p.xMax - x0) * reach;
      setAttrs(node, { x1: PX(xa), y1: PY(y0 + slope * (xa - x0)), x2: PX(xb), y2: PY(y0 + slope * (xb - x0)) });
    };

    function draw(d, V) {
      const r = clamp(V.r || 0, 0, fns.length - 1), fn = fns[r], h = d.h * (1 - V.k * (1 - SMALL)), M = measure(fn, d, h);
      fns.forEach((one, k) => {
        let path = "", pen = false;
        for (let i = 0; i <= 140; i += 1) {
          const x = p.xMin + (p.xMax - p.xMin) * i / 140, y = one.f(x, d);
          if (!Number.isFinite(y) || y < yLow || y > yHigh) { pen = false; continue; }
          path += `${pen ? "L" : "M"}${PX(x).toFixed(1)},${PY(y).toFixed(1)}`;
          pen = true;
        }
        paths[k].setAttribute("d", path || "M0,0");
        paths[k].classList.toggle("ex-off", k !== r);
      });
      const X = PX(d.x), Y = PY(M.y), X2 = PX(d.x + h), Y2 = PY(M.y2), kind = `s-${fn.kind}`;
      setAttrs(dotP, { cx: X, cy: Y, style: `--c:var(--${fn.kind})` });
      setAttrs(dropX, { x1: X, x2: X, y1: Y, y2: Y + (p.y(p.yMin) - Y) * V.p });
      setAttrs(dropY, { x1: X, x2: X + (p.x(p.xMin) - X) * V.p, y1: Y, y2: Y });
      setAttrs(dotQ, { cx: X2, cy: Y2, style: `--c:var(--${fn.kind})` });
      setAttrs(run, { x1: X, y1: Y, x2: X + (X2 - X) * V.t, y2: Y });
      setAttrs(rise, { x1: X2, y1: Y, x2: X2, y2: Y + (Y2 - Y) * V.t });
      setAttrs(runText, { x: (X + X2) / 2, y: Y + (M.rise >= 0 ? 15 : -6) });
      setAttrs(riseText, { x: X2 + (h >= 0 ? 6 : -6), y: (Y + Y2) / 2 + 4, "text-anchor": h >= 0 ? "start" : "end" });
      const roomy = Math.abs(X2 - X) > 44;
      runText.textContent = roomy ? `${hName} = ${num(h, 2)}` : "";
      riseText.textContent = roomy && Math.abs(Y2 - Y) > 12 ? fmt(M.rise, digits) : "";
      lineThrough(secant, d.x, M.y, M.slope);
      lineThrough(tangentLine, d.x, M.y, M.tangent, V.g);
      show(dotP, V.p > 0); show(dropX, V.p > 0); show(dropY, V.p > 0); show(dotQ, V.q > 0);
      for (const node of [run, rise, runText, riseText, secant]) show(node, V.t > 0);
      dotQ.style.opacity = V.q; secant.style.opacity = V.t * (1 - 0.6 * V.g);
      show(tangentLine, V.g > 0);

      let calc = fns.map((one) => `<span class="s-${one.kind}">▬</span> ${one.label}`).join(" &nbsp; ");
      if (V.g > 0) calc = `slope of the tangent at ${xName} = ${num(d.x, 2)}: <b class="s-grad">${fmt(M.tangent, digits)}</b>`;
      else if (V.t > 0) calc = `<span class="s-pred">rise</span> ÷ <span class="s-data">run</span> = ${fmt(M.rise, 3)} ÷ ${num(h, 3)} = <b class="s-grad">${fmt(M.slope, digits)}</b>`;
      else if (V.q > 0) calc = `${hName} = ${num(d.h, 2)} further: ${xName} = ${num(d.x + d.h, 2)} → <b class="${kind}">${fmt(M.y2, digits)}</b>`;
      else if (V.p > 0) calc = `at ${xName} = ${num(d.x, 2)}: ${fn.label} = <b class="${kind}">${fmt(M.y, digits)}</b>`;
      say(ui.calc, calc);
    }
    const engine = stagedFigure({ root, order: ["p", "q", "t", "k", "g"], time: { p: 600, q: 600, t: 800, k: 1800, g: 800 }, scenario, draw,
      stages: { curve: {}, point: { p: 1 }, slope: { p: 1, g: 1 }, second: { p: 1, q: 1 }, triangle: { p: 1, q: 1, t: 1 }, shrink: { p: 1, q: 1, t: 1, k: 1 },
        tangent: { p: 1, q: 1, t: 1, k: 1, g: 1 } },
      pick: (step) => ({ r: Math.max(0, fns.findIndex((fn) => fn.key === step.fn)) }) });

    function values() {
      const d = scenario(engine.active), base = scenario(null), out = { "#digits": {} };
      for (const key in d) if (typeof d[key] === "number") out[key] = d[key];
      Object.assign(out, { x: d.x, h: d.h, x2: d.x + d.h, "h.small": d.h * SMALL, "x.before": base.x });
      fns.forEach((fn, k) => {
        const M = measure(fn, d), small = measure(fn, d, d.h * SMALL), before = measure(fn, base);
        const mine = { y: M.y, y2: M.y2, rise: M.rise, slope: M.slope, "slope.small": small.slope, tangent: M.tangent, "y.before": before.y, "tangent.before": before.tangent,
          "slope.before": before.slope };
        for (const key in mine) {
          out[`${fn.key}.${key}`] = mine[key];
          if (k === 0) out[key] = mine[key];
          out["#digits"][`${fn.key}.${key}`] = digits; out["#digits"][key] = digits;
        }
      });
      return out;
    }
    function resultList() {
      const now = values(), before = engine.active ? scenario(null) : null;
      let old = null;
      if (before) { const keep = engine.active; engine.active = null; old = values(); engine.active = keep; }
      return (f.results || []).map((r) => ({ label: r.label, kind: r.kind || "grad", digits: r.digits === undefined ? digits : r.digits, value: safe(now[r.token]),
        before: old ? safe(old[r.token]) : undefined }));
    }
    engine.paint();
    return { go: engine.go, stop: engine.stop, highlight: engine.highlight, apply: engine.apply, refresh: engine.refresh, values, results: resultList, svg: root };
  }
  /* Figure kind "softmaxFlow": one column per class. Scores (logits) → ÷ T → exp → add up → ÷ total = probabilities
   * → −log of the correct one (the loss) → p − y (the push on each logit). Spec: see the header. */
  function softmaxFlowFigure(stageEl, f, ui) {
    const read = () => (typeof f.data === "function" ? f.data() : f.data);
    const first = read(), n = first.z.length, hasT = first.T !== undefined, zName = f.zLabel || "z";
    const fit = (list) => Array.from({ length: n }, (_, i) => Number((list || [])[i]) || 0);
    const edge = (list, sign) => list.reduce((best, v, i) => (sign * v > sign * list[best] ? i : best), 0);
    function scenario(set) {
      const d = read();
      let z = fit(d.z), T = Number(d.T) > 0 ? Number(d.T) : 1, correct = Number(d.correct) || 0;
      const labels = Array.from({ length: n }, (_, i) => String((d.labels || [])[i] || `class ${i + 1}`));
      if (set) {
        if (set.z) z = fit(set.z);
        if (set.equal) { const middle = math.mean(z); z = z.map(() => middle); }
        if (set.scale !== undefined) z = z.map((v) => v * set.scale);
        if (set.add !== undefined) z = z.map((v) => v + set.add);
        for (const one of [].concat(set.raise || [])) z = z.map((v, i) => (i === one.i ? v + one.by : v));
        if (set.T !== undefined) T = set.T;
        if (set.scaleT !== undefined) T *= set.scaleT;
        if (set.correct !== undefined) correct = set.correct === "top" ? edge(z, 1) : set.correct === "low" ? edge(z, -1) : set.correct;
        if (set.fn) { const more = set.fn({ z, T, correct }); z = more.z ? fit(more.z) : z; T = more.T === undefined ? T : more.T; correct = more.correct === undefined ? correct : more.correct; }
      }
      return { z, T: Math.max(T, 0.001), correct, labels };
    }
    function measure(S) {
      const s = S.z.map((v) => clamp(v / S.T, -600, 600)), top = Math.max(...s), rel = s.map((v) => Math.exp(v - top)), relSum = rel.reduce((a, v) => a + v, 0);
      const p = rel.map((v) => v / relSum), e = s.map((v) => Math.exp(v)), c = clamp(Math.round(S.correct), 0, n - 1);
      return { s, rel, p, e, total: e.reduce((a, v) => a + v, 0), c, loss: -Math.log(Math.max(p[c], 1e-300)), push: p.map((v, i) => v - (i === c ? 1 : 0)),
        iTop: edge(p, 1), iLow: edge(p, -1) };
    }
    const big = (v) => (v >= 1e5 || (v > 0 && v < 0.005) ? v.toExponential(1).replace("e+", "e").replace("-", "−") : fmt(v, 2));
    const pct = (v) => `${(v * 100).toFixed(1)}%`;

    /* ── build the picture: five bands, top to bottom ── */
    const W = 560, xL = 66, xR = 548, gap = (xR - xL) / n, colX = (i) => xL + (i + 0.5) * gap, barWidth = clamp(gap * 0.46, 6, 46);
    const zTop = 42, zBottom = 86, eTop = 124, eBase = 184, stripY = 200, pTop = 252, pBase = 310, lossY = 340, H = first.correct === undefined ? 334 : 382;   // no correct class = no loss band
    const root = svg("svg", { class: "ex-svg", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": f.label || "Scores turned into probabilities, step by step" }, stageEl);
    const make = (tag, cls, fig, attrs = {}, parent = root) => svg(tag, fig ? { class: cls, "data-fig": fig, ...attrs } : { class: cls, ...attrs }, parent);
    const each = (fn) => Array.from({ length: n }, (_, i) => fn(i));
    const side = (text, y, fig) => { make("text", "ex-cap", fig, { x: 4, y }).textContent = text; };
    side("scores", 64, "z"); side("exp", 158, "exp"); side("total", stripY + 14, "sum"); side("share", 286, "p");
    const names = each((i) => make("text", "ex-cap ex-sf-name", "names", { x: colX(i), y: 14, "text-anchor": "middle" }));
    const zZero = make("line", "axis", "z", { x1: xL, x2: xR });
    const zGhost = each(() => make("rect", "ex-sf-ghost", "z"));
    const zBars = each(() => make("rect", "ex-sf-z", "z temp"));
    const zText = each((i) => make("text", "ex-num", "z temp", { x: colX(i), "text-anchor": "middle" }));
    make("line", "axis", "exp", { x1: xL, x2: xR, y1: eBase, y2: eBase });
    const eBars = each(() => make("rect", "ex-sf-e", "exp"));
    const eText = each((i) => make("text", "ex-num", "exp", { x: colX(i), "text-anchor": "middle" }));
    const strip = each(() => make("rect", "ex-sf-seg", "sum", { y: stripY, height: 18 }));
    const stripText = make("text", "ex-cap", "sum", { x: xL, y: stripY + 33 });
    make("line", "axis", "p", { x1: xL, x2: xR, y1: pBase, y2: pBase });
    const oneLine = make("line", "ex-sf-one", "p", { x1: xL, x2: xR, y1: pTop, y2: pTop });
    make("text", "ex-cap", "p", { x: xR, y: pTop - 4, "text-anchor": "end" }).textContent = "100%";
    const target = make("rect", "ex-sf-target", "correct push");
    const pBars = each(() => make("rect", "ex-sf-p", "p"));
    const pText = each((i) => make("text", "ex-num ex-sf-pt", "p", { x: colX(i), "text-anchor": "middle" }));
    const pushText = each((i) => make("text", "ex-num ex-sf-push", "push", { x: colX(i), y: pBase + 16, "text-anchor": "middle" }));
    const lossBar = make("rect", "ex-sf-loss", "loss", { x: xL, y: lossY, height: 12, rx: 3 });
    const lossText = make("text", "ex-cap ex-sf-loss-t", "loss", { x: xL, y: lossY + 33 });
    const lossSide = make("text", "ex-cap", "loss", { x: 4, y: lossY + 11 });
    let selected = -1, pinnedItem = -1;
    each((i) => {
      const column = svg("rect", { class: "ex-col", x: colX(i) - gap / 2, y: 0, width: gap, height: pBase + 22 }, root);
      column.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") { selected = i; engine.paint(); } });
      column.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") { selected = pinnedItem; engine.paint(); } });
      column.addEventListener("click", () => { pinnedItem = pinnedItem === i ? -1 : i; selected = pinnedItem; engine.paint(); });
    });
    const shown = {}, say = (node, text) => { if (node && shown[node.className] !== text) { shown[node.className] = text; node.innerHTML = text; } };
    const show = (node, on) => { node.style.display = on ? "" : "none"; };

    function draw(S, V) {
      const M = measure(S), shownZ = S.z.map((v, i) => v + V.d * (M.s[i] - v));
      let low = Math.min(0, ...S.z, ...M.s), high = Math.max(0, ...S.z, ...M.s);
      if (high - low < 1e-9) high = low + 1;
      const zY = (v) => zTop + (high - v) / (high - low) * (zBottom - zTop), relTop = Math.max(...M.rel), picked = V.l > 0;
      setAttrs(zZero, { y1: zY(0), y2: zY(0) });
      let from = xL;
      S.labels.forEach((label, i) => {
        const x = colX(i) - barWidth / 2, isCorrect = picked && i === M.c;
        names[i].textContent = isCorrect ? `✓ ${label}` : label;
        names[i].classList.toggle("ex-sf-ok", isCorrect);
        setAttrs(zBars[i], { x, width: barWidth, y: Math.min(zY(shownZ[i]), zY(0)), height: Math.abs(zY(shownZ[i]) - zY(0)) });
        setAttrs(zGhost[i], { x, width: barWidth, y: Math.min(zY(S.z[i]), zY(0)), height: Math.abs(zY(S.z[i]) - zY(0)) });
        show(zGhost[i], V.d > 0 && hasT);
        zText[i].textContent = fmt(shownZ[i], 2);
        zText[i].setAttribute("y", shownZ[i] >= 0 ? zY(shownZ[i]) - 4 : zY(shownZ[i]) + 13);
        const eHeight = (eBase - eTop) * M.rel[i] / relTop * V.e;
        setAttrs(eBars[i], { x, width: barWidth, y: eBase - eHeight, height: eHeight });
        eText[i].textContent = V.e > 0.5 ? big(M.e[i]) : "";
        eText[i].setAttribute("y", eBase - eHeight - 4);
        const width = (xR - xL) * M.p[i] * clamp(V.s * n - i, 0, 1);
        setAttrs(strip[i], { x: from, width });
        from += width;
        const pHeight = (pBase - pTop) * M.p[i] * V.n;
        setAttrs(pBars[i], { x, width: barWidth, y: pBase - pHeight, height: pHeight });
        pBars[i].classList.toggle("ex-off", picked && V.g < 0.5 && i !== M.c);
        pText[i].textContent = V.n > 0.5 ? pct(M.p[i]) : "";
        pText[i].setAttribute("y", pBase - pHeight - 4);
        pushText[i].textContent = V.g > 0.5 ? `${M.push[i] < 0 ? "↑" : "↓"} ${fmt(M.push[i], 2)}` : "";
        for (const node of [zBars[i], eBars[i], strip[i], pBars[i]]) node.classList.toggle("ex-sel", i === selected);
      });
      root.classList.toggle("ex-sf-shares", V.n >= 0.5);
      stripText.textContent = V.s <= 0 ? "" : V.n > 0 ? `each block ÷ ${big(M.total)} = its share of 1` : `all exp values end to end: Σ = ${big(M.total)}`;
      setAttrs(target, { x: colX(M.c) - barWidth / 2 - 4, width: barWidth + 8, y: pTop, height: pBase - pTop });
      show(target, V.g > 0); show(oneLine, V.n > 0);
      const lossWidth = (xR - xL) * clamp(M.loss / 5, 0, 1) * V.l;
      setAttrs(lossBar, { width: lossWidth });
      show(lossBar, picked);
      lossSide.textContent = picked ? "loss" : "";
      lossText.textContent = picked ? `−log(${fmt(M.p[M.c], 3)}) = ${fmt(M.loss, 3)}${M.loss > 5 ? "  (bar is full at 5)" : ""}` : "";

      let calc = "raw scores: any number, plus or minus";
      if (V.g > 0) calc = `<span class="s-grad">p − y</span>: ✓ ${esc(S.labels[M.c])} gets ${fmt(M.p[M.c], 2)} − 1 = <b class="s-grad">${fmt(M.push[M.c], 2)}</b>, the others keep their p`;
      else if (picked) calc = `<span class="s-loss">loss</span> = −log(${fmt(M.p[M.c], 3)}) = <b class="s-loss">${fmt(M.loss, 3)}</b>`;
      else if (V.n > 0) calc = `each exp ÷ ${big(M.total)} &nbsp;→&nbsp; shares that add up to <b class="s-pred">1</b>`;
      else if (V.s > 0) calc = `Σ of the exp row = <b>${big(M.total)}</b>`;
      else if (V.e > 0) calc = "exp of each score: all positive, the leader far ahead";
      else if (V.d > 0 && hasT) calc = `every score ÷ T = ÷ ${num(S.T, 2)}`;
      say(ui.calc, calc);
      let about = "Tap a column to read its numbers.";
      if (selected >= 0) {
        const i = selected;
        about = `${esc(S.labels[i])}: ${zName} = ${fmt(S.z[i], 2)}${hasT ? ` → ÷ T = ${fmt(M.s[i], 2)}` : ""} → exp = ${big(M.e[i])} → p = <b class="s-pred">${pct(M.p[i])}</b>`;
      }
      say(ui.item, about);
    }
    const engine = stagedFigure({ root, order: ["d", "e", "s", "n", "l", "g"], time: { d: 800, e: 900, s: 1200, n: 900, l: 800, g: 700 }, scenario, draw,
      stages: { logits: {}, temper: { d: 1 }, exp: { d: 1, e: 1 }, sum: { d: 1, e: 1, s: 1 }, divide: { d: 1, e: 1, s: 1, n: 1 },
        loss: { d: 1, e: 1, s: 1, n: 1, l: 1 }, push: { d: 1, e: 1, s: 1, n: 1, l: 1, g: 1 } } });

    function values() {
      const S = scenario(engine.active), M = measure(S), base = measure(scenario(null)), sorted = [...M.s].sort((a, z) => z - a);
      const out = { n: String(n), T: S.T, total: big(M.total), "total.before": big(base.total), psum: M.p.reduce((a, v) => a + v, 0),
        top: S.labels[M.iTop], "top.p": M.p[M.iTop], "top.pct": pct(M.p[M.iTop]), "top.pct.before": pct(base.p[M.iTop]), "top.z": S.z[M.iTop], "top.e": big(M.e[M.iTop]),
        low: S.labels[M.iLow], "low.p": M.p[M.iLow], "low.pct": pct(M.p[M.iLow]), "low.pct.before": pct(base.p[M.iLow]), "low.z": S.z[M.iLow], "low.e": big(M.e[M.iLow]),
        gap: sorted.length > 1 ? sorted[0] - sorted[1] : 0, ratio: big(Math.exp(clamp(sorted.length > 1 ? sorted[0] - sorted[1] : 0, -600, 600))),
        correct: S.labels[M.c], "p.correct": M.p[M.c], "pct.correct": pct(M.p[M.c]), "pct.correct.before": pct(base.p[base.c]), "push.correct": M.push[M.c],
        loss: M.loss, "loss.before": base.loss, uniform: Math.log(n), "#digits": { "p.correct": 3, "top.p": 3, "low.p": 3, loss: 3, "loss.before": 3, uniform: 3 } };
      S.z.forEach((v, i) => {
        const k = i + 1;
        Object.assign(out, { [`label${k}`]: S.labels[i], [`z${k}`]: v, [`s${k}`]: M.s[i], [`e${k}`]: big(M.e[i]), [`p${k}`]: M.p[i], [`pct${k}`]: pct(M.p[i]),
          [`pct${k}.before`]: pct(base.p[i]), [`g${k}`]: M.push[i] });
        out["#digits"][`p${k}`] = 3;
      });
      return out;
    }
    function resultList() {
      const now = values();
      let old = null;
      if (engine.active) { const keep = engine.active; engine.active = null; old = values(); engine.active = keep; }
      return (f.results || []).map((r) => ({ label: r.label, kind: r.kind || "pred", digits: r.digits === undefined ? 3 : r.digits,
        value: Number(now[r.token]) || 0, before: old ? Number(old[r.token]) || 0 : undefined }));
    }
    engine.paint();
    return { go: engine.go, stop: engine.stop, highlight: engine.highlight, apply: engine.apply, refresh: engine.refresh, values, results: resultList, svg: root };
  }
  /* Figure kind "shapes": the shape rule of a matrix product,  (m × n) · (n × p) → (m × p).
   * Two grids of cells. One row of A and one column of B slide next to each other and pair up (or not). The outer sizes make the result grid.
   * Spec: see the header. */
  function shapesFigure(stageEl, f, ui) {
    const MAX = 8, CELL = 18, kinds = { m: "data", n: "grad", p: "param", out: "pred", ...(f.kinds || {}) };
    const names = { a: "A", b: "B", out: "AB", ...(f.names || {}) };
    const whole = (v) => clamp(Math.round(Number(v) || 1), 1, MAX);
    function scenario(set) {
      let d = { ...(typeof f.data === "function" ? f.data() : f.data) };
      if (d.n2 === undefined) d.n2 = d.n;
      for (const key in set || {}) {
        if (key === "inner") { d.n = set.inner; d.n2 = set.inner; }
        else if (key === "add") for (const name in set.add) d[name] += set.add[name];
        else if (key === "swap") { if (set.swap) d = { m: d.n2, n: d.p, n2: d.m, p: d.n }; }
        else if (key === "fn") d = { ...d, ...set.fn(d) };
        else d[key] = set[key];
      }
      return { m: Number(d.m) || 1, n: Number(d.n) || 1, n2: Number(d.n2) || 1, p: Number(d.p) || 1 };
    }
    const sizes = (d) => { const m = whole(d.m), n = whole(d.n), n2 = whole(d.n2), p = whole(d.p); return { m, n, n2, p, ok: n === n2 }; };

    const W = 560, H = 266, top = 40, ax = 40, bx = 222, ox = 404, cx = 150, rowY = 214, colY = 238, nameY = 202;
    const root = svg("svg", { class: "ex-svg", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": f.label || "Two matrix shapes, their inner sizes compared, and the shape of the result" }, stageEl);
    const tint = (name) => `--c:var(--${name})`;
    const make = (tag, cls, fig, kind, attrs = {}) => svg(tag, { class: cls, "data-fig": fig, ...(kind ? { style: tint(kind) } : {}), ...attrs }, root);
    const cells = (x0, y0, rows, cols) => {
      let path = "";
      for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) path += `M${x0 + c * CELL},${y0 + r * CELL}h${CELL - 2}v${CELL - 2}h${2 - CELL}z`;
      return path || "M0,0";
    };
    const bar = (fig, kind, vertical, x0) => {
      const g = make("g", "ex-sh-bar", fig, kind), line = svg("line", {}, g), text = svg("text", { "text-anchor": vertical ? "end" : "middle" }, g);
      return { g, set(count, label, opacity, strong) {
        const length = count * CELL - 2;
        if (vertical) { setAttrs(line, { x1: x0 - 8, x2: x0 - 8, y1: top, y2: top + length }); setAttrs(text, { x: x0 - 14, y: top + length / 2 + 5 }); }
        else { setAttrs(line, { x1: x0, x2: x0 + length, y1: top - 8, y2: top - 8 }); setAttrs(text, { x: x0 + length / 2, y: top - 14 }); }
        text.textContent = label;
        g.style.opacity = opacity;
        g.classList.toggle("ex-strong", Boolean(strong));
      } };
    };
    const gridA = make("path", "ex-sh-grid", "A", kinds.m), gridB = make("path", "ex-sh-grid", "B", kinds.p), gridOut = make("path", "ex-sh-grid", "out", kinds.out);
    const markA = make("path", "ex-sh-mark", "inner n", kinds.n), markB = make("path", "ex-sh-mark", "inner n", kinds.n), markOut = make("path", "ex-sh-mark", "out", kinds.out);
    const bars = { aM: bar("m", kinds.m, true, ax), aN: bar("n inner", kinds.n, false, ax), bN: bar("n inner", kinds.n, true, bx), bP: bar("p", kinds.p, false, bx),
      oM: bar("m out", kinds.m, true, ox), oP: bar("p out", kinds.p, false, ox) };
    const nameA = make("text", "ex-cap", "A", "", { x: ax, y: nameY }), nameB = make("text", "ex-cap", "B", "", { x: bx, y: nameY }), nameOut = make("text", "ex-cap", "out", "", { x: ox, y: nameY });
    make("text", "ex-sh-op", "", "", { x: 202, y: 118, "text-anchor": "middle" }).textContent = "·";
    const equals = make("text", "ex-sh-op", "out", "", { x: 384, y: 118, "text-anchor": "middle" });
    const clash = make("text", "ex-cap ex-sh-no", "out", "", { x: ox - 8, y: 100 });
    const each = (fn) => Array.from({ length: MAX }, (_, k) => fn(k));
    const ties = each((k) => make("line", "ex-sh-tie", "inner", "", { x1: cx + k * CELL + 7, x2: cx + k * CELL + 7, y1: rowY + CELL - 2, y2: colY }));
    const rowGhost = each(() => make("rect", "ex-sh-ghost", "inner n", kinds.n, { width: CELL - 2, height: CELL - 2 }));
    const colGhost = each(() => make("rect", "ex-sh-ghost", "inner n", kinds.n, { width: CELL - 2, height: CELL - 2 }));
    const verdict = make("text", "ex-cap", "inner", "", { x: cx + MAX * CELL + 10, y: colY + 2 });
    const shown = {}, say = (node, text) => { if (node && shown[node.className] !== text) { shown[node.className] = text; node.innerHTML = text; } };
    const tag = (kind, text) => `<b class="s-${kind}" style="color:var(--${kind})">${text}</b>`;

    function draw(d, V) {
      const { m, n, n2, p, ok } = sizes(d), pairs = Math.min(n, n2), settled = V.i > 0.9;
      gridA.setAttribute("d", cells(ax, top, m, n)); gridA.style.opacity = V.a;
      gridB.setAttribute("d", cells(bx, top, n2, p)); gridB.style.opacity = V.b;
      markA.setAttribute("d", cells(ax, top, 1, n)); markA.style.opacity = V.a * V.i;
      markB.setAttribute("d", cells(bx, top, n2, 1)); markB.style.opacity = V.b * V.i;
      bars.aM.set(m, String(m), V.a, V.o > 0); bars.aN.set(n, String(n), V.a, V.i > 0 && V.o <= 0);
      bars.bN.set(n2, String(n2), V.b, V.i > 0 && V.o <= 0); bars.bP.set(p, String(p), V.b, V.o > 0);
      nameA.textContent = `${names.a}: ${m} × ${n}`; nameA.style.opacity = V.a;
      nameB.textContent = `${names.b}: ${n2} × ${p}`; nameB.style.opacity = V.b;
      for (let k = 0; k < MAX; k += 1) {
        setAttrs(rowGhost[k], { x: ax + k * CELL + (cx - ax) * V.i, y: top + (rowY - top) * V.i });
        setAttrs(colGhost[k], { x: bx + (cx + k * CELL - bx) * V.i, y: top + k * CELL + (colY - top - k * CELL) * V.i });
        rowGhost[k].style.display = V.i > 0 && k < n ? "" : "none";
        colGhost[k].style.display = V.i > 0 && k < n2 ? "" : "none";
        rowGhost[k].classList.toggle("ex-bad", settled && k >= pairs);
        colGhost[k].classList.toggle("ex-bad", settled && k >= pairs);
        ties[k].style.display = settled && k < pairs ? "" : "none";
      }
      verdict.textContent = !settled ? "" : ok ? `${n} = ${n2} ✓ all paired` : `${n} ≠ ${n2} ✗ ${Math.abs(n - n2)} unpaired`;
      verdict.setAttribute("class", `ex-cap ${ok ? "ex-sh-ok" : "ex-sh-no"}`);
      const out = ok ? 1 : 0;
      bars.oM.set(m, String(m), V.o * out, false); bars.oP.set(p, String(p), V.o * out, false);
      equals.textContent = V.o > 0 ? (ok ? "=" : "✗") : "";
      gridOut.setAttribute("d", cells(ox, top, m, p)); gridOut.style.opacity = V.r * out;
      markOut.setAttribute("d", cells(ox, top, 1, 1)); markOut.style.opacity = V.r * out;
      nameOut.textContent = ok ? `${names.out}: ${m} × ${p}` : ""; nameOut.style.opacity = V.r;
      clash.textContent = !ok && V.o > 0.5 ? "✗ no result" : "";

      let calc = "two tables of numbers, about to be multiplied";
      if (V.o > 0 && !ok) calc = `the inner sizes clash: ${tag(kinds.n, n)} ≠ ${tag(kinds.n, n2)}. No product.`;
      else if (V.r > 0) calc = `${names.out}: ${tag(kinds.m, m)} × ${tag(kinds.p, p)} = ${m * p} cells. Each cell = one dot product of ${n} pairs.`;
      else if (V.o > 0) calc = `the outer sizes survive: ${tag(kinds.m, m)} rows, ${tag(kinds.p, p)} columns`;
      else if (V.i > 0) calc = `a row of ${names.a} has ${tag(kinds.n, n)} numbers. A column of ${names.b} has ${tag(kinds.n, n2)}.`;
      else if (V.b > 0) calc = `${names.b}: ${tag(kinds.n, n2)} rows × ${tag(kinds.p, p)} columns`;
      else if (V.a > 0) calc = `${names.a}: ${tag(kinds.m, m)} rows × ${tag(kinds.n, n)} columns`;
      say(ui.calc, calc);
    }
    const engine = stagedFigure({ root, order: ["a", "b", "i", "o", "r"], time: { a: 500, b: 500, i: 1100, o: 700, r: 700 }, scenario, draw,
      stages: { left: { a: 1 }, right: { a: 1, b: 1 }, inner: { a: 1, b: 1, i: 1 }, outer: { a: 1, b: 1, i: 1, o: 1 }, result: { a: 1, b: 1, i: 1, o: 1, r: 1 } } });

    const count = (s) => (s.ok ? s.m * s.p : 0);
    function values() {
      const now = sizes(scenario(engine.active)), base = sizes(scenario(null));
      const one = (s) => ({ m: String(s.m), n: String(s.n), n2: String(s.n2), p: String(s.p), ok: s.ok ? "✓" : "✗", out: s.ok ? `${s.m} × ${s.p}` : "no result",
        cells: String(count(s)), pairs: String(s.n), mults: String(count(s) * s.n) });
      const out = one(now), before = one(base);
      for (const key in before) out[`${key}.before`] = before[key];
      return out;
    }
    function resultList() {
      const now = sizes(scenario(engine.active));
      return [{ label: "cells in the result", kind: kinds.out, digits: 0, value: count(now), before: engine.active ? count(sizes(scenario(null))) : undefined }];
    }
    engine.paint();
    return { go: engine.go, stop: engine.stop, highlight: engine.highlight, apply: engine.apply, refresh: engine.refresh, values, results: resultList, svg: root };
  }
  /* Figure kind "chain": a pipeline x → [link 1] → … → y. Forward values, then a small nudge that every link multiplies by its local slope,
   * then all the slopes multiplied into one number. Spec: see the header. */
  function chainFigure(stageEl, f, ui) {
    const read = () => (typeof f.data === "function" ? f.data() : f.data);
    const firstLinks = read().links, n = firstLinks.length, digits = f.digits === undefined ? 2 : f.digits;
    const xName = f.xName || "x", names = [xName, ...firstLinks.map((link, i) => link.out || `v${i + 1}`)], resultLabel = f.resultLabel || `d${names[n]}/d${xName}`;
    const safe = (v) => (Number.isFinite(v) ? v : 0);
    function scenario(set) {
      let d = { dx: 0.1, ...read() };
      const forced = {};
      for (const key in set || {}) {
        if (key === "add") for (const name in set.add) d[name] += set.add[name];
        else if (key === "fn") d = { ...d, ...set.fn(d) };
        else if (key === "slope") for (const one of [].concat(set.slope)) forced[one.i] = one.value;
        else d[key] = set[key];
      }
      const vals = [safe(d.x)], slopes = [], nudges = [safe(d.dx)];
      let shifted = safe(d.x) + safe(d.dx);
      d.links.slice(0, n).forEach((link, i) => {
        const v = vals[i], eps = 1e-4, local = link.df ? link.df(v) : (link.f(v + eps) - link.f(v - eps)) / (2 * eps);
        slopes.push(safe(i in forced ? forced[i] : local));
        vals.push(safe(link.f(v)));
        nudges.push(nudges[i] * slopes[i]);
        shifted = link.f(shifted);
      });
      const total = slopes.reduce((s, v) => s * v, 1), plain = Object.keys(forced).length === 0 && nudges[0] !== 0;
      return { x: vals[0], dx: nudges[0], vals, slopes, nudges, total, measured: plain ? safe((shifted - vals[n]) / nudges[0]) : total };
    }

    const W = 560, H = 304, gap = (W - 92) / n, colX = (k) => 46 + k * gap, boxW = clamp(gap * 0.5, 40, 76), boxY = 34, boxH = 46;
    const barTop = 134, barBottom = 208, barW = clamp(gap * 0.3, 14, 34);
    const root = svg("svg", { class: "ex-svg", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": f.label || "A nudge travels through a chain of steps; the slopes multiply" }, stageEl);
    const make = (tag, cls, fig, parent, attrs = {}) => svg(tag, fig ? { class: cls, "data-fig": fig, ...attrs } : { class: cls, ...attrs }, parent);
    const kindOf = (k) => (k === 0 ? f.xKind || "data" : k === n ? f.yKind || "pred" : "neutral");
    const links = firstLinks.map((link, i) => {
      const g = make("g", "ex-link", `links l${i + 1}`, root), x0 = colX(i) + boxW / 2 + 3, x1 = colX(i + 1) - boxW / 2 - 4, y = boxY + boxH / 2;
      svg("line", { x1: x0, x2: x1 - 7, y1: y, y2: y }, g);
      svg("polygon", { points: `${x1},${y} ${x1 - 8},${y - 5} ${x1 - 8},${y + 5}` }, g);
      svg("text", { class: "ex-cap", x: (x0 + x1) / 2, y: 22, "text-anchor": "middle" }, g).textContent = link.label || "";
      const slope = make("text", "ex-num ex-slope", `slopes s${i + 1}`, root, { x: (x0 + x1) / 2, y: boxY + boxH + 16, "text-anchor": "middle" });
      return { g, slope };
    });
    const boxes = names.map((name, k) => {
      const g = make("g", "ex-chip", `values v${k}`, root, { style: `--c:var(--${kindOf(k)})` });
      svg("rect", { x: colX(k) - boxW / 2, y: boxY, width: boxW, height: boxH, rx: 7 }, g);
      svg("text", { class: "ex-box-name", x: colX(k), y: boxY + 17, "text-anchor": "middle" }, g).textContent = name;
      return { g, value: svg("text", { x: colX(k), y: boxY + 37, "text-anchor": "middle" }, g) };
    });
    const zeroLine = make("line", "axis", "nudge", root, { x1: colX(0) - boxW / 2, x2: colX(n) + boxW / 2 });
    const bars = names.map((_, k) => make("rect", "ex-nbar", `nudge d${k}`, root, { x: colX(k) - barW / 2, width: barW }));
    const barText = names.map((_, k) => make("text", "ex-num", `nudge d${k}`, root,
      { x: k === 0 ? 4 : k === n ? W - 4 : colX(k), y: barBottom + 20, "text-anchor": k === 0 ? "start" : k === n ? "end" : "middle" }));
    const barCaption = make("text", "ex-cap", "nudge", root, { x: 4, y: barTop - 10 });
    const product = make("text", "ex-product", "product result", root, { x: W / 2, y: H - 18, "text-anchor": "middle" });
    const shown = {}, say = (node, text) => { if (node && shown[node.className] !== text) { shown[node.className] = text; node.innerHTML = text; } };

    function draw(S, V) {
      let low = Math.min(0, ...S.nudges), high = Math.max(0, ...S.nudges);
      if (high - low < 1e-9) high = low + 1;
      const barY = (v) => barTop + (high - v) / (high - low) * (barBottom - barTop);
      setAttrs(zeroLine, { y1: barY(0), y2: barY(0) });
      zeroLine.style.display = V.d > 0 ? "" : "none";
      barCaption.textContent = V.d > 0 ? "how far each value moves:" : "";
      names.forEach((name, k) => {
        const seen = k === 0 ? 1 : clamp(V.f * n - (k - 1), 0, 1), grown = k === 0 ? V.d : clamp(V.h * n - (k - 1), 0, 1), value = S.nudges[k] * grown;
        boxes[k].g.style.opacity = 0.12 + 0.88 * seen;
        boxes[k].value.textContent = seen > 0.5 ? fmt(S.vals[k], digits) : "?";
        setAttrs(bars[k], { y: Math.min(barY(value), barY(0)), height: Math.abs(barY(value) - barY(0)) });
        barText[k].textContent = grown > 0.5 ? `Δ${name} = ${fmt(S.nudges[k], 3)}` : "";
        if (k > 0) {
          links[k - 1].g.style.opacity = 0.25 + 0.75 * seen;
          links[k - 1].slope.textContent = grown > 0 ? `× ${fmt(S.slopes[k - 1], digits)}` : "";
        }
      });
      product.textContent = V.m > 0 ? `${S.slopes.map((s) => (s < 0 ? `(${fmt(s, digits)})` : fmt(s, digits))).join(" × ")} = ${fmt(S.total, digits)}` : "";
      product.style.opacity = V.m;

      const hop = clamp(Math.ceil(V.h * n - 1e-9), 1, n);
      let calc = `${xName} = ${fmt(S.x, digits)}`;
      if (V.m > 0) calc = `${resultLabel} = all the slopes multiplied = <b class="s-grad">${fmt(S.total, digits)}</b>`;
      else if (V.h > 0) calc = `Δ${names[hop]} = Δ${names[hop - 1]} × <span class="s-grad">${fmt(S.slopes[hop - 1], digits)}</span> = ${fmt(S.nudges[hop - 1], 3)} × ${signed(S.slopes[hop - 1], digits)} = <b>${fmt(S.nudges[hop], 3)}</b>`;
      else if (V.d > 0) calc = `nudge ${xName} by Δ${xName} = ${fmt(S.dx, 3)}`;
      else if (V.f > 0) calc = `forward: ${names.map((name, k) => `${name} = ${fmt(S.vals[k], digits)}`).join(" → ")}`;
      say(ui.calc, calc);
      say(ui.item, V.h > 0 ? "Each link multiplies the nudge it gets by its own local slope." : "");
    }
    const stages = { start: {}, forward: { f: 1 }, nudge: { f: 1, d: 1 } };
    for (let k = 1; k < n; k += 1) stages[`hop${k}`] = { f: 1, d: 1, h: k / n };
    stages.hops = { f: 1, d: 1, h: 1 };
    stages.product = { f: 1, d: 1, h: 1, m: 1 };
    const engine = stagedFigure({ root, order: ["f", "d", "h", "m"], time: { f: 1100, d: 600, h: 500 + 500 * n, m: 700 }, scenario, draw, stages });

    function values() {
      const S = scenario(engine.active), base = scenario(null);
      const out = { n: String(n), x: S.x, dx: S.dx, total: S.total, "total.before": base.total, measured: S.measured, dy: S.nudges[n], y: S.vals[n], "y.before": base.vals[n],
        "#digits": { dx: 3, dy: 3 } };
      names.forEach((_, k) => {
        out[`v${k}`] = S.vals[k]; out[`d${k}`] = S.nudges[k]; out["#digits"][`d${k}`] = 3;
        if (k > 0) { out[`s${k}`] = S.slopes[k - 1]; out[`s${k}.before`] = base.slopes[k - 1]; }
      });
      for (const key in out) if (key !== "#digits" && !(key in out["#digits"])) out["#digits"][key] = digits;
      return out;
    }
    const resultList = () => [{ label: resultLabel, kind: "grad", digits, value: scenario(engine.active).total, before: engine.active ? scenario(null).total : undefined }];
    engine.paint();
    return { go: engine.go, stop: engine.stop, highlight: engine.highlight, apply: engine.apply, refresh: engine.refresh, values, results: resultList, svg: root };
  }

  /* Figure kind "gradStep": a contour map of a two-knob loss bowl, the point, its two partial slopes as arrows, the gradient arrow (uphill),
   * the flip to downhill, the scaling by η, and the move to the new point. Spec: see the header. */
  function gradStepFigure(stageEl, f, ui) {
    const B = f.bowl, names = f.names || ["w", "b"], digits = f.digits === undefined ? 2 : f.digits, drawScale = f.arrowScale || 0.12;
    const finite = (v, fallback) => (Number.isFinite(v) ? v : fallback);
    function scenario(set) {
      let d = { eta: 0.1, ...(typeof f.data === "function" ? f.data() : f.data) };
      for (const key in set || {}) {
        if (key === "add") for (const name in set.add) d[name] += set.add[name];
        else if (key === "fn") d = { ...d, ...set.fn(d) };
        else if (key === "atBest") { d.w = B.best[0]; d.b = B.best[1]; }
        else if (key === "etaScale") d.eta *= set.etaScale;
        else d[key] = set[key];
      }
      return { w: finite(d.w, B.best[0]), b: finite(d.b, B.best[1]), eta: finite(d.eta, 0.1) };
    }
    function measure(S) {
      const [dw, db] = B.grad(S.w, S.b), nw = S.w - S.eta * dw, nb = S.b - S.eta * db;
      return { dw, db, len: Math.hypot(dw, db), loss: B.loss(S.w, S.b), nw, nb, lossNew: B.loss(nw, nb) };
    }

    const W = 560, H = f.height || 506;
    const root = svg("svg", { class: "ex-svg", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": f.label || "The gradient on a contour map of the loss" }, stageEl);
    const p = contourMap(root, B, f.map);
    function arrow(cls, fig) {
      const g = svg("g", { class: `ex-garrow ${cls}`, "data-fig": fig }, p.layer), line = svg("line", {}, g), head = svg("polygon", {}, g);
      const text = svg("text", { class: "ex-num" }, g);
      return { g, set(from, to, visible, label = "", dx = 0, dy = 0, anchor = "middle", at = 0.5) {
        const x0 = p.x(from[0]), y0 = p.y(from[1]), x1 = p.x(to[0]), y1 = p.y(to[1]), length = Math.hypot(x1 - x0, y1 - y0);
        g.style.display = visible && length > 1.5 ? "" : "none";
        if (length <= 1.5) return;
        const ux = (x1 - x0) / length, uy = (y1 - y0) / length, size = Math.min(11, length * 0.6), bx = x1 - ux * size, by = y1 - uy * size;
        setAttrs(line, { x1: x0, y1: y0, x2: bx, y2: by });
        head.setAttribute("points", `${x1},${y1} ${bx - uy * size * 0.5},${by + ux * size * 0.5} ${bx + uy * size * 0.5},${by - ux * size * 0.5}`);
        text.textContent = label;
        const room = anchor === "middle" ? 84 : 4;     // keep the whole label inside the map
        setAttrs(text, { x: clamp(x0 + (x1 - x0) * at + dx, p.x(p.xMin) + room, p.x(p.xMax) - room), y: clamp(y0 + (y1 - y0) * at + dy, p.y(p.yMax) + 14, p.y(p.yMin) - 5),
          "text-anchor": anchor });
      } };
    }
    const partW = arrow("ex-part-arrow", "dw"), partB = arrow("ex-part-arrow", "db"), main = arrow("ex-main-arrow", "grad down step");
    const ghost = svg("circle", { class: "ex-gpoint ex-ghost", "data-fig": "point", r: 8 }, p.layer);
    const ball = svg("circle", { class: "ex-gpoint", "data-fig": "point new", r: 9 }, p.layer);
    const shown = {}, say = (node, text) => { if (node && shown[node.className] !== text) { shown[node.className] = text; node.innerHTML = text; } };
    const pair = (a, b, d = digits) => `[${fmt(a, d)}, ${fmt(b, d)}]`;

    function draw(S, V) {
      const M = measure(S), P = [S.w, S.b], gx = M.dw * drawScale, gy = M.db * drawScale, corner = [S.w + gx, S.b];
      partW.set(P, [S.w + gx * V.a, S.b], V.a > 0 && V.n < 1, `∂L/∂${names[0]} = ${fmt(M.dw, digits)}`, 0, M.db >= 0 ? 16 : -8);
      partB.set(corner, [S.w + gx, S.b + gy * V.c], V.c > 0 && V.n < 1, `∂L/∂${names[1]} = ${fmt(M.db, digits)}`, 0, M.db >= 0 ? -8 : 17, "middle", 1);
      partW.g.style.opacity = 1 - V.n; partB.g.style.opacity = 1 - V.n;
      const k = (1 - 2 * V.n) * (drawScale + (S.eta - drawScale) * V.e) * V.g, tip = [S.w + M.dw * k, S.b + M.db * k];
      const label = V.g < 1 ? "" : V.n < 0.5 ? "∇L" : V.e > 0.5 ? "−η·∇L" : "−∇L";
      /* its label sits beside the middle of the arrow, on the side away from the two dashed parts */
      const ax = p.x(tip[0]) - p.x(P[0]), ay = p.y(tip[1]) - p.y(P[1]), long = Math.hypot(ax, ay) || 1, side = (-ay * (p.x(corner[0]) - p.x(P[0])) >= 0 ? -1 : 1);
      main.set(P, tip, V.g > 0, label, side * (-ay / long) * 20, side * (ax / long) * 20 + 5, "middle", 0.5);
      main.g.classList.toggle("ex-down", V.n > 0.5);
      setAttrs(ghost, { cx: p.x(S.w), cy: p.y(S.b) });
      ghost.style.display = V.u > 0 ? "" : "none";
      setAttrs(ball, { cx: p.x(S.w + (M.nw - S.w) * V.u), cy: p.y(S.b + (M.nb - S.b) * V.u) });

      let calc = `<span class="s-param">●</span> [${names[0]}, ${names[1]}] = ${pair(S.w, S.b)} &nbsp; <span class="s-loss">loss</span> ${fmt(M.loss, 3)}`;
      if (V.u > 0) calc = `${pair(S.w, S.b)} → <b class="s-param">${pair(M.nw, M.nb)}</b> &nbsp; <span class="s-loss">loss</span> ${fmt(M.loss, 3)} → <b class="s-loss">${fmt(M.loss + V.u * (M.lossNew - M.loss), 3)}</b>`;
      else if (V.e > 0) calc = `−η·∇L = −${fmt(S.eta, digits)} × ${pair(M.dw, M.db)} = <b class="s-grad">${pair(-S.eta * M.dw, -S.eta * M.db, 3)}</b>`;
      else if (V.n > 0) calc = `−∇L = <b class="s-pred">${pair(-M.dw, -M.db)}</b>: straight downhill`;
      else if (V.g > 0) calc = `∇L = <b class="s-grad">${pair(M.dw, M.db)}</b>, length ${fmt(M.len, digits)}: straight uphill`;
      else if (V.c > 0) calc = `∂L/∂${names[1]} = <b class="s-grad">${fmt(M.db, digits)}</b>: the slope when only ${names[1]} moves`;
      else if (V.a > 0) calc = `∂L/∂${names[0]} = <b class="s-grad">${fmt(M.dw, digits)}</b>: the slope when only ${names[0]} moves`;
      say(ui.calc, calc);
      say(ui.item, V.e > 0 ? "The arrow now has the true size of the step." : V.a > 0 ? `Slope arrows are drawn at ${fmt(drawScale * 100, 0)}% size, so they fit on the map.` : "");
    }
    const engine = stagedFigure({ root, order: ["a", "c", "g", "n", "e", "u"], time: { a: 700, c: 700, g: 800, n: 900, e: 800, u: 1000 }, scenario, draw,
      stages: { point: {}, dw: { a: 1 }, db: { a: 1, c: 1 }, grad: { a: 1, c: 1, g: 1 }, flip: { a: 1, c: 1, g: 1, n: 1 }, scale: { a: 1, c: 1, g: 1, n: 1, e: 1 },
        move: { a: 1, c: 1, g: 1, n: 1, e: 1, u: 1 } } });

    function values() {
      const S = scenario(engine.active), M = measure(S), before = measure(scenario(null));
      const dir = (v) => (Math.abs(v) < 0.05 ? "keep" : v > 0 ? "lower" : "raise");
      const out = { w: S.w, b: S.b, eta: S.eta, dw: M.dw, db: M.db, len: M.len, loss: M.loss, "w.new": M.nw, "b.new": M.nb, "loss.new": M.lossNew,
        "step.w": -S.eta * M.dw, "step.b": -S.eta * M.db, "down.w": -M.dw, "down.b": -M.db, "dw.before": before.dw, "db.before": before.db, "len.before": before.len, "loss.before": before.loss,
        "dw.dir": dir(M.dw), "db.dir": dir(M.db), "loss.dir": M.lossNew < M.loss - 1e-9 ? "down" : M.lossNew > M.loss + 1e-9 ? "up" : "nowhere",
        "#digits": { loss: 3, "loss.new": 3, "loss.before": 3, "step.w": 3, "step.b": 3 } };
      for (const key in out) if (key !== "#digits" && !(key in out["#digits"])) out["#digits"][key] = digits;
      return out;
    }
    function resultList() {
      const now = values(), old = engine.active ? measure(scenario(null)) : null, was = { dw: old && old.dw, db: old && old.db, len: old && old.len, loss: old && old.loss };
      return (f.results || [{ token: "dw", label: `∂L/∂${names[0]}` }, { token: "db", label: `∂L/∂${names[1]}` }]).map((r) => ({ label: r.label, kind: r.kind || "grad",
        digits: r.digits === undefined ? now["#digits"][r.token] : r.digits, value: finite(now[r.token], 0), before: old && r.token in was ? was[r.token] : undefined }));
    }
    engine.paint();
    return { go: engine.go, stop: engine.stop, highlight: engine.highlight, apply: engine.apply, refresh: engine.refresh, values, results: resultList, svg: root };
  }
  /* Figure kind "arrows": one or two 2-D vectors on a grid, and one operation on them (op): add · scale · length · unit · dot · cos.
   * Each op has its own stages. Spec: see the header. */
  function arrowsFigure(stageEl, f, ui) {
    const OPS = {
      add: { order: ["s", "g", "c"], stages: { vectors: {}, slide: { s: 1 }, sum: { s: 1, g: 1 }, slots: { s: 1, g: 1, c: 1 } }, grid: { xMin: -6, xMax: 6, yMin: -6, yMax: 6, unit: 34 } },
      scale: { order: ["l", "k"], stages: { vector: {}, slots: { l: 1 }, scale: { l: 1, k: 1 } }, grid: { xMin: -6, xMax: 6, yMin: -6, yMax: 6, unit: 34 } },
      length: { order: ["l", "q", "h", "r"], stages: { vector: {}, legs: { l: 1 }, squares: { l: 1, q: 1 }, sum: { l: 1, q: 1, h: 1 }, root: { l: 1, q: 1, h: 1, r: 1 } },
        grid: { xMin: -5, xMax: 9, yMin: -5, yMax: 9, unit: 29 } },
      unit: { order: ["l", "k"], stages: { vector: {}, length: { l: 1 }, divide: { l: 1, k: 1 } }, grid: { xMin: -4, xMax: 4, yMin: -4, yMax: 4, unit: 52 } },
      dot: { order: ["t", "d", "m"], stages: { vectors: {}, angle: { t: 1 }, shadow: { t: 1, d: 1 }, times: { t: 1, d: 1, m: 1 } }, grid: { xMin: -6, xMax: 6, yMin: -6, yMax: 6, unit: 36 } },
      cos: { order: ["u", "d"], stages: { vectors: {}, unit: { u: 1 }, shadow: { u: 1, d: 1 } }, grid: { xMin: -5, xMax: 5, yMin: -5, yMax: 5, unit: 42 } },
    };
    const op = OPS[f.op] ? f.op : "add", digits = f.digits === undefined ? 2 : f.digits;
    const aName = f.aLabel || (["add", "dot", "cos"].includes(op) ? "a" : "v"), bName = f.bLabel || "b", cName = f.cLabel || "c";
    const hat = (name) => `${name}̂`, slots = f.slotNames || ["x", "y"];
    const kindA = f.aKind || "data", kindB = f.bKind || "vec2", kindR = f.resultKind || "pred", tint = (name) => `--c:var(--${name})`;
    const pair = (list, fallback) => [0, 1].map((i) => { const v = Number((list || fallback)[i]); return Number.isFinite(v) ? v : 0; });
    const turned = ([x, y], angle) => [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)];
    const resized = (v, length) => { const now = Math.hypot(v[0], v[1]); return now ? [v[0] * length / now, v[1] * length / now] : [length, 0]; };
    function scenario(set) {
      const raw = typeof f.data === "function" ? f.data() : f.data, c = Number(raw.c);
      let d = { a: pair(raw.a, [1, 0]), b: pair(raw.b, [0, 1]), c: Number.isFinite(c) ? c : 1 };
      if (set) {
        if (set.a) d.a = pair(set.a, [1, 0]);
        if (set.b) d.b = pair(set.b, [0, 1]);
        if (set.c !== undefined) d.c = set.c;
        if (set.scaleA !== undefined) d.a = d.a.map((v) => v * set.scaleA);
        if (set.scaleB !== undefined) d.b = d.b.map((v) => v * set.scaleB);
        if (set.lengthA !== undefined) d.a = resized(d.a, set.lengthA);
        if (set.lengthB !== undefined) d.b = resized(d.b, set.lengthB);
        if (set.angle !== undefined) d.b = turned(resized(d.a, Math.hypot(d.b[0], d.b[1]) || 1), set.angle * Math.PI / 180);
        if (set.swapXY) d.a = [d.a[1], d.a[0]];
        if (set.swap) d = { ...d, a: d.b, b: d.a };
        if (set.fn) d = { ...d, ...set.fn(d) };
      }
      return d;
    }
    function measure(d) {
      const [ax, ay] = d.a, [bx, by] = d.b, la = Math.hypot(ax, ay), lb = Math.hypot(bx, by), dot = ax * bx + ay * by;
      const cos = la && lb ? clamp(dot / (la * lb), -1, 1) : 0;
      const r = op === "add" ? [ax + bx, ay + by] : op === "scale" ? [d.c * ax, d.c * ay] : la ? [ax / la, ay / la] : [0, 0];
      return { la, lb, dot, cos, deg: Math.acos(cos) * 180 / Math.PI, shadow: lb ? dot / lb : 0, r, sq1: ax * ax, sq2: ay * ay, sqsum: la * la,
        result: op === "length" ? la : op === "dot" ? dot : op === "cos" ? cos : Math.hypot(r[0], r[1]) };
    }

    /* ── build the picture (every op uses a few of these; the rest stay hidden) ── */
    const root = svg("svg", { class: "ex-svg", role: "img", "aria-label": f.label || "Vectors as arrows on a grid, computed step by step" }, stageEl);
    const grid = vecGrid(root, { ...OPS[op].grid, ...(f.grid || {}) }), X = grid.X, Y = grid.Y;
    const make = (tag, cls, fig, style) => svg(tag, style ? { class: cls, "data-fig": fig, style } : { class: cls, "data-fig": fig }, grid.layer);
    const area = make("polygon", "ex-area", "area result", tint(kindR));
    const sqX = make("polygon", "ex-area", "sq", tint(kindA)), sqY = make("polygon", "ex-area", "sq", tint(kindA)), sqH = make("polygon", "ex-area", "sum", tint(kindR));
    const circle = make("circle", "ex-ring", "circle");
    setAttrs(circle, { cx: X(0), cy: Y(0), r: grid.unit });
    const guide = make("line", "ex-drop", "shadow"), drop = make("line", "ex-drop", "shadow"), arc = make("path", "ex-arc", "angle");
    const legs = [kindA, kindB, kindA, kindB].map((kind) => make("line", "ex-leg", "legs", tint(kind)));
    const arrow = (kind, fig, extra = "") => { const one = grid.arrow(extra); setAttrs(one.g, { "data-fig": fig, style: tint(kind) }); return one; };
    const ghostA = arrow(kindA, "a", "ghost"), ghostB = arrow(kindB, "b", "ghost"), res = arrow(kindR, "result", "wide");
    const arrowB = arrow(kindB, "b"), shadowLine = make("line", "ex-shadow", "shadow result", tint(kindR)), arrowA = arrow(kindA, "a");   // the shadow lies on b
    const notes = [0, 1, 2, 3].map(() => make("text", "ex-glabel", "legs"));
    const line = (node, x0, y0, x1, y1) => setAttrs(node, { x1: X(x0), y1: Y(y0), x2: X(x1), y2: Y(y1) });
    const poly = (node, points) => node.setAttribute("points", points.map(([x, y]) => `${X(x)},${Y(y)}`).join(" "));
    const show = (node, on = true) => { node.style.display = on ? "" : "none"; };
    const note = (i, x, y, text, kind, fig, anchor = "middle", dx = 0, dy = 5) => {
      setAttrs(notes[i], { x: X(x) + dx, y: Y(y) + dy, "text-anchor": anchor, style: tint(kind), "data-fig": fig });
      notes[i].textContent = text;
    };
    const setArc = (from, turn, radius) => {
      const to = from + turn;
      arc.setAttribute("d", Math.abs(turn) < 1e-3 ? "M0,0" : `M${X(radius * Math.cos(from))},${Y(radius * Math.sin(from))} ` +
        `A${radius * grid.unit},${radius * grid.unit} 0 0 ${turn > 0 ? 0 : 1} ${X(radius * Math.cos(to))},${Y(radius * Math.sin(to))}`);
    };
    const turnOf = (ax, ay, bx, by) => {
      let turn = Math.atan2(by, bx) - Math.atan2(ay, ax);
      if (turn > Math.PI) turn -= 2 * Math.PI;
      if (turn <= -Math.PI) turn += 2 * Math.PI;
      return turn;
    };
    const n2 = (v) => num(v, digits), sg = (v) => (v < 0 ? `(${n2(v)})` : n2(v)), vec = (v) => `[${n2(v[0])}, ${n2(v[1])}]`;
    const shown = {}, say = (node, text) => { if (node && shown[node.className] !== text) { shown[node.className] = text; node.innerHTML = text; } };
    const cA = `s-${kindA}`, cB = `s-${kindB}`, cR = `s-${kindR}`, sA = `<span class="${cA}">${esc(aName)}</span>`, sB = `<span class="${cB}">${esc(bName)}</span>`;

    function draw(d, V) {
      const M = measure(d), [ax, ay] = d.a, [bx, by] = d.b, { la, lb } = M;
      for (const node of [area, sqX, sqY, sqH, circle, guide, drop, arc, shadowLine, ...legs, ghostA.g, ghostB.g, res.g, arrowB.g]) show(node, false);
      notes.forEach((node) => { node.textContent = ""; });
      const below = (y) => (y >= 0 ? 34 : -12), beside = (x) => (x >= 0 ? ["start", 8] : ["end", -8]);
      let calc = "";
      if (op === "add") {
        const rx = ax + bx, ry = ay + by;
        arrowA.set(0, 0, ax, ay, aName);
        show(arrowB.g); arrowB.set(ax * V.s, ay * V.s, ax * V.s + bx, ay * V.s + by, V.g > 0 ? "" : bName);
        show(ghostB.g, V.s > 0); ghostB.set(0, 0, bx, by, V.g > 0 ? bName : "");
        show(res.g, V.g > 0); res.set(0, 0, rx * V.g, ry * V.g, V.g >= 1 ? `${aName} + ${bName}` : "");
        if (V.c > 0) {
          legs.forEach((leg) => show(leg));
          line(legs[0], 0, 0, ax * V.c, 0); line(legs[1], ax, 0, ax + bx * V.c, 0);
          line(legs[2], rx, 0, rx, ay * V.c); line(legs[3], rx, ay, rx, ay + by * V.c);
          if (V.c >= 1) {
            const [anchor, dx] = beside(rx);
            note(0, ax / 2, 0, n2(ax), kindA, "legs a", "middle", 0, below(ry)); note(1, ax + bx / 2, 0, n2(bx), kindB, "legs b", "middle", 0, below(ry));
            note(2, rx, ay / 2, n2(ay), kindA, "legs a", anchor, dx); note(3, rx, ay + by / 2, n2(by), kindB, "legs b", anchor, dx);
          }
        }
        calc = `${sA} = <span class="${cA}">${vec(d.a)}</span> &nbsp; ${sB} = <span class="${cB}">${vec(d.b)}</span>`;
        if (V.c > 0) calc = `sideways: ${n2(ax)} + ${sg(bx)} = <b class="${cR}">${n2(rx)}</b> &nbsp; up: ${n2(ay)} + ${sg(by)} = <b class="${cR}">${n2(ry)}</b>`;
        else if (V.g > 0) calc = `${sA} + ${sB} = <b class="${cR}">${vec(M.r)}</b>: the shortcut from start to finish`;
        else if (V.s > 0) calc = `${sB} slides: its tail sits on the tip of ${sA}`;
      } else if (op === "scale") {
        const k = 1 + (d.c - 1) * V.k, sx = ax * k, sy = ay * k;
        arrowA.set(0, 0, ax, ay, aName);
        show(res.g, V.k > 0); res.set(0, 0, sx, sy, V.k >= 1 ? `${cName}·${aName}` : "");
        if (V.l > 0) {
          show(legs[0]); show(legs[2]);
          line(legs[0], 0, 0, sx * V.l, 0); line(legs[2], sx, 0, sx, sy * V.l);
          if (V.l >= 1) {
            const [anchor, dx] = beside(sx), kind = V.k > 0 ? kindR : kindA;
            note(0, sx / 2, 0, n2(sx), kind, "legs", "middle", 0, below(sy)); note(2, sx, sy / 2, n2(sy), kind, "legs", anchor, dx);
          }
        }
        calc = `${sA} = <span class="${cA}">${vec(d.a)}</span>`;
        if (V.k > 0) calc = `${n2(d.c)} × <span class="${cA}">${vec(d.a)}</span> = [ ${n2(d.c)}×${sg(ax)}, ${n2(d.c)}×${sg(ay)} ] = <b class="${cR}">${vec(M.r)}</b>`;
        else if (V.l > 0) calc = `${sA} = ${n2(ax)} sideways, ${n2(ay)} up`;
      } else if (op === "length") {
        const sgx = ax < 0 ? -1 : 1, sgy = ay < 0 ? -1 : 1, px = Math.min(1, 2 * V.l), py = Math.max(0, 2 * V.l - 1);
        arrowA.set(0, 0, ax, ay, V.r > 0 ? `‖${aName}‖ = ${num(la, digits)}` : aName);
        if (V.l > 0) { show(legs[0]); show(legs[2]); line(legs[0], 0, 0, ax * px, 0); line(legs[2], ax, 0, ax, ay * py); }
        if (V.q > 0) {
          const qx = Math.abs(ax) * V.q, qy = Math.abs(ay) * V.q;
          show(sqX); show(sqY);
          poly(sqX, [[0, 0], [ax, 0], [ax, -sgy * qx], [0, -sgy * qx]]); poly(sqY, [[ax, 0], [ax + sgx * qy, 0], [ax + sgx * qy, ay], [ax, ay]]);
          if (V.q >= 1) {
            note(0, ax / 2, -sgy * Math.abs(ax) / 2, `${slots[0]}² = ${n2(M.sq1)}`, kindA, "sq");
            note(1, ax + sgx * Math.abs(ay) / 2, ay / 2, `${slots[1]}² = ${n2(M.sq2)}`, kindA, "sq");
          }
        }
        if (V.h > 0) {
          const n = sgx * sgy;
          show(sqH); sqH.style.opacity = V.h;
          poly(sqH, [[0, 0], [ax, ay], [ax - n * ay, ay + n * ax], [-n * ay, n * ax]]);
          if (V.h >= 1) note(2, ax / 2 - n * ay * 0.72, ay / 2 + n * ax * 0.72, `area ${n2(M.sqsum)}`, kindR, "sum");
        }
        calc = `${sA} = <span class="${cA}">${vec(d.a)}</span>`;
        if (V.r > 0) calc = `√${n2(M.sqsum)} = <b class="${cR}">${num(la, 3)}</b>: from an area back to a side`;
        else if (V.h > 0) calc = `${n2(M.sq1)} + ${n2(M.sq2)} = <b class="${cR}">${n2(M.sqsum)}</b>: the area of the square on the arrow`;
        else if (V.q > 0) calc = `${slots[0]}² = ${n2(M.sq1)} &nbsp; ${slots[1]}² = ${n2(M.sq2)}`;
        else if (V.l > 0) calc = `two legs: ${n2(ax)} sideways, ${n2(ay)} up. They meet at a right angle.`;
      } else if (op === "unit") {
        const k = la ? 1 + (1 / la - 1) * V.k : 1;
        show(circle);
        arrowA.set(0, 0, ax, ay, aName);
        if (V.l > 0 && la) note(0, ax / 2, ay / 2, `‖${aName}‖ = ${n2(la)}`, kindR, "len", "middle", ay / la * 20, ax / la * 20 + 5);
        show(res.g, V.k > 0 && la > 0); res.set(0, 0, ax * k, ay * k, V.k >= 1 ? hat(aName) : "");
        calc = `${sA} = <span class="${cA}">${vec(d.a)}</span> &nbsp; dashed circle = every point at distance 1`;
        if (!la) calc = `${sA} = [0, 0]: no direction to keep, and nothing to divide by`;
        else if (V.k > 0) calc = `<span class="${cA}">${vec(d.a)}</span> ÷ ${n2(la)} = <b class="${cR}">[${num(M.r[0], 3)}, ${num(M.r[1], 3)}]</b>: length 1`;
        else if (V.l > 0) calc = `‖${esc(aName)}‖ = √(${n2(M.sq1)} + ${n2(M.sq2)}) = <b class="${cR}">${num(la, 3)}</b>`;
      } else if (op === "dot") {
        arrowA.set(0, 0, ax, ay, aName);
        show(arrowB.g); arrowB.set(0, 0, bx, by, bName);
        const from = Math.atan2(ay, ax), turn = turnOf(ax, ay, bx, by), ok = la > 0 && lb > 0;
        if (V.t > 0 && ok) {
          show(arc); setArc(from, turn * V.t, 0.75);
          if (V.t >= 1) note(0, 1.5 * Math.cos(from + turn / 2), 1.5 * Math.sin(from + turn / 2), `θ ${num(M.deg, 0)}°`, "text", "angle");
        }
        if (V.d > 0 && ok) {
          const fx = M.shadow * bx / lb, fy = M.shadow * by / lb;
          show(guide); show(drop); show(shadowLine);
          line(guide, -9 * bx / lb, -9 * by / lb, 9 * bx / lb, 9 * by / lb);
          line(drop, ax, ay, ax + (fx - ax) * V.d, ay + (fy - ay) * V.d); line(shadowLine, 0, 0, fx * V.d, fy * V.d);
        }
        if (V.m > 0 && ok) {
          const side = bx * ay - by * ax >= 0 ? -1 : 1, nx = -by / lb * side, ny = bx / lb * side, h = Math.abs(M.shadow) * V.m;
          show(area); poly(area, [[0, 0], [bx, by], [bx + nx * h, by + ny * h], [nx * h, ny * h]]);
          if (V.m >= 1 && h > 0.35) note(1, bx / 2 + nx * h * 0.7, by / 2 + ny * h * 0.7, `area ${n2(Math.abs(M.dot))}`, kindR, "area result");
        }
        calc = `${sA} = <span class="${cA}">${vec(d.a)}</span> &nbsp; ${sB} = <span class="${cB}">${vec(d.b)}</span>`;
        if (!ok) calc = "A zero vector has no direction: the dot product is 0.";
        else if (V.m > 0) calc = `shadow × ‖${esc(bName)}‖ = ${sg(M.shadow)} × ${n2(lb)} = <b class="${cR}">${n2(M.dot)}</b>`;
        else if (V.d > 0) calc = `shadow = ‖${esc(aName)}‖ cos θ = ${n2(la)} × ${sg(M.cos)} = <b class="${cR}">${n2(M.shadow)}</b>`;
        else if (V.t > 0) calc = `‖${esc(aName)}‖ = ${n2(la)} &nbsp; ‖${esc(bName)}‖ = ${n2(lb)} &nbsp; θ = ${num(M.deg, 0)}° &nbsp; cos θ = ${n2(M.cos)}`;
      } else {
        const ok = la > 0 && lb > 0, ka = la ? 1 + (1 / la - 1) * V.u : 1, kb = lb ? 1 + (1 / lb - 1) * V.u : 1;
        const from = Math.atan2(ay, ax), turn = turnOf(ax, ay, bx, by);
        show(circle); show(arrowB.g);
        show(ghostA.g, V.u > 0); ghostA.set(0, 0, ax, ay); show(ghostB.g, V.u > 0); ghostB.set(0, 0, bx, by);
        arrowA.set(0, 0, ax * ka, ay * ka, V.u >= 1 ? "" : aName); arrowB.set(0, 0, bx * kb, by * kb, V.u >= 1 ? "" : bName);
        if (ok) { show(arc); setArc(from, turn, 0.55); note(0, 2.5 * Math.cos(from + turn / 2), 2.5 * Math.sin(from + turn / 2), `θ ${num(M.deg, 0)}°`, "text", "angle"); }
        if (ok && V.u >= 1) {      // the unit arrows are short: their names sit just outside the circle, turned away from each other
          const away = turn >= 0 ? -0.3 : 0.3;
          note(2, 1.45 * Math.cos(from + away), 1.45 * Math.sin(from + away), hat(aName), kindA, "a");
          note(3, 1.45 * Math.cos(from + turn - away), 1.45 * Math.sin(from + turn - away), hat(bName), kindB, "b");
        }
        if (V.d > 0 && ok) {
          const ux = ax / la, uy = ay / la, vx = bx / lb, vy = by / lb, fx = M.cos * vx, fy = M.cos * vy;
          show(guide); show(drop); show(shadowLine);
          line(guide, -9 * vx, -9 * vy, 9 * vx, 9 * vy); line(drop, ux, uy, ux + (fx - ux) * V.d, uy + (fy - uy) * V.d); line(shadowLine, 0, 0, fx * V.d, fy * V.d);
        }
        calc = `${sA} · ${sB} = ${n2(M.dot)} &nbsp; ‖${esc(aName)}‖ = ${n2(la)} &nbsp; ‖${esc(bName)}‖ = ${n2(lb)}`;
        if (!ok) calc = "A zero vector has no direction: there is no angle to measure.";
        else if (V.d > 0) calc = `shadow of ${esc(hat(aName))} on ${esc(hat(bName))} = cos θ = <b class="${cR}">${n2(M.cos)}</b>`;
        else if (V.u > 0) calc = `${n2(M.dot)} ÷ (${n2(la)} × ${n2(lb)}) = <b class="${cR}">${n2(M.cos)}</b>: both arrows now have length 1`;
      }
      say(ui.calc, calc);
      say(ui.item, "");
    }
    const engine = stagedFigure({ root, order: OPS[op].order, time: { s: 900, g: 800, c: 900, l: 900, k: 1100, q: 900, h: 800, r: 600, t: 700, d: 900, m: 900, u: 1100 },
      stages: OPS[op].stages, scenario, draw });

    function valuesOf(set) {
      const d = scenario(set), M = measure(d);
      return { a1: d.a[0], a2: d.a[1], b1: d.b[0], b2: d.b[1], c: d.c, r1: M.r[0], r2: M.r[1], la: M.la, lb: M.lb, dot: M.dot, cos: M.cos, deg: M.deg,
        shadow: M.shadow, sq1: M.sq1, sq2: M.sq2, sqsum: M.sqsum, result: M.result };
    }
    function values() {
      const now = valuesOf(engine.active), base = valuesOf(null), out = { "#digits": {} };
      for (const key in now) {
        out[key] = now[key]; out[`${key}.before`] = base[key];
        out["#digits"][key] = out["#digits"][`${key}.before`] = key === "deg" ? 0 : digits;
      }
      return out;
    }
    function resultList() {
      const now = valuesOf(engine.active), base = engine.active ? valuesOf(null) : null;
      return (f.results || []).map((r) => ({ label: r.label, kind: r.kind || kindR, digits: r.digits === undefined ? digits : r.digits, value: now[r.token] || 0,
        before: base ? base[r.token] || 0 : undefined }));
    }
    engine.paint();
    return { go: engine.go, stop: engine.stop, highlight: engine.highlight, apply: engine.apply, refresh: engine.refresh, values, results: resultList, svg: root };
  }
  /* Figure kind "ladder": a recipe. Named quantities, one row each (name · bar · value), every row computed from the data and the rows above.
   * Spec: see the header. */
  function ladderFigure(stageEl, f, ui) {
    const rows = f.rows || [], n = rows.length, digits = f.digits === undefined ? 2 : f.digits;
    const read = () => (typeof f.data === "function" ? f.data() : f.data) || {};
    const safe = (v) => (Number.isFinite(v) ? v : 0), digitsOf = (row) => (row.digits === undefined ? digits : row.digits);
    function scenario(set) {
      let d = { ...read() };
      for (const key in set || {}) {
        if (key === "add") for (const name in set.add) d[name] += set.add[name];
        else if (key === "scale") for (const name in set.scale) d[name] *= set.scale[name];
        else if (key === "fn") d = { ...d, ...set.fn(d) };
        else d[key] = set[key];
      }
      const v = {};
      rows.forEach((row) => { v[row.key] = safe(Number(row.calc(d, v))); });
      return { d, v };
    }
    const W = 560, rowH = n > 7 ? 30 : n > 5 ? 36 : 42, top = 10, H = top + n * rowH + 6, xL = 168, xR = 432, barH = Math.min(18, rowH - 14);
    const root = svg("svg", { class: "ex-svg", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": f.label || "A recipe: each row is computed from the rows above" }, stageEl);
    let selected = -1;
    const parts = rows.map((row, i) => {
      const y = top + i * rowH, g = svg("g", { class: "ex-ld-row", "data-fig": `${row.key}${row.fig ? ` ${row.fig}` : ""}`, style: `--c:var(--${row.kind || "neutral"})` }, root);
      if (row.total) svg("line", { class: "axis", x1: 6, x2: W - 6, y1: y - 2, y2: y - 2 }, g);
      svg("text", { class: "ex-ld-name", x: 6, y: y + barH + 1 }, g).textContent = row.label || row.key;
      svg("rect", { class: "ex-ld-track", x: xL, y: y + 3, width: xR - xL, height: barH, rx: 3 }, g);
      const bar = svg("rect", { class: "ex-pbar", y: y + 3, height: barH, rx: 2 }, g), zero = svg("line", { class: "axis", y1: y, y2: y + barH + 6 }, g);
      const value = svg("text", { class: "ex-num ex-ld-val", x: xR + 8, y: y + barH + 1 }, g);
      const hit = svg("rect", { class: "ex-col", x: 0, y: y - 2, width: W, height: rowH }, g);
      hit.addEventListener("click", () => { selected = selected === i ? -1 : i; engine.paint(); });
      return { g, bar, zero, value };
    });
    const shown = {}, say = (node, text) => { if (node && shown[node.className] !== text) { shown[node.className] = text; node.innerHTML = text; } };
    const textOf = (row, value) => (row.format ? String(row.format(value)) : fmt(value, digitsOf(row)));
    const howOf = (row, S) => {
      const t = (value, d = digitsOf(row)) => signed(safe(Number(value)), d);
      const how = row.how ? row.how(S.d, S.v, t) : "";
      return `${esc(row.label || row.key)}${how ? ` = ${how}` : ""} = <b class="s-${row.kind || "neutral"}">${textOf(row, S.v[row.key])}</b>`;
    };

    function draw(S, V) {
      /* one bar scale per unit (rows without a unit: their own scale) */
      const range = {};
      rows.forEach((row, i) => {
        const name = row.unit || `#${i}`, value = S.v[row.key], full = row.full ? safe(Number(row.full(S.d, S.v))) : 0, r = range[name] || (range[name] = { low: 0, high: 0 });
        r.low = Math.min(r.low, value, full); r.high = Math.max(r.high, value, full);
      });
      /* a scale with only negative values: zero in the middle of the track, so the bar visibly points LEFT from the zero line.
         (With zero at the right end, a full-width negative bar looked just like a full-width positive one.) */
      for (const name in range) if (range[name].low < 0 && range[name].high <= 0) range[name].high = -range[name].low;
      rows.forEach((row, i) => {
        const r = range[row.unit || `#${i}`], span = r.high - r.low > 1e-12 ? r.high - r.low : 1, grown = clamp(V.k - i, 0, 1), value = S.v[row.key];
        const X = (v) => xL + (v - r.low) / span * (xR - xL), x0 = X(0), x1 = X(value * grown);
        setAttrs(parts[i].bar, { x: Math.min(x0, x1), width: Math.abs(x1 - x0) });
        setAttrs(parts[i].zero, { x1: x0, x2: x0 });
        parts[i].value.textContent = grown > 0.5 ? textOf(row, value) : "?";
        parts[i].g.style.opacity = 0.22 + 0.78 * grown;
        parts[i].g.classList.toggle("ex-sel", i === selected);
      });
      const last = clamp(Math.ceil(V.k - 1e-9), 0, n) - 1;
      say(ui.calc, last >= 0 ? howOf(rows[last], S) : "Each row is computed from the rows above it.");
      say(ui.item, selected >= 0 ? howOf(rows[selected], S) : "Tap a row to read how it is computed.");
    }
    const stages = { start: { k: 0 } };
    rows.forEach((row, i) => { stages[row.key] = { k: i + 1 }; });
    stages.all = { k: n };
    const engine = stagedFigure({ root, order: ["k"], time: { k: 900 }, scenario, draw, stages });

    function values() {
      const S = scenario(engine.active), base = scenario(null), out = { n: String(n), "#digits": {} };
      const put = (name, value, before, d) => {
        if (typeof value !== "number") { if (typeof value === "string") out[name] = value; return; }
        out[name] = safe(value); out[`${name}.before`] = safe(typeof before === "number" ? before : value);
        out["#digits"][name] = d; out["#digits"][`${name}.before`] = d;
      };
      for (const name in S.d) put(name, S.d[name], base.d[name], digits);
      rows.forEach((row) => {
        put(row.key, S.v[row.key], base.v[row.key], digitsOf(row));
        if (row.format) { out[`${row.key}.text`] = String(row.format(S.v[row.key])); out[`${row.key}.text.before`] = String(row.format(base.v[row.key])); }
      });
      return out;
    }
    function resultList() {
      const S = scenario(engine.active), base = engine.active ? scenario(null) : null;
      const list = f.results || (n ? [{ token: rows[n - 1].key, label: rows[n - 1].label, kind: rows[n - 1].kind }] : []);
      return list.map((r) => {
        const row = rows.find((one) => one.key === r.token), pick = (T) => safe(Number(r.token in T.v ? T.v[r.token] : T.d[r.token]));
        /* a row with its own format: the result line shows the same text as the row (7,850 · 2.2 × 10⁻⁸), not the bare number */
        const own = row && row.format ? (T) => String(row.format(pick(T))) : null;
        return { label: r.label || r.token, kind: r.kind || (row && row.kind) || "pred", digits: r.digits === undefined ? (row ? digitsOf(row) : digits) : r.digits,
          value: pick(S), before: base ? pick(base) : undefined, text: own ? own(S) : undefined, beforeText: own && base ? own(base) : undefined };
      });
    }
    engine.paint();
    return { go: engine.go, stop: engine.stop, highlight: engine.highlight, apply: engine.apply, refresh: engine.refresh, values, results: resultList, svg: root };
  }
  /* every figure kind registers itself on its own line (new kinds: add your function above, your line below) */
  explain.figures = { fitSum: fitSumFigure };
  explain.figures.dotSum = dotSumFigure;
  explain.figures.curve = curveFigure;
  explain.figures.arrows = arrowsFigure;
  explain.figures.chain = chainFigure;
  explain.figures.gradStep = gradStepFigure;
  explain.figures.shapes = shapesFigure;
  explain.figures.softmaxFlow = softmaxFlowFigure;
  explain.figures.ladder = ladderFigure;
  explain.stagedFigure = stagedFigure;

  /* ── HTML figures: a page-local explainer figure whose picture is an HTML string, drawn again for every stage.
   * Five dialects that were born on the pages (same job, different def shapes). Each returns a figure function for spec.figure.
   * Docs: "HTML FIGURES" in the header. For a new page take html.figure. ── */
  function htmlFigBase(stageEl, delay) {
    let timer = 0, pending = null;
    const finish = (value) => { clearTimeout(timer); if (pending) { const resolve = pending; pending = null; resolve(value); } };
    return {
      finish,
      wait: (animate) => (animate ? new Promise((resolve) => { pending = resolve; timer = setTimeout(() => finish(true), delay); }) : Promise.resolve(true)),
      glow: (names) => stageEl.querySelectorAll("[data-fig]").forEach((node) => node.classList.toggle("ex-glow", node.dataset.fig.split(" ").some((name) => names.includes(name)))),
    };
  }
  const htmlFig = {
    /* 05-01, 05-02 (was htmlFigure). def = { order, base, draw(c) → html, calc(c) → text, values(set), results(set, changed) }   c = { stage, at, set, f } */
    figure(def) {
      return function (stageEl, f, ui) {
        let set = null, stage = def.order[0], glow = [];
        const base = htmlFigBase(stageEl, 800);
        const ctx = () => ({ stage, at: Math.max(0, def.order.indexOf(stage)), set: { ...(def.base || {}), ...(set || {}) }, f });
        function draw() {
          stageEl.innerHTML = `<div class="xfig${glow.length ? " ex-dim" : ""}">${def.draw(ctx())}</div>`;
          base.glow(glow);
          ui.calc.innerHTML = def.calc ? def.calc(ctx()) : "";
        }
        return {
          go(step, animate) { base.finish(false); stage = step.stage || def.order[0]; draw(); return base.wait(animate); },
          stop() { base.finish(false); }, refresh: draw,
          highlight(layers) { glow = layers; draw(); },
          apply(change) { set = change; draw(); },
          values: () => (def.values ? def.values(ctx().set) : {}),
          results: () => (def.results ? def.results(ctx().set, set !== null) : []),
        };
      };
    },
    /* 08-03, 08-04 (was stagedFig). def = { stages, render({ at, stage, set }) → html, calc({ at, stage, set }) → text, values(set), results(set) }   set = {} without a what-if */
    staged(def) {
      return (stageEl, _spec, ui) => {
        let set = {}, stage = def.stages[0], glow = [];
        const base = htmlFigBase(stageEl, 900);
        const draw = () => {
          const at = def.stages.indexOf(stage);
          stageEl.innerHTML = `<div class="xfig${glow.length ? " ex-dim" : ""}">${def.render({ at, stage, set })}</div>`;
          base.glow(glow);
          ui.calc.innerHTML = def.calc ? def.calc({ at, stage, set }) : "";
        };
        return {
          go(step, animate) { base.finish(false); stage = step.stage || def.stages[0]; draw(); return base.wait(animate); },
          stop() { base.finish(false); }, refresh: draw,
          highlight(layers) { glow = layers || []; draw(); },
          apply(change) { set = change || {}; draw(); },
          values() { return def.values(set); },
          results() { return def.results ? def.results(set) : []; },
        };
      };
    },
    /* 04-01, 04-03, 04-04 (was stageFig). def = { order, calc(set) → c, html(c, at), caption(c, at), values(c, before), results(c, before, changed) }
       wrapper .xf, plus .xf-grow on a new stage or what-if */
    xf(def) {
      return function (stageEl, f, ui) {
        let set = null, stage = def.order[0], glow = [], grow = false;
        const base = htmlFigBase(stageEl, 900);
        function draw() {
          const c = def.calc(set), at = Math.max(0, def.order.indexOf(stage));
          stageEl.innerHTML = `<div class="xf${glow.length ? " ex-dim" : ""}${grow ? " xf-grow" : ""}">${def.html(c, at)}</div>`;
          base.glow(glow);
          ui.calc.innerHTML = def.caption ? def.caption(c, at) : "";
          grow = false;
        }
        return {
          go(step, animate) { base.finish(false); stage = step.stage || def.order[0]; grow = !!animate; draw(); return base.wait(animate); },
          stop() { base.finish(false); }, refresh: draw,
          highlight(layers) { glow = layers; draw(); },
          apply(change) { set = change; grow = true; draw(); },
          values() { return def.values(def.calc(set), def.calc(null)); },
          results() { return def.results ? def.results(def.calc(set), def.calc(null), !!set) : []; },
        };
      };
    },
    /* 06-03, 06-04, 06-05 (was stageFig). def = { stages, calc(set) → c, draw(c, at, set) → html, caption(c, at), values(c, before, set), results(c, before, set) }
       wrapper .xf, plus .xf-new on a new stage or what-if (class "nw" in your html = what this stage adds) */
    paint: ({ stages, calc, draw, caption, values, results }) => (stageEl, f, ui) => {
      let set = null, at = 0, glow = [];
      const base = htmlFigBase(stageEl, 900);
      function paint(fresh) {
        const c = calc(set);
        stageEl.innerHTML = `<div class="xf${glow.length ? " ex-dim" : ""}${fresh ? " xf-new" : ""}">${draw(c, at, set)}</div>`;
        base.glow(glow);
        ui.calc.innerHTML = caption ? caption(c, at) : "";
      }
      return {
        go(step, animate) { base.finish(false); at = Math.max(0, stages.indexOf(step.stage)); paint(animate); return base.wait(animate); },
        stop() { base.finish(false); }, refresh() { paint(false); },
        highlight(layers) { glow = layers; paint(false); },
        apply(change) { set = change || null; paint(true); },
        values() { return values ? values(calc(set), calc(null), set) : {}; },
        results() { return results ? results(calc(set), calc(null), set) : []; },
      };
    },
    /* 08-01, 08-02 (was panelFigure). def = { stages, scenario(set) → S, render(S, k, cls) → { html, calc, item }, values(S, base), results(S, base) }
       cls(n) → the class for a part that appears at stage n: " pf-off" before, " pf-new" when it is new. Wrapper .pf */
    panel(def) {
      return (stageEl, f, ui) => {
        let set = null, k = 0, glow = [];
        const base = htmlFigBase(stageEl, 900);
        const S = () => def.scenario(set);
        function draw(fresh) {
          const cls = (n) => (k < n ? " pf-off" : fresh && k === n ? " pf-new" : "");
          const out = def.render(S(), k, cls);
          stageEl.innerHTML = `<div class="pf${glow.length ? " ex-dim" : ""}">${out.html}</div>`;
          base.glow(glow);
          ui.calc.innerHTML = out.calc || ""; ui.item.innerHTML = out.item || "";
        }
        draw(false);
        return {
          go(step, animate) { base.finish(false); k = Math.max(0, def.stages.indexOf(step.stage)); draw(Boolean(animate)); return base.wait(animate); },
          stop() { base.finish(false); }, refresh() { draw(false); },
          highlight(layers) { glow = layers; draw(false); },
          apply(change) { set = change || null; draw(false); },
          values() { return def.values(S(), def.scenario(null)); },
          results() { return def.results ? def.results(S(), set ? def.scenario(null) : null) : []; },
        };
      };
    },
  };
  explain.html = htmlFig;

  /* ══ SCENE ════════════════════════════════════════════════════════════════════════════════════════
   * AiLab.scene(container, spec): a stepped system scene. One fixed picture of components (nodes) joined by wires;
   * every step only changes its state: which nodes are lit, badges, gauges, queues, which wires carry packets.
   * Spec format: see STEPPED SYSTEM SCENES in the header. CSS: SCENE in style.css (.scene, .sc-…).
   * Rules kept here: no sizes are read from the DOM, no NaN reaches an attribute, and the packet positions depend only on the
   * animation clock (requestAnimationFrame time), so the test kit's fake clock gives the same pixels on every run.
   */
  const SCENE_ICONS = {                                   /* 24 × 24 line icons, drawn for this course */
    client: "M5 5h14v10H5z M2.5 18.5h19 M9 9h6",
    user: "M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8z M4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6",
    server: "M4 4.5h16v6H4z M4 13.5h16v6H4z M7.5 7.5h1 M7.5 16.5h1 M12 7.5h5 M12 16.5h5",
    gpu: "M7 7h10v10H7z M10 10h4v4h-4z M9.5 3.5V7 M14.5 3.5V7 M9.5 17v3.5 M14.5 17v3.5 M3.5 9.5H7 M3.5 14.5H7 M17 9.5h3.5 M17 14.5h3.5",
    queue: "M4 6h16 M4 12h16 M4 18h10",
    proxy: "M3.5 9h14 M14 5.5L17.5 9L14 12.5 M20.5 15h-14 M10 11.5L6.5 15l3.5 3.5",
    shield: "M12 3l8 3v6c0 4.5-3.4 7.7-8 9c-4.6-1.3-8-4.5-8-9V6z M8.5 12l2.5 2.5l4.5-5",
    db: "M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3v12c0 1.7-3.1 3-7 3s-7-1.3-7-3z M5 6c0 1.7 3.1 3 7 3s7-1.3 7-3 M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3",
    doc: "M7 3h7l4 4v14H7z M14 3v4h4 M10 12h5 M10 16h5",
    model: "M12 3l9 5l-9 5l-9-5z M3 12.5l9 5l9-5 M3 17l9 5l9-5",
    tool: "M14.5 4.5a4.5 4.5 0 0 0-4.2 6.2L4 17v3h3l6.3-6.3a4.5 4.5 0 0 0 6.2-4.2l-2.8 2.8l-2.6-.7l-.7-2.6l2.8-2.8a4.5 4.5 0 0 0-1.7-.7z",
    search: "M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14z M16 16l5 5",
    loop: "M4.5 11a7.5 7.5 0 0 1 13-4l2 2 M19.5 4v5h-5 M19.5 13a7.5 7.5 0 0 1-13 4l-2-2 M4.5 20v-5h5",
    chat: "M4 5h16v11H10l-5 4v-4H4z M8 9h8 M8 12h5",
    image: "M4 5h16v14H4z M4 16l5-5l4 4l3-3l4 4 M15 9h1",
    memory: "M3.5 8h17v8h-17z M7.5 8v8 M12 8v8 M16.5 8v8 M6 16v3 M18 16v3",
    clock: "M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16z M12 8v4l3 2",
    table: "M4 5h16v14H4z M4 10h16 M4 15h16 M10 5v14",
    target: "M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16z M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z",
    knobs: "M5 7h14 M5 12h14 M5 17h14 M9 5v4 M15 10v4 M8 15v4",
    cloud: "M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.5a4.3 4.3 0 0 1-.5 8.5z",
    text: "M5 6h14 M5 10h14 M5 14h14 M5 18h8",
    bolt: "M13 3L5 13.5h6L10 21l8-10.5h-6z",
  };
  const SCENE_TAGS = { step: "Step", technique: "Technique", problem: "Problem", fix: "Fix", idea: "Key idea" };

  const SCENES = {};                                      /* every scene on the page, by its id: for deep links and AiLab.scene.open */
  const sceneLink = (hash) => { const m = /^#?(.+)-(\d+)$/.exec(hash || ""), api = m && SCENES[m[1]]; return api ? { api, step: Number(m[2]) } : null; };
  let sceneLinksWatched = false;
  /* <a href="#<id>-<n>"> anywhere on the page opens step n. A new hash is handled by the scene's own hashchange listener; this is for
     the link whose hash is already in the address bar (no hashchange fires then, so a second click would do nothing) */
  function watchSceneLinks() {
    if (sceneLinksWatched || typeof document === "undefined") return;
    sceneLinksWatched = true;
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
      if (!link || (link.target && link.target !== "_self")) return;
      const href = String(link.href || ""), cut = href.indexOf("#");
      if (cut < 0 || href.slice(0, cut) !== location.href.split("#")[0] || href.slice(cut) !== location.hash) return;
      const hit = sceneLink(href.slice(cut));
      if (hit) { event.preventDefault(); hit.api.open(hit.step); }
    });
  }

  function scene(container, spec) {
    const steps = spec.steps || [], nodes = spec.nodes || [], wires = spec.wires || [], packetKinds = spec.packets || {}, metricDefs = spec.metrics || [];
    const sid = spec.id || container.id || "scene";
    const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n])), wireById = Object.fromEntries(wires.map((w) => [w.id, w]));
    const wide = { w: 620, h: 400, ...spec.size };
    const columnOpt = spec.narrow === "column" ? {} : spec.narrow && spec.narrow.layout === "column" ? spec.narrow : null;   /* the automatic phone layout */
    const query = (text) => (typeof matchMedia !== "undefined" ? matchMedia(text) : null);
    const media = spec.narrow ? query(`(max-width: ${spec.narrowBelow || 600}px)`) : null, phone = query("(max-width: 600px)");
    const color = (kind) => `var(--${kind || "neutral"})`;
    const TW = 38, TH = 20, DEPTH = 22, HALF = TH + DEPTH / 2;       /* tile: half width, half height of its top face, depth; HALF = center → bottom */
    const attr = (value) => String(Math.round((Number(value) || 0) * 10) / 10);   /* a number for an SVG attribute: plain ASCII minus, never NaN */
    const textW = (text, px) => String(text).length * px * 0.61;     /* width of monospace text, without measuring the DOM */
    let narrow = Boolean(media && media.matches), index = -1, playing = true, clock = 0, since = 0, last = null, frame = 0;
    let parts = { nodes: {}, wires: {} }, flows = [], cycle = 0, shown = {}, wasOff = {}, view = { x: 0, y: 0, w: wide.w, h: wide.h }, stopCount = () => {};

    /* ── the fixed HTML around the picture ── */
    container.classList.add("scene");
    if (!spec.narrow) container.classList.add("sc-scroll");
    if (spec.stableHeight === false) container.classList.add("sc-loose");
    if (spec.stableHeight === "always") container.classList.add("sc-fixed");
    const anyDetail = steps.some((s) => s.detail);
    const marks = { "+": "add", "~": "change", "-": "gone", "−": "gone", "!": "bad" };
    const tagOf = (step) => (SCENE_TAGS[step.tag] ? step.tag : "step");
    /* every step's card and detail are in the page from the start, stacked in one grid cell: the cell is as tall as the tallest one,
       so nothing below the scene moves when the step changes (spec.stableHeight: false = only the current one takes room) */
    const cardHtml = (step, i) => {
      const tag = tagOf(step), body = [].concat(step.body || []), tip = typeof step.tip === "string" ? { html: step.tip } : step.tip;
      return `<div class="sc-card-in" aria-hidden="true"><div class="sc-card-top"><span class="sc-tag ${tag}">${SCENE_TAGS[tag]}</span><span class="sc-count">Step ${i + 1} / ${steps.length}</span></div>
        <h4>${step.title || step.name || ""}</h4>${body.map((p) => `<p>${p}</p>`).join("")}
        ${tip ? `<div class="sc-tip"><small>${tip.label || (tag === "idea" ? "Key idea" : "Good to know")}</small>${tip.html}</div>` : ""}
        ${step.changes && step.changes.length ? `<div class="sc-changes"><small>What changed</small><ul>${step.changes.map(([mark, html]) => `<li class="${marks[mark] || "change"}"><i>${mark === "-" ? "−" : esc(mark)}</i><span>${html}</span></li>`).join("")}</ul></div>` : ""}</div>`;
    };
    /* a metric's color is what the number IS (data, pred …). Red is never a tile's own color: it comes from a step's tone: "loss" */
    const metricKind = (m) => (m.kind && m.kind !== "loss" ? m.kind : "neutral");
    /* tile labels are uppercased by CSS. Greek letters keep their case (τ must not become Τ, η not Η): they get their own span */
    const keepCase = (html) => String(html === undefined ? "" : html).replace(/(<[^>]*>|&[#\w]+;)|([\u0370-\u03ff\u1f00-\u1fff]+)/g, (all, skip, greek) => skip || `<span class="sc-asis">${greek}</span>`);
    const plainLength = (html) => Math.max(1, [...String(html === undefined ? "" : html).replace(/<[^>]*>/g, "").replace(/&[#\w]+;/g, "x")].length);   /* characters you see */
    container.innerHTML = `
      <div class="sc-metrics">${metricDefs.map((m) => `<div class="sc-metric${metricKind(m) === "neutral" ? " plain" : ""}" data-m="${esc(m.id)}" style="--c: ${color(metricKind(m))}; --ln: ${plainLength(m.label)}"><small>${keepCase(m.label)}</small><b><span>–</span></b></div>`).join("")}</div>
      <div class="sc-stage"><svg class="sc-svg" role="img" aria-label="${esc(spec.label || "System diagram")}"></svg></div>
      <div class="sc-under">
        <div class="sc-legend">${Object.values(packetKinds).map((p) => `<span style="--c: ${color(p.kind)}"><i class="dot"></i>${p.label}</span>`).join("")}${(spec.legend || []).map((l) => `<span style="--c: ${color(l.kind)}"><i class="${l.shape || "square"}"></i>${l.label}</span>`).join("")}</div>
        <div class="btn-row sc-ctl"><button data-act="replay">↻ Replay</button><button data-act="pause">❚❚ Pause</button><button data-act="reset">↺ Reset</button></div>
      </div>
      ${anyDetail ? `<div class="sc-detail">${spec.detailTitle ? `<small>${spec.detailTitle}</small>` : ""}<div class="sc-detail-body ${esc(spec.detailClass || "")}">${steps.map((s) => `<div class="sc-detail-in" aria-hidden="true">${s.detail || ""}</div>`).join("")}</div></div>` : ""}
      <div class="sc-rail">${steps.map((s, i) => `<button class="sc-dot${s.tag === "problem" ? " problem" : ""}" data-go="${i}" title="${esc(s.name || `Step ${i + 1}`)}"><i>${i + 1}</i><span>${s.name || ""}</span></button>`).join("")}</div>
      <div class="sc-side">
        <div class="sc-nav"><button data-act="back">◀ Back</button><button class="primary" data-act="next"></button></div>
        <div class="sc-card">${steps.map(cardHtml).join("")}</div>
      </div>`;
    const q = (selector) => container.querySelector(selector);
    const root = q(".sc-svg"), card = q(".sc-card"), rail = q(".sc-rail"), pauseButton = q('[data-act="pause"]'), backButton = q('[data-act="back"]'), nextButton = q('[data-act="next"]');
    const dots = [...container.querySelectorAll(".sc-dot")], cardLayers = [...container.querySelectorAll(".sc-card-in")], detailLayers = [...container.querySelectorAll(".sc-detail-in")];

    /* the rail wraps into rows of equal length: at most 12 dots in a row, 10 on a phone (so a dot stays ≥ 28px wide at 390px) */
    function layRail() {
      const most = phone && phone.matches ? 10 : 12, rows = Math.max(1, Math.ceil(steps.length / most)), cols = Math.max(1, Math.ceil(steps.length / rows));
      rail.style.setProperty("--cols", cols);
      rail.classList.toggle("rows", rows > 1);
      dots.forEach((dot, i) => { dot.classList.toggle("row-start", i % cols === 0); dot.classList.toggle("row-end", i % cols === cols - 1 || i === dots.length - 1); });
    }

    /* ── geometry: everything is computed from the spec ── */
    const opt = (n, key) => (narrow && (n.narrow || columnOpt) ? (n.narrow || {})[key] : n[key]);   /* labelAt, badgeAt …: the phone layout never reuses the wide ones */
    const flat = (n) => n.shape === "flat";
    /* narrow: "column" = the nodes in spec order in one column. A wire between neighbors is a straight line; a wire that skips nodes
       takes a lane on the left (short detours inside, long ones outside); the column moves right to make room for the lanes. */
    /* collapse (column option, or one node's narrow: { collapse: true }): a hidden node gives up its slot and the nodes after it move up.
       So there is one column layout per set of collapsed nodes ("a|b" = the key) */
    const collapses = (n) => Boolean(columnOpt && (columnOpt.collapse || (n.narrow && n.narrow.collapse)));
    const anyCollapse = nodes.some(collapses);
    const goneKey = (state) => (anyCollapse && state ? nodes.filter((n) => collapses(n) && nodeOff(state, n.id)).map((n) => n.id).join("|") : "");
    const direct = (w) => Boolean(w.narrow && (w.narrow.via || w.narrow.straight));   /* the wire is not routed by the column: one line, or its own via */
    function layColumn(gone) {
      const gap = Number(columnOpt.gap) || 104, top = Number(columnOpt.top) || 48, order = {}, lane = {}, shift = {}, pos = {}, pairs = {}, detours = [];
      const auto = (n) => !(n.narrow && n.narrow.x !== undefined && n.narrow.y !== undefined);
      let slot = 0;
      for (const n of nodes) { if (gone.has(n.id)) order[n.id] = Math.max(0, slot - 1); else { order[n.id] = slot; slot += 1; } }
      for (const w of wires) {
        const a = nodeById[w.from], b = nodeById[w.to];
        if (!a || !b || !auto(a) || !auto(b) || direct(w) || w.from === w.to || gone.has(w.from) || gone.has(w.to)) continue;
        const lo = Math.min(order[w.from], order[w.to]), hi = Math.max(order[w.from], order[w.to]);
        if (hi - lo > 1) detours.push({ id: w.id, lo, hi }); else (pairs[lo] = pairs[lo] || []).push(w.id);
      }
      detours.sort((a, b) => (a.hi - a.lo) - (b.hi - b.lo));
      let lanes = 0;
      for (const d of detours) {
        let k = 0;
        while (detours.some((o) => lane[o.id] === k && o.lo <= d.hi && d.lo <= o.hi)) k += 1;
        lane[d.id] = k; lanes = Math.max(lanes, k + 1);
      }
      for (const ids of Object.values(pairs)) ids.forEach((id, i) => { shift[id] = (i - (ids.length - 1) / 2) * 16; });   /* two wires between the same neighbors: side by side */
      const x = Math.max(Number(columnOpt.x) || 60, lanes ? 62 + 12 * (lanes - 1) : 0);
      nodes.forEach((n) => { pos[n.id] = [x, top + order[n.id] * gap]; });
      return { pos, lane, lanes, shift, auto, gap, x, laneX: (k) => x - 54 - 12 * k };
    }
    const columns = {};
    const columnOf = (key) => { if (!columnOpt) return null; if (!columns[key]) columns[key] = layColumn(new Set(key ? key.split("|") : [])); return columns[key]; };
    let column = columnOf(""), builtKey = "", unionBox = null;
    const inColumn = (n) => Boolean(narrow && column && column.auto(n));
    const at = (n) => { if (inColumn(n)) return column.pos[n.id]; const p = (narrow && n.narrow) || n; return [Number(p.x) || 0, Number(p.y) || 0]; };
    function loopPoints(n, side, tight) {                            /* a self-loop: a bracket that leaves the tile and comes back to it */
      const [x, y] = at(n), d = flat(n) ? 8 : DEPTH, e = d / 2 + 10.4, sign = side === "left" || side === "above" ? -1 : 1;
      /* tight (column layout): the bracket keeps to the tile's left half, clear of the wire that leaves the tile's middle for the next node */
      const xa = tight ? 36 : 34, xb = tight ? 17 : 6, back = tight ? 14 : 20;
      if (side === "below" || side === "above") return [[x - xa, y + sign * (d / 2 + 5)], [x - xa, y + sign * (d / 2 + 36)], [x - xb, y + sign * (d / 2 + 36)], [x - xb, y + sign * (d / 2 + back)]];
      return [[x + sign * 24, y - e], [x + sign * 56, y - e], [x + sign * 56, y + e], [x + sign * 24, y + e]];
    }
    function wirePoints(w) {
      const from = nodeById[w.from], to = nodeById[w.to], own = (narrow && w.narrow) || {};
      const columned = inColumn(from) && inColumn(to) && !(narrow && direct(w));
      const via = (narrow ? own.via : w.via) || [];
      if (w.from === w.to && !via.length) return loopPoints(from, (narrow ? own.loop || (columned ? "below" : w.loop) : w.loop) || "right", columned);
      if (columned && column.lane[w.id] !== undefined) {             /* a detour: out of the tile's left corner, along its lane, back in */
        const k = column.lane[w.id], lx = column.laneX(k), dy = clamp((k - (column.lanes - 1) / 2) * 6, -6, 6), a = at(from), b = at(to);
        return [[a[0] - TW - 4, a[1] + dy], [lx, a[1] + dy], [lx, b[1] + dy], [b[0] - TW - 4, b[1] + dy]];
      }
      const pts = [at(from), ...via.map((p) => [p[0], p[1]]), at(to)];
      if (pts.length < 3 && w.from === w.to) return [];
      const trim = (p, toward) => {                                  /* stop at the edge of the tile, not at its center */
        const dx = toward[0] - p[0], dy = toward[1] - p[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
        const t = Math.min(len * 0.45, 1 / Math.hypot(ux / (TW + 7), uy / (HALF + 4)));
        return [p[0] + ux * t, p[1] + uy * t];
      };
      const first = trim(pts[0], pts[1]), end = trim(pts[pts.length - 1], pts[pts.length - 2]);
      pts[0] = first; pts[pts.length - 1] = end;
      const dx = columned ? column.shift[w.id] || 0 : 0;
      return dx ? pts.map((p) => [p[0] + dx, p[1]]) : pts;
    }
    const alongPoints = (pts, share) => {                            /* the point at share (0 … 1) of a polyline's length */
      let total = 0; const lens = [];
      for (let i = 1; i < pts.length; i += 1) { lens.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); total += lens[i - 1]; }
      let left = clamp(share, 0, 1) * total;
      for (let i = 0; i < lens.length; i += 1) {
        if (left <= lens[i] || i === lens.length - 1) { const t = lens[i] ? clamp(left / lens[i], 0, 1) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; }
        left -= lens[i];
      }
      return pts[0] || [0, 0];
    };
    function pill(parent, cls) {                                     /* a rounded label: { g, set(text, x, y, anchor) } */
      const g = svg("g", { class: cls }, parent), rect = svg("rect", { rx: 9, height: 18, y: -9 }, g), text = svg("text", { "text-anchor": "middle", y: 4 }, g);
      return { g, set(label, x, y, anchor = "middle") {
        const w = textW(label, 11) + 14, shift = anchor === "start" ? w / 2 : anchor === "end" ? -w / 2 : 0;
        const cx = clamp(x + shift, view.x + w / 2 + 2, Math.max(view.x + w / 2 + 2, view.x + view.w - w / 2 - 2));   /* always inside the picture */
        text.textContent = label; rect.setAttribute("width", attr(w)); rect.setAttribute("x", attr(-w / 2));
        g.setAttribute("transform", `translate(${attr(cx)} ${attr(y)})`);
      } };
    }
    const size = () => (narrow ? { w: 330, h: column ? 0 : 500, ...(typeof spec.narrow === "object" ? spec.narrow : {}) } : wide);

    /* ── one step's state = the spec's base state with the step's own state on top ── */
    const overlay = (a = {}, b = {}) => { const out = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) out[key] = { ...a[key], ...b[key] }; return out; };
    function stateOf(step) {
      const base = spec.state || {}, own = (step && step.state) || {};
      return { focus: own.focus || base.focus || null, flows: own.flows || base.flows || [], cycle: own.cycle === undefined ? base.cycle : own.cycle, nodes: overlay(base.nodes, own.nodes), wires: overlay(base.wires, own.wires) };
    }
    const states = steps.map(stateOf);
    const flowWires = (flow) => (flow.path || (flow.wire ? [flow.wire] : [])).map((id) => ({ id: String(id).replace(/^-/, ""), back: String(id)[0] === "-" }));
    const nodeOff = (state, id) => Boolean((state.nodes[id] || {}).hidden);
    const wireOff = (state, w) => Boolean((state.wires[w.id] || {}).hidden) || nodeOff(state, w.from) || nodeOff(state, w.to);   /* a wire needs both its ends */

    /* ── draw the fixed picture (again when the layout switches between wide and narrow) ── */
    function draw(key) {
      const { w: W, h: H } = size();
      column = columnOf(narrow ? key : ""); builtKey = key;
      view = { x: 0, y: 0, w: W, h: H || 100 };
      root.innerHTML = "";
      const floorId = `sc-floor-${sid}`;
      const defs = svg("defs", {}, root), pattern = svg("pattern", { id: floorId, width: 44, height: 24, patternUnits: "userSpaceOnUse" }, defs);
      svg("path", { d: "M0 12L22 0L44 12L22 24Z", class: "sc-floor" }, pattern);
      const floor = svg("rect", { fill: `url(#${floorId})` }, root);
      const wireLayer = svg("g", { class: "sc-wires" }, root), packetLayer = svg("g", { class: "sc-packets" }, root);
      const nodeLayer = svg("g", { class: "sc-nodes" }, root), labelLayer = svg("g", { class: "sc-labels" }, root);
      parts = { nodes: {}, wires: {}, packetLayer, floor };
      /* everything that is drawn reports its box here; the viewBox then grows to hold it all, so nothing can be cut off at an edge */
      const box = { x0: 0, y0: 0, x1: W, y1: H };
      const grow = (xa, ya, xb, yb) => { box.x0 = Math.min(box.x0, xa); box.y0 = Math.min(box.y0, ya); box.x1 = Math.max(box.x1, xb); box.y1 = Math.max(box.y1, yb); };
      const growText = (x, y, width, anchor) => { const left = anchor === "start" ? x : anchor === "end" ? x - width : x - width / 2; grow(left, y - 12, left + width, y + 5); };

      for (const w of wires) {
        if (!nodeById[w.from] || !nodeById[w.to]) continue;
        const pts = wirePoints(w);
        if (pts.length < 2) continue;
        const g = svg("g", { class: `sc-wire${w.dashed ? " dashed" : ""}` }, wireLayer);
        svg("polyline", { points: pts.map((p) => `${attr(p[0])},${attr(p[1])}`).join(" ") }, g);
        const head = (tip, before) => { const a = Math.atan2(tip[1] - before[1], tip[0] - before[0]) * 180 / Math.PI; svg("path", { d: "M0 0L-9 -4.5L-9 4.5Z", class: "sc-head", transform: `translate(${attr(tip[0])} ${attr(tip[1])}) rotate(${attr(a)})` }, g); };
        if (w.arrow !== false) head(pts[pts.length - 1], pts[pts.length - 2]);
        if (w.both) head(pts[0], pts[1]);
        for (const p of pts) grow(p[0] - 7, p[1] - 7, p[0] + 7, p[1] + 7);
        const label = pill(labelLayer, "sc-wire-label"), where = narrow ? w.narrow || {} : w;
        const placed = where.labelAt !== undefined || where.labelOffset || where.labelAnchor;
        const part = { g, pts, label, anchor: where.labelAnchor || (narrow && !where.labelOffset ? "start" : "middle") };
        if (!placed && inColumn(nodeById[w.from]) && inColumn(nodeById[w.to]) && w.from !== w.to && !direct(w)) {
          /* column layout: a neighbor wire's label sits right of it, in the middle of the gap. A detour's label sits on its lane, in the gap
             next to its target and close to that tile; a neighbor label in the same gap then moves away a little (paintState) */
          const a = at(nodeById[w.from]), b = at(nodeById[w.to]), dir = a[1] < b[1] ? -1 : 1, detour = column.lane[w.id] !== undefined;
          part.slot = Math.round(b[1] + dir * column.gap / 2); part.detour = detour; part.away = dir * 10;
          part.labelX = detour ? column.laneX(column.lane[w.id]) - 5 : column.x + 8 + Math.max(0, column.shift[w.id] || 0);
          part.labelY = b[1] + dir * (detour ? column.gap / 2 - 11 : column.gap / 2);
        } else {
          const mid = alongPoints(pts, where.labelAt === undefined ? 0.5 : where.labelAt), off = where.labelOffset || (narrow ? [8, 0] : [0, -14]);
          part.labelX = mid[0] + off[0]; part.labelY = mid[1] + off[1];
        }
        if (states.some((s) => (s.wires[w.id] || {}).label)) grow(part.labelX, part.labelY - 21, part.labelX, part.labelY + 21);
        parts.wires[w.id] = part;
      }

      for (const n of nodes) {
        const [x, y] = at(n), d = flat(n) ? 8 : DEPTH, top = -d / 2, bottom = TH + d / 2;
        const g = svg("g", { class: "sc-node", transform: `translate(${attr(x)} ${attr(y)})` }, nodeLayer), inner = svg("g", { class: "sc-node-in" }, g);
        svg("ellipse", { class: "sc-glow", cx: 0, cy: bottom - TH + 3, rx: TW + 6, ry: TH + 3 }, inner);
        if (n.shape === "cylinder") {
          svg("path", { class: "sc-face left", d: `M-30 ${top}V${bottom - 12}A30 12 0 0 0 30 ${bottom - 12}V${top}Z` }, inner);
          svg("ellipse", { class: "sc-face top", cx: 0, cy: top, rx: 30, ry: 12 }, inner);
        } else {
          svg("path", { class: "sc-face left", d: `M${-TW} ${top}L0 ${top + TH}V${bottom}L${-TW} ${bottom - TH}Z` }, inner);
          svg("path", { class: "sc-face right", d: `M${TW} ${top}L0 ${top + TH}V${bottom}L${TW} ${bottom - TH}Z` }, inner);
          svg("path", { class: "sc-face top", d: `M0 ${top - TH}L${TW} ${top}L0 ${top + TH}L${-TW} ${top}Z` }, inner);
        }
        const icon = n.icon && (SCENE_ICONS[n.icon] || (/^M/.test(n.icon) ? n.icon : ""));
        if (icon) svg("path", { class: "sc-icon", d: icon, transform: `translate(-10 ${top - 10}) scale(.833)` }, inner);
        grow(x - TW - 7, y + top - TH - 3, x + TW + 7, y + bottom + 7);

        /* label, sub-label, badge, gauge and queue: stacked on one side of the tile */
        const side = opt(n, "labelAt") || (narrow ? "right" : "below"), sideways = side === "right" || side === "left";
        const anchor = side === "right" ? "start" : side === "left" ? "end" : "middle", lx = side === "right" ? TW + 10 : side === "left" ? -TW - 10 : 0;
        const tg = svg("g", { class: "sc-node-text" }, labelLayer);
        let ly = side === "below" ? bottom + 17 : side === "above" ? top - TH - (n.sub ? 24 : 9) : (n.sub ? -5 : 3);
        const name = svg("text", { class: "sc-name", x: attr(x + lx), y: attr(y + ly), "text-anchor": anchor }, tg); name.textContent = n.label || "";
        const sub = svg("text", { class: "sc-sub", x: attr(x + lx), y: attr(y + ly + 14), "text-anchor": anchor }, tg);
        const mine = states.map((s) => s.nodes[n.id] || {}), longest = (list) => list.reduce((most, text) => Math.max(most, String(text || "").length), 0);
        growText(x + lx, y + ly, longest([n.label, ...mine.map((s) => s.label)]) * 12 * 0.61, anchor);
        const subLength = longest([n.sub, ...mine.map((s) => s.sub)]); if (subLength) growText(x + lx, y + ly + 14, subLength * 6.7, anchor);
        let stackY = side === "above" ? bottom + 12 : ly + (n.sub ? 26 : 12);      /* the next free line under the label (under the tile when the label is above) */
        const stackX = side === "above" ? 0 : lx, stackAnchor = side === "above" ? "middle" : anchor;
        const badge = pill(labelLayer, "sc-badge"), badgeAt = opt(n, "badgeAt");
        const badgePos = badgeAt ? [x + badgeAt[0], y + badgeAt[1], "middle"] : sideways ? [x + lx, y + stackY + 6, anchor] : side === "above" ? [x, y + bottom + 16, "middle"] : [x, y + top - TH - 14, "middle"];
        if (!badgeAt && sideways) stackY += 22; else if (!badgeAt && side === "above") stackY += 24;
        if (mine.some((s) => s.badge)) grow(badgePos[0], badgePos[1] - 11, badgePos[0], badgePos[1] + 11);      /* sideways a pill keeps itself inside (pill.set) */
        const part = { g, tg, name, sub, badge, badgePos, kind: n.kind, baseLabel: n.label || "", baseSub: n.sub || "", subKind: n.subKind || "" };
        const left = (width) => (stackAnchor === "start" ? stackX : stackAnchor === "end" ? stackX - width : stackX - width / 2);
        if (n.bar) {
          const width = n.bar.w || 96, barAt = opt(n, "barAt"), bx = x + (barAt ? barAt[0] : left(width)), by = y + (barAt ? barAt[1] : stackY);
          const bg = svg("g", { class: "sc-bar", style: `--c: ${color(n.bar.kind || n.kind)}` }, labelLayer);
          svg("rect", { class: "track", x: attr(bx), y: attr(by), width, height: 9, rx: 4.5 }, bg);
          part.barFill = svg("rect", { class: "fill", x: attr(bx), y: attr(by), width: 0, height: 9, rx: 4.5 }, bg);
          part.barText = svg("text", { x: attr(bx), y: attr(by + 23) }, bg); part.barWidth = width; part.barG = bg; part.barX = bx;
          grow(bx - 1, by - 1, bx + width + 1, by + 28);
          if (!barAt) stackY += 36;
        }
        if (n.queue) {
          const cols = n.queue.cols || 8, rows = n.queue.rows || 2, queueAt = opt(n, "queueAt"), width = cols * 11 - 2;
          const qx = x + (queueAt ? queueAt[0] : left(width)), qy = y + (queueAt ? queueAt[1] : stackY);
          part.queue = { g: svg("g", { class: "sc-queue", style: `--c: ${color(n.queue.kind || n.kind)}` }, labelLayer), x: qx, y: qy, cols, rows };
          for (const s of mine) {
            const view1 = queueView(part.queue, s); if (!view1.count) continue;
            grow(qx, qy, qx + Math.max(Math.min(view1.drawn, cols) * 11, textW(view1.note, 11)), qy + view1.lines * 11 + (view1.note ? 16 : 0));
          }
        }
        parts.nodes[n.id] = part;
      }
      return box;
    }
    function build(keep) {
      if (!keep) { wasOff = {}; unionBox = null; }
      const key = narrow ? goneKey(states[Math.max(index, 0)]) : "", { w: W, h: H } = size();
      let box = draw(key);
      if (narrow && anyCollapse) {                                   /* collapsing slots: the picture is as big as its biggest layout, so its box never changes size */
        if (!unionBox) {
          unionBox = { ...box };
          for (const other of new Set(states.map(goneKey))) { if (other === key) continue; const b = draw(other); unionBox = { x0: Math.min(unionBox.x0, b.x0), y0: Math.min(unionBox.y0, b.y0), x1: Math.max(unionBox.x1, b.x1), y1: Math.max(unionBox.y1, b.y1) }; }
          draw(key);
        }
        box = unionBox;
      }
      /* the viewBox: the size you asked for, grown where something would stick out (column layout: as tall as its content) */
      const pad = 6, x0 = Math.floor(box.x0 < 0 ? box.x0 - pad : 0), y0 = Math.floor(box.y0 < 0 ? box.y0 - pad : 0);
      const x1 = Math.ceil(box.x1 > W ? box.x1 + pad : W), y1 = Math.ceil(box.y1 > H ? box.y1 + (H ? pad : 10) : H);
      view = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
      root.setAttribute("viewBox", `${view.x} ${view.y} ${view.w} ${view.h}`);
      root.style.aspectRatio = `${view.w} / ${view.h}`;
      for (const [name, value] of Object.entries({ x: view.x, y: view.y, width: view.w, height: view.h })) parts.floor.setAttribute(name, value);
      root.classList.toggle("sc-col", Boolean(narrow && column));
    }
    function queueView(Q, s) {                                       /* how a queue of s.queue items is drawn: squares, "+n" for the rest, a note */
      const count = Math.max(0, Math.round(Number(s.queue) || 0)), room = Q.cols * Q.rows, drawn = Math.min(count, count > room ? room - 1 : room);
      const note = [count > drawn ? `+${count - drawn}` : "", s.queueText || ""].filter(Boolean).join(" · ");
      return { count, drawn, note, lines: Math.max(1, Math.ceil(drawn / Q.cols)) };
    }
    const restart = (element, cls, on) => { element.classList.remove(cls); if (on) { void element.getBoundingClientRect(); element.classList.add(cls); } };   /* (re)start a CSS animation */

    function paintState(replayed) {
      const state = states[index], before = index > 0 ? states[index - 1] : null;
      const live = new Set(); state.flows.forEach((f) => flowWires(f).forEach((w) => live.add(w.id)));
      /* hidden parts: gone in this step. A part that was hidden in the step shown before (after Replay: in the step before this one) fades in */
      const show = (key, off, elements) => {
        const appear = !off && (wasOff[key] === true || Boolean(replayed && before && (key[0] === "n" ? nodeOff(before, key.slice(2)) : wireOff(before, wireById[key.slice(2)]))));
        for (const element of elements) { if (!element) continue; element.classList.toggle("off", off); restart(element, "appear", appear); }
        wasOff[key] = off;
      };
      for (const n of nodes) {
        const part = parts.nodes[n.id], s = state.nodes[n.id] || {};
        const lit = !state.focus || state.focus.includes(n.id) || Boolean(s.tone);
        for (const g of [part.g, part.tg]) { g.classList.toggle("dim", !lit); g.classList.toggle("alert", s.tone === "loss"); g.style.setProperty("--c", color(s.tone || part.kind)); }
        part.name.textContent = s.label === undefined ? part.baseLabel : s.label;
        part.sub.textContent = s.sub === undefined ? part.baseSub : s.sub;
        const subKind = s.subKind === undefined ? part.subKind : s.subKind;      /* no subKind anywhere = the class is never set */
        part.sub.classList.toggle("kind", Boolean(subKind));
        if (subKind) part.sub.style.setProperty("--c", color(subKind)); else part.sub.style.removeProperty("--c");
        part.badge.g.style.display = s.badge ? "" : "none";
        part.badge.g.style.setProperty("--c", color(s.badgeTone || s.tone || part.kind));
        part.badge.g.classList.toggle("alert", (s.badgeTone || s.tone) === "loss");
        if (s.badge) part.badge.set(s.badge, ...part.badgePos);
        if (part.barFill) {
          const share = clamp(Number(s.bar) || 0, 0, 1);
          part.barFill.setAttribute("width", attr(share * part.barWidth));
          const caption = s.barText === undefined ? (n.bar.label || "") : s.barText;
          part.barText.textContent = caption;
          part.barText.setAttribute("x", attr(Math.max(view.x + 2, Math.min(part.barX, view.x + view.w - textW(caption, 11) - 4))));   /* a long caption stays inside the picture */
          part.barG.classList.toggle("dim", !lit);
        }
        if (part.queue) {
          const Q = part.queue, { drawn, note, lines } = queueView(Q, s);
          Q.g.innerHTML = ""; Q.g.style.setProperty("--c", color(s.queueKind || n.queue.kind || part.kind));
          for (let i = 0; i < drawn; i += 1) svg("rect", { x: attr(Q.x + (i % Q.cols) * 11), y: attr(Q.y + Math.floor(i / Q.cols) * 11), width: 9, height: 9, rx: 2, style: `animation-delay: ${Math.min(i, 24) * 25}ms` }, Q.g);
          if (note) svg("text", { x: attr(Q.x), y: attr(Q.y + lines * 11 + 12) }, Q.g).textContent = note;
        }
        show(`n:${n.id}`, Boolean(s.hidden), [part.g, part.tg, part.badge.g, part.barG, part.queue && part.queue.g]);
      }
      /* phone column: all wires share one narrow strip, so the ones that are not this step's are drawn fainter. "This step's" = it carries
         a flow, has a label / tone / cut, or joins two focus nodes. A step with no flows and no focus dims nothing. dim: false = never */
      const quiet = Boolean(narrow && column && columnOpt.dim !== false && (live.size || state.focus));
      const slots = {};
      for (const w of wires) {
        const part = parts.wires[w.id]; if (!part) continue;
        const s = state.wires[w.id] || {};
        part.off = wireOff(state, w);
        part.g.classList.toggle("idle", quiet && !live.has(w.id) && !s.tone && !s.cut && !s.label && !(state.focus && state.focus.includes(w.from) && state.focus.includes(w.to)));
        part.g.classList.toggle("live", live.has(w.id)); part.g.classList.toggle("alert", s.tone === "loss"); part.g.classList.toggle("cut", Boolean(s.cut));
        part.g.style.setProperty("--c", color(s.tone || "neutral"));
        part.label.g.style.display = s.label ? "" : "none";
        part.label.g.style.setProperty("--c", color(s.tone || "neutral"));
        if (s.label && part.slot !== undefined && !part.off) (slots[part.slot] = slots[part.slot] || []).push([part, s.label]);
        if (s.label) part.label.set(s.label, part.labelX, part.labelY, part.anchor);
        show(`w:${w.id}`, part.off, [part.g, part.label.g]);
      }
      for (const list of Object.values(slots)) {                      /* column layout: a detour label and a neighbor label in the same gap */
        const detour = list.find(([part]) => part.detour); if (!detour) continue;
        for (const [part, label] of list) if (!part.detour) part.label.set(label, part.labelX, part.labelY + detour[0].away, part.anchor);
      }
      /* packets: each flow = dots that travel along one or more wires: in a loop, or once (once: true) */
      parts.packetLayer.innerHTML = "";
      cycle = Math.max(0, Number(state.cycle) || 0);
      flows = state.flows.map((flow) => {
        const segments = []; let total = 0;
        let list = flowWires(flow); if (flow.reverse) list = list.reverse().map((w) => ({ id: w.id, back: !w.back }));
        for (const item of list) {
          const part = parts.wires[item.id]; if (!part || part.off) continue;
          const pts = item.back ? [...part.pts].reverse() : part.pts, lane = flow.lane === undefined ? (wireById[item.id].both ? 4 : 0) : flow.lane;
          for (let i = 1; i < pts.length; i += 1) {
            const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], len = Math.hypot(dx, dy); if (!len) continue;
            const ox = (dy / len) * lane, oy = (-dx / len) * lane;                 /* two-way wires: each direction keeps to its own side */
            segments.push({ x: pts[i - 1][0] + ox, y: pts[i - 1][1] + oy, dx, dy, len, from: total }); total += len;
          }
        }
        const kind = packetKinds[flow.packet] || {}, count = total ? clamp(Math.round(flow.count || (flow.once ? 1 : 3)), 1, 24) : 0;
        const dotsOf = Array.from({ length: count }, () => svg("circle", { class: "sc-packet", r: flow.r || 4.5, cx: -20, cy: -20, style: `--c: ${color(flow.kind || kind.kind || "data")}` }, parts.packetLayer));
        return { segments, total, dots: dotsOf, period: Math.max(0.3, Number(flow.period) || 2.4), spread: flow.spread === undefined ? 1 : flow.spread, phase: Number(flow.phase) || 0,
          once: Boolean(flow.once), delay: Math.max(0, Number(flow.delay) || 0), hold: Boolean(flow.hold) };
      });
      placePackets();
    }
    function placePackets() {
      const still = reducedMotion(), time = cycle ? (clock - since) % cycle : clock - since;      /* seconds since this step started (or since Replay) */
      for (const f of flows) {
        f.dots.forEach((dot, i) => {
          let share = (((clock / f.period + f.phase + (i * f.spread) / f.dots.length) % 1) + 1) % 1;
          if (f.once) {                                              /* one trip: wait for delay, travel for period seconds, then go (or stay at the end: hold) */
            share = still ? (i + 1) / (f.dots.length + 1) : (time - f.delay) / f.period - (i * f.spread) / f.dots.length;
            const there = share >= 0 && (share <= 1 || f.hold);
            dot.setAttribute("visibility", there ? "visible" : "hidden");
            share = clamp(share, 0, 1);
          }
          const dist = share * f.total;
          let seg = f.segments[f.segments.length - 1];
          for (const s of f.segments) if (dist <= s.from + s.len) { seg = s; break; }
          const t = clamp((dist - seg.from) / seg.len, 0, 1);
          dot.setAttribute("cx", attr(seg.x + seg.dx * t)); dot.setAttribute("cy", attr(seg.y + seg.dy * t));
        });
      }
    }
    function tick(now) {
      frame = 0;
      const time = typeof now === "number" && Number.isFinite(now) ? now : performance.now();
      if (last !== null) clock += clamp(time - last, 0, 250) / 1000;
      last = time;
      placePackets(); run();
    }
    function run() {
      if (frame || !playing || reducedMotion() || !flows.some((f) => f.dots.length)) { if (!frame) last = null; return; }
      frame = requestAnimationFrame(tick);
    }

    /* ── numbers strip ── */
    const metricOf = (step, id) => { const raw = step && step.metrics ? step.metrics[id] : undefined, v = raw && typeof raw === "object" ? raw : { value: raw };
      return { value: typeof v.value === "number" && Number.isFinite(v.value) ? v.value : null, text: typeof v.value === "string" ? v.value : v.text || null, tone: v.tone || null }; };
    /* digits = decimals of a number that has any: a whole number prints whole (32, not 32.0), unless the tile says fixed: true.
       While a number counts up (moving) every frame has the same decimals, so the text does not twitch. format + unit: the unit is added
       after your text (not when your text already ends with it) */
    const metricText = (def, value, moving) => {
      const digits = def.digits || 0, unit = def.unit ? ` ${def.unit}` : "";
      if (def.format) { const text = String(def.format(value)); return def.unit && !text.trimEnd().endsWith(def.unit) ? text + unit : text; }
      const whole = Number.isInteger(Math.round(value * 10 ** digits) / 10 ** digits);      /* 63.04 at 1 decimal is whole too: 63, not 63.0 */
      return `${value.toLocaleString("en-US", { minimumFractionDigits: moving || def.fixed || !whole ? digits : 0, maximumFractionDigits: digits })}${unit}`;
    };
    /* a tile's value: CSS shrinks the font until `--n` characters fit the tile (no size is read from the DOM here). The text is in a
       span inside the <b>: the <b> keeps its font size, so the tile keeps its height when the text shrinks */
    const setValue = (out, text, atLeast = 0) => { out.firstChild.textContent = text; out.style.setProperty("--n", Math.max(atLeast, [...String(text)].length, 1)); };
    function paintMetrics(fromPrevious) {
      stopCount();
      const step = steps[index], before = index > 0 ? steps[index - 1] : null, moving = [];
      for (const def of metricDefs) {
        const tile = q(`.sc-metric[data-m="${def.id}"]`), out = tile.querySelector("b"), now = metricOf(step, def.id), old = metricOf(before, def.id);
        const changed = Boolean(before) && (now.value !== old.value || now.text !== old.text);
        restart(tile, "changed", changed);
        tile.classList.toggle("alert", now.tone === "loss");
        const start = fromPrevious ? old.value : shown[def.id];
        if (now.value === null) { setValue(out, now.text || "–"); shown[def.id] = null; continue; }
        if (typeof start === "number" && start !== now.value) moving.push({ def, out, start, end: now.value, length: [...metricText(def, now.value)].length });
        else setValue(out, now.text || metricText(def, now.value));
        shown[def.id] = now.value;
      }
      if (moving.length) stopCount = tween(700, (t) => { for (const m of moving) { const v = m.start + (m.end - m.start) * t, unit = 10 ** (m.def.digits || 0); if (t >= 1) setValue(m.out, metricText(m.def, m.end)); else setValue(m.out, metricText(m.def, Math.round(v * unit) / unit, true), m.length); } }, () => {}, { ease: smoothstep });
    }

    /* ── step card, rail, buttons ── */
    function paintCard() {
      const step = steps[index], tag = tagOf(step);
      card.dataset.tag = tag;
      for (const layers of [cardLayers, detailLayers]) layers.forEach((layer, i) => { restart(layer, "on", i === index); layer.classList.toggle("is-live", i === index); layer.setAttribute("aria-hidden", i === index ? "false" : "true"); });
      dots.forEach((dot, i) => { dot.classList.toggle("done", i < index); dot.classList.toggle("current", i === index); if (i === index) dot.setAttribute("aria-current", "step"); else dot.removeAttribute("aria-current"); });
      backButton.disabled = index === 0;
      const next = steps[index + 1];
      nextButton.disabled = !next; nextButton.textContent = next ? `Next: ${next.name || `step ${index + 2}`} ▶` : "The end ✓";
      container.dataset.tag = tag; container.dataset.step = index + 1;
    }
    function go(to, options = {}) {
      if (!steps.length) return;
      const first = index === -1, target = clamp(Math.round(Number(to)) || 0, 0, steps.length - 1), replayed = target === index;
      index = target;
      if (narrow && anyCollapse && goneKey(states[index]) !== builtKey) build(true);      /* a slot opened or closed: lay the column out again */
      if (replayed) { clock = 0; last = null; }
      since = clock;                                                 /* one-shot flows count from here */
      paintCard(); paintMetrics(replayed || options.fromPrevious); paintState(replayed); run();
      if (!first && options.hash !== false) { try { history.replaceState(null, "", `#${sid}-${index + 1}`); } catch (error) { /* a sandboxed page: no deep link, nothing else changes */ } }
      if (spec.onStep) spec.onStep(steps[index], index, api);
    }
    function setPlaying(on) {
      playing = on; pauseButton.textContent = on ? "❚❚ Pause" : "▶ Play";
      if (!on) { cancelAnimationFrame(frame); frame = 0; last = null; } else run();
    }
    container.addEventListener("click", (event) => {
      const dot = event.target.closest("[data-go]"), button = event.target.closest("[data-act]");
      if (dot && container.contains(dot)) go(Number(dot.dataset.go));
      if (!button || !container.contains(button)) return;
      const act = button.dataset.act;
      if (act === "back") go(index - 1);
      if (act === "next") go(index + 1);
      if (act === "replay") { setPlaying(true); go(index); }
      if (act === "reset") { setPlaying(true); go(0); }
      if (act === "pause") setPlaying(!playing);
    });
    rail.addEventListener("keydown", (event) => {
      const move = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0; if (!move) return;
      event.preventDefault(); go(index + move); dots[index].focus();
    });
    /* deep link: #<id>-<n> opens step n (1-based) and brings the scene into view */
    const fromHash = () => { const m = typeof location !== "undefined" && new RegExp(`^#${sid.replace(/[^\w-]/g, "")}-(\\d+)$`).exec(location.hash || ""); return m ? clamp(Number(m[1]) - 1, 0, steps.length - 1) : null; };
    /* instant: style.css scrolls smoothly, and a smooth scroll down a long page takes seconds and shows everything on the way */
    const reveal = () => { try { container.scrollIntoView({ block: "start", behavior: "instant" }); } catch (error) { try { container.scrollIntoView(true); } catch (e) { /* no scrolling here */ } } };
    const listen = (list, fn) => { if (!list) return; if (list.addEventListener) list.addEventListener("change", fn); else if (list.addListener) list.addListener(fn); };
    if (typeof window !== "undefined") window.addEventListener("hashchange", () => { const i = fromHash(); if (i !== null) { go(i, { hash: false }); reveal(); } });
    listen(media, () => { narrow = media.matches; build(); if (index >= 0) { paintState(); run(); } });
    watchSceneLinks();
    listen(phone, layRail);
    if (reducedMotion()) { pauseButton.disabled = true; pauseButton.title = "Your system asks for reduced motion: the packets stand still."; }

    const api = { go, next: () => go(index + 1), back: () => go(index - 1), replay: () => go(index), reset: () => go(0), play: () => setPlaying(true), pause: () => setPlaying(false),
      open: (n) => { go(Number(n) - 1); reveal(); },             /* step n (1-based), and scroll to the scene */
      get index() { return index; }, get playing() { return playing; }, get narrow() { return narrow; },
      get card() { return cardLayers[index] || null; }, get detail() { return detailLayers[index] || null; },      /* the current step's card / detail element */
      id: sid, count: steps.length, el: container, svg: root };
    SCENES[sid] = api;
    layRail(); build();
    const linked = fromHash();
    go(linked !== null ? linked : spec.start || 0, { hash: false });
    if (linked !== null) { reveal(); if (typeof window !== "undefined") window.addEventListener("load", reveal, { once: true }); }
    return api;
  }
  scene.icons = SCENE_ICONS;
  scene.get = (id) => SCENES[id] || null;                                    /* the api of the scene with this id */
  scene.open = (id, n) => { const api = SCENES[id]; if (api) api.open(n); return api || null; };   /* open step n (1-based) of that scene and scroll to it */
  /* ══ end of SCENE ══ */

  /* ══ QUIZ: "Check yourself" (see QUIZ in the header) ══ */
  const QUIZ_TAGS = { what: "What is it?", why: "Why does it exist?", where: "Where is it used?", how: "How does it work?", notfor: "What is it NOT for?", scenario: "Real scenario" };
  /* THE ORDER OF THE OPTIONS is the widget's, not the author's: the right option must not always be A. The seed is the question's own
     text, so the order is the same on every visit; the right options of four questions in a row stand in four different places.
     Write the options in any order (the right one first is fine), and never name an option by its place or letter in a text */
  const textSeed = (text) => { let seed = 2166136261; for (const c of String(text)) seed = Math.imul(seed ^ c.codePointAt(0), 16777619) >>> 0; return seed; };
  function quizOrder(questions) {
    let places = [];
    return questions.map(({ prompt, options }) => {
      if (!options) return null;
      const random = rng(textSeed(prompt)), order = shuffled(options.length, random), right = options.findIndex((option) => option.correct);
      if (!places.length) places = shuffled(4, random);
      const place = places.pop() % options.length, now = order.indexOf(right);
      if (right >= 0) [order[place], order[now]] = [order[now], order[place]];
      return order;
    });
  }
  let quizCount = 0;
  function quiz(container, questions) {
    const orders = quizOrder(questions);
    quizCount += 1;
    const quizId = container.id || `quiz${quizCount}`;
    const tagChip = (tag) => `<span class="chip quiz-tag">${esc(QUIZ_TAGS[tag] || tag)}</span>`;
    container.classList.add("quiz");
    container.innerHTML = "";
    container.append(el("p", "quiz-coverage muted", `Covers: ${[...new Set(questions.map((q) => q.tag))].map(tagChip).join(" ")} · nothing is saved or scored.`));
    questions.forEach((question, index) => {
      const qid = `${quizId}-q${index + 1}`, card = el("section", "quiz-q");
      card.setAttribute("aria-labelledby", `${qid}-prompt`);
      card.append(el("div", "quiz-head", `<span class="quiz-num">Q${index + 1}</span>${tagChip(question.tag)}`));
      const prompt = el("div", "quiz-prompt", question.prompt);
      prompt.id = `${qid}-prompt`;
      card.append(prompt);
      if (question.options) {
        const list = el("div", "quiz-options"), status = el("p", "quiz-status"), retry = el("button", "quiz-retry", "↺ Try again");
        list.setAttribute("role", "group"); list.setAttribute("aria-labelledby", prompt.id); status.setAttribute("aria-live", "polite");
        retry.type = "button"; retry.hidden = true;
        const letter = (k) => String.fromCharCode(65 + k);
        /* the round mark of an option: a letter (decoration, not read out), or after the answer ✔ / ✗ with a spoken name */
        const verdict = (r, sign, spoken) => { const mark = r.button.querySelector(".quiz-mark"); mark.textContent = sign;
          if (spoken) { mark.removeAttribute("aria-hidden"); mark.setAttribute("role", "img"); mark.setAttribute("aria-label", spoken); } else { mark.setAttribute("aria-hidden", "true"); mark.removeAttribute("role"); mark.removeAttribute("aria-label"); } };
        const rows = orders[index].map((n, k) => {
          const option = question.options[n], row = el("div", "quiz-option"), button = el("button", "quiz-choice", `<span class="quiz-mark" aria-hidden="true">${letter(k)}</span><span class="quiz-text">${option.text}</span>`);
          const explain = el("div", "quiz-explain", option.explain || "");
          button.type = "button"; button.setAttribute("aria-pressed", "false"); explain.id = `${qid}-o${k}`; explain.hidden = true;
          row.append(button, explain); list.append(row);
          button.addEventListener("click", () => {
            if (card.classList.contains("answered")) return;
            card.classList.add("answered");
            rows.forEach((r, j) => { r.row.classList.toggle("chosen", j === k); r.row.classList.add(r.option.correct ? "right" : "wrong"); r.button.setAttribute("aria-pressed", String(j === k)); verdict(r, r.option.correct ? "✔" : "✗", r.option.correct ? "correct" : "wrong"); r.explain.hidden = false; r.button.setAttribute("aria-describedby", r.explain.id); });
            status.className = `quiz-status ${option.correct ? "right" : "wrong"}`;
            status.textContent = option.correct ? "✔ Right. Read the other explanations too: each one teaches something." : "✗ Not quite. Every option now explains itself; the ✔ one is correct.";
            retry.hidden = false;
          });
          return { row, button, explain, option };
        });
        retry.addEventListener("click", () => {
          const chosen = list.querySelector(".chosen .quiz-choice");
          card.classList.remove("answered");
          rows.forEach((r, j) => { r.row.classList.remove("chosen", "right", "wrong"); r.button.setAttribute("aria-pressed", "false"); verdict(r, letter(j), ""); r.explain.hidden = true; r.button.removeAttribute("aria-describedby"); });
          status.className = "quiz-status"; status.textContent = "";
          (rows.find((r) => r.button === chosen) || rows[0]).button.focus({ preventScroll: true });      /* the button that had the focus goes away */
          retry.hidden = true;
        });
        card.append(list, status, retry);
      } else {
        if (question.hint) card.append(el("p", "quiz-hint muted", `💡 Hint: ${question.hint}`));
        const notes = el("textarea", "quiz-notes"), button = el("button", "quiz-reveal", "🤔 Reveal the model answer"), answer = el("div", "quiz-answer", `<strong>Model answer</strong>${question.reveal || ""}`);
        notes.rows = 2; notes.placeholder = "Think first. Type your answer here if it helps (it isn't saved)."; notes.setAttribute("aria-label", "Your answer (not saved)");
        button.type = "button"; answer.id = `${qid}-answer`; answer.hidden = true; button.setAttribute("aria-expanded", "false"); button.setAttribute("aria-controls", answer.id);
        button.addEventListener("click", () => { const open = answer.hidden; answer.hidden = !open; button.setAttribute("aria-expanded", String(open)); button.textContent = open ? "🙈 Hide the model answer" : "🤔 Reveal the model answer"; card.classList.toggle("answered", open); });
        card.append(notes, button, answer);
      }
      container.append(card);
    });
    return { el: container, count: questions.length };
  }
  quiz.tags = QUIZ_TAGS;
  quiz.order = quizOrder;                                  /* (questions) → per question the order its options are shown in (null: a reveal question). No browser needed */
  /* ══ end of QUIZ ══ */

  return { math, sleep, fmt, num, signed, clamp, smoothstep, $, setText, setHtml, el, svg, rng, shuffled,
    stepper, slider, plot, fitPicture, vecGrid, arrowhead, pointerToSvg, pointerToData, bowl, heatUrl, heatLayer, heatColor, heatInk, px, Net, contourMap,
    replay, wireAnimations, ticker, tween, player, pressOne, markCurrentNav, keepCase, esc, chip, explain, fillTokens, scene, quiz };
})();

if (typeof module !== "undefined") module.exports = AiLab;
