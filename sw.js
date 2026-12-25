/* Service worker template. tools/build-site.mjs fills in VERSION and FILES and writes the result to <site root>/sw.js,
 * so its scope is the whole site (lessons/ too). Not copied to the site from here.
 *
 *   install   download every site file into a cache named after this build
 *   fetch     answer from that cache; only if a file is not in it, ask the network
 *   activate  delete the caches of older builds
 * A new build has a new VERSION, so the browser sees a changed sw.js, installs it next to the old one,
 * and it waits until the page says "skip-waiting" (the Reload button in pwa.js). */
const VERSION = "87af785ab55a08d5";
const FILES = ["404.html","assets/data/credit.js","assets/data/hitters.js","assets/data/usarrests.js","assets/data/wage.js","assets/lab.js","assets/pwa/apple-touch-icon.png","assets/pwa/icon-192.png","assets/pwa/icon-512.png","assets/pwa/icon-maskable-512.png","assets/pwa/icon-maskable.svg","assets/pwa/icon.svg","assets/pwa/pwa.css","assets/pwa/pwa.js","assets/stat.js","assets/style.css","index.html","lessons/00-big-picture/00-01-ai-ml-dl-llm.html","lessons/00-big-picture/00-02-how-a-machine-learns.html","lessons/01-math-toolkit/01-01-vectors.html","lessons/01-math-toolkit/01-02-dot-product.html","lessons/01-math-toolkit/01-03-matrices.html","lessons/01-math-toolkit/01-04-derivatives.html","lessons/01-math-toolkit/01-05-gradients-and-chain-rule.html","lessons/01-math-toolkit/01-06-probability-softmax-cross-entropy.html","lessons/02-classic-ml/02-01-linear-regression.html","lessons/02-classic-ml/02-02-loss-functions.html","lessons/02-classic-ml/02-03-gradient-descent-deep-dive.html","lessons/02-classic-ml/02-04-logistic-regression.html","lessons/02-classic-ml/02-05-overfitting-and-regularization.html","lessons/02-classic-ml/02-06-train-val-test-and-metrics.html","lessons/03-neural-networks/03-01-the-neuron.html","lessons/03-neural-networks/03-02-activation-functions.html","lessons/03-neural-networks/03-03-layers-and-forward-pass.html","lessons/03-neural-networks/03-04-backpropagation.html","lessons/03-neural-networks/03-05-training-loop-in-pytorch.html","lessons/03-neural-networks/03-06-convolutional-networks.html","lessons/03-neural-networks/03-07-recurrent-networks.html","lessons/03-neural-networks/03-08-time-series-forecasting.html","lessons/04-tokens-and-embeddings/04-01-tokenization.html","lessons/04-tokens-and-embeddings/04-02-word-embeddings.html","lessons/04-tokens-and-embeddings/04-03-from-bag-of-words-to-contextual-embeddings.html","lessons/04-tokens-and-embeddings/04-04-the-llm-landscape.html","lessons/05-transformers/05-01-attention.html","lessons/05-transformers/05-02-multi-head-attention-and-transformer-block.html","lessons/05-transformers/05-03-generating-text.html","lessons/06-using-llms/06-01-text-classification.html","lessons/06-using-llms/06-02-clustering-and-topic-modeling.html","lessons/06-using-llms/06-03-prompt-engineering.html","lessons/06-using-llms/06-04-advanced-text-generation.html","lessons/06-using-llms/06-05-semantic-search-and-rag.html","lessons/07-multimodal/07-01-vision-transformers-and-clip.html","lessons/07-multimodal/07-02-multimodal-llms.html","lessons/08-training-and-finetuning/08-01-creating-text-embedding-models.html","lessons/08-training-and-finetuning/08-02-fine-tuning-for-classification.html","lessons/08-training-and-finetuning/08-03-fine-tuning-generation-models.html","lessons/08-training-and-finetuning/08-04-preference-tuning-and-evaluation.html","lessons/09-mlops/09-01-gpus-memory-and-throughput.html","lessons/09-mlops/09-02-serving-llms.html","lessons/09-mlops/09-03-evaluation-monitoring-and-safety.html","lessons/10-statistical-learning/10-01-python-data-stack.html","lessons/10-statistical-learning/10-02-what-is-statistical-learning.html","lessons/10-statistical-learning/10-03-k-nearest-neighbors.html","lessons/10-statistical-learning/10-04-sampling-and-standard-errors.html","lessons/10-statistical-learning/10-05-hypothesis-tests-for-regression.html","lessons/10-statistical-learning/10-06-regression-in-practice.html","lessons/10-statistical-learning/10-07-generative-classifiers.html","lessons/10-statistical-learning/10-08-likelihood-and-glms.html","lessons/10-statistical-learning/10-09-cross-validation-and-bootstrap.html","lessons/11-model-selection-and-nonlinear/11-01-subset-selection.html","lessons/11-model-selection-and-nonlinear/11-02-shrinkage-in-depth.html","lessons/11-model-selection-and-nonlinear/11-03-principal-components.html","lessons/11-model-selection-and-nonlinear/11-04-polynomials-and-splines.html","lessons/11-model-selection-and-nonlinear/11-05-smoothing-splines-and-gams.html","lessons/12-trees-and-svms/12-01-decision-trees.html","lessons/12-trees-and-svms/12-02-bagging-and-random-forests.html","lessons/12-trees-and-svms/12-03-boosting-and-bart.html","lessons/12-trees-and-svms/12-04-support-vector-classifiers.html","lessons/12-trees-and-svms/12-05-kernels-and-svms.html","lessons/13-clustering-testing-survival/13-01-clustering.html","lessons/13-clustering-testing-survival/13-02-matrix-completion.html","lessons/13-clustering-testing-survival/13-03-multiple-testing.html","lessons/13-clustering-testing-survival/13-04-survival-curves.html","lessons/13-clustering-testing-survival/13-05-cox-model.html","manifest.webmanifest"];

const SCOPE = self.registration.scope;                 // https://host/sub-path/
const PREFIX = `ai-ml-lab ${SCOPE} `;                  // other sites on the same host keep their own caches
const CACHE = PREFIX + VERSION;

self.addEventListener("install", (event) => {
  /* cache: "reload" = skip the browser's HTTP cache, so every file really is from this build. All or nothing. */
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(new URL(file, SCOPE), { cache: "reload" })))));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    await self.clients.claim();                        // the first visit is controlled (and offline-ready) without a reload
  })());
});

self.addEventListener("message", (event) => { if (event.data === "skip-waiting") self.skipWaiting(); });

self.addEventListener("fetch", (event) => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== "GET" || !url.href.startsWith(SCOPE)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let key = url.origin + url.pathname;               // no ?query, no #hash
    if (key.endsWith("/")) key += "index.html";
    const hit = await cache.match(key);
    if (hit) return hit;
    try { return await fetch(request); } catch (error) {
      const page = request.mode === "navigate" && await cache.match(`${SCOPE}404.html`);
      if (page) return new Response(page.body, { status: 404, headers: page.headers });
      throw error;
    }
  })());
});
