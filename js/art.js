/* The cast, as SVG in a 100 x 100 box: our own striped kitten, and the pieces Felix can put in a maze. */
(function () {
  "use strict";
  const K = 'stroke="#3b3248" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
  const FURS = [["#ffb870", "#e0813a", "#e0604a"], ["#b9c4e8", "#7f8fca", "#5b6fc0"], ["#a8dcc0", "#58a985", "#2f8f68"], ["#f2b3cf", "#cf6f9c", "#b94f84"]]; // fur, stripes, paw prints
  const cat = n => { const [f, s] = FURS[(n || 0) % FURS.length]; return `<path d="M18 46L14 10L40 24Q50 21 60 24L86 10L82 46Q92 86 50 90Q8 86 18 46Z" fill="${f}" ${K}/><path d="M50 26V40M38 29V38M62 29V38M13 60H24M87 60H76" fill="none" stroke="${s}" stroke-width="6" stroke-linecap="round"/><ellipse cx="35" cy="54" rx="5.5" ry="7.5" fill="#3b3248"/><ellipse cx="65" cy="54" rx="5.5" ry="7.5" fill="#3b3248"/><circle cx="37" cy="51" r="2" fill="#fff"/><circle cx="67" cy="51" r="2" fill="#fff"/><path d="M45 64h10l-5 6z" fill="#3b3248"/><path d="M50 70Q48 78 40 76M50 70Q52 78 60 76" fill="none" stroke="#3b3248" stroke-width="4" stroke-linecap="round"/>`; };
  const ART = {
    cat: cat(0),
    star: `<path d="M50 6L63 35L95 39L71 60L78 92L50 76L22 92L29 60L5 39L37 35Z" fill="#ffd84d" ${K}/>`,
    treat: `<path d="M22 50C38 24 66 26 74 46L94 30V70L74 54C66 74 38 76 22 50Z" fill="#9fd6ff" ${K}/><circle cx="38" cy="46" r="4.5" fill="#3b3248"/><path d="M52 38Q58 50 52 62" fill="none" ${K}/>`,
    ghost: `<path d="M18 90V46C18 -2 82 -2 82 46V90L66 78L50 90L34 78Z" fill="#e3d7ff" ${K}/><circle cx="37" cy="44" r="6" fill="#3b3248"/><circle cx="63" cy="44" r="6" fill="#3b3248"/><ellipse cx="50" cy="61" rx="6" ry="8" fill="#3b3248"/>`,
    key: `<circle cx="30" cy="50" r="19" fill="#ffd84d" ${K}/><circle cx="30" cy="50" r="6" fill="#fff" stroke="#3b3248" stroke-width="5"/><path d="M49 50H92V66M76 50V62" fill="none" ${K}/>`,
    door: `<path d="M18 92V40C18 -4 82 -4 82 40V92Z" fill="#d9935c" ${K}/><path d="M40 14V90M60 14V90" stroke="#3b3248" stroke-width="4"/><circle cx="70" cy="58" r="5" fill="#ffd84d" stroke="#3b3248" stroke-width="4"/>`
  };
  const wrap = a => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">${a}</svg>`;
  const made = {};
  window.FMZArt = {
    cat, FURS, svg: t => wrap(ART[t] || ""), raw: t => ART[t],
    // a picture for the canvas; coat = which kitten
    image(t, coat) { const k = t + (coat || ""); if (!made[k]) { made[k] = new Image(); made[k].src = "data:image/svg+xml," + encodeURIComponent(wrap(t === "cat" ? cat(coat) : ART[t])); } return made[k]; }
  };
})();
