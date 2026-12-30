/* Biuro Admin – kalkulator B2B IT 2027 (ryczałt, liniowy, skala, IP Box). */
(function () {
  var ZUS_MAP = { duzy: 2052.15, pref: 469.85, ulga: 0 };
  function fmt(v) { return Math.round(v).toLocaleString('pl-PL') + ' zł'; }

  function calcHealthRyczalt(annualRev) {
    if (annualRev <= 60000) return 498.35;
    if (annualRev <= 300000) return 830.58;
    return 1495.04;
  }

  function calc() {
    var rev = Math.max(0, Number(document.getElementById('rev').value) || 0);
    var costs = Math.max(0, Number(document.getElementById('costs').value) || 0);
    var zusKey = document.getElementById('zus').value;
    var ipShare = Math.min(100, Math.max(0, Number(document.getElementById('ipboxShare').value) || 0)) / 100;
    var zus = ZUS_MAP[zusKey] || 0;
    var annualRev = rev * 12;

    // 1. Ryczalt 12% i 8.5%
    function calcRyczalt(rate, title) {
      var healthM = calcHealthRyczalt(annualRev);
      var baseM = Math.max(0, rev - zus - 0.5 * healthM);
      var taxM = baseM * rate;
      var netM = rev - costs - zus - healthM - taxM;
      return { title: title, net: netM, tax: taxM, health: healthM, zus: zus };
    }

    // 2. Podatek liniowy 19%
    var incomePreHealth = Math.max(0, rev - costs - zus);
    var linHealthM = Math.max(445.50, incomePreHealth * 0.049);
    var linHealthDeductM = Math.min(linHealthM, 14100 / 12);
    var linTaxBaseM = Math.max(0, incomePreHealth - linHealthDeductM);
    var linTaxM = linTaxBaseM * 0.19;
    var linNetM = rev - costs - zus - linHealthM - linTaxM;

    // 3. Skala podatkowa 12% / 32%
    var skalaHealthM = Math.max(445.50, incomePreHealth * 0.09);
    var annualTaxBase = incomePreHealth * 12;
    var annualSkalaTax = 0;
    if (annualTaxBase <= 30000) {
      annualSkalaTax = 0;
    } else if (annualTaxBase <= 120000) {
      annualSkalaTax = (annualTaxBase - 30000) * 0.12;
    } else {
      annualSkalaTax = (120000 - 30000) * 0.12 + (annualTaxBase - 120000) * 0.32;
    }
    if (annualTaxBase > 1000000) {
      annualSkalaTax += (annualTaxBase - 1000000) * 0.04;
    }
    var skalaTaxM = annualSkalaTax / 12;
    var skalaNetM = rev - costs - zus - skalaHealthM - skalaTaxM;

    // 4. IP Box 5% (na bazie podatku liniowego)
    var ipTaxM = linTaxBaseM * ipShare * 0.05 + linTaxBaseM * (1 - ipShare) * 0.19;
    var ipNetM = rev - costs - zus - linHealthM - ipTaxM;

    var variants = [
      calcRyczalt(0.12, 'Ryczałt 12% (IT)'),
      calcRyczalt(0.085, 'Ryczałt 8,5%'),
      { title: 'Liniowy 19%', net: linNetM, tax: linTaxM, health: linHealthM, zus: zus },
      { title: 'Skala 12% / 32%', net: skalaNetM, tax: skalaTaxM, health: skalaHealthM, zus: zus },
      { title: 'IP Box 5% (' + Math.round(ipShare * 100) + '% B+R)', net: ipNetM, tax: ipTaxM, health: linHealthM, zus: zus }
    ];

    var bestNet = Math.max.apply(null, variants.map(function (v) { return v.net; }));
    var html = variants.map(function (v) {
      var isBest = Math.abs(v.net - bestNet) < 1;
      var effRate = rev > 0 ? (((rev - costs - v.net) / rev) * 100).toFixed(1) : '0.0';
      return '<article class="res-card' + (isBest ? ' best' : '') + '">' +
        (isBest ? '<span class="badge">Najkorzystniej</span>' : '') +
        '<h3>' + v.title + '</h3>' +
        '<div class="net">' + fmt(v.net) + ' <small style="font-size:12px;color:#5a6b7c">/ mies.</small></div>' +
        '<dl>' +
          '<dt>Podatek PIT:</dt><dd>' + fmt(v.tax) + '</dd>' +
          '<dt>Zdrowotna:</dt><dd>' + fmt(v.health) + '</dd>' +
          '<dt>ZUS społ.:</dt><dd>' + fmt(v.zus) + '</dd>' +
          '<dt>Obciążenie:</dt><dd>' + effRate + '%</dd>' +
        '</dl></article>';
    }).join('');
    document.getElementById('results').innerHTML = html;
  }

  function init() {
    ['rev', 'costs', 'zus', 'ipboxShare'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', calc);
      el.addEventListener('change', calc);
    });
    if (document.getElementById('results')) calc();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
