// Bridgewater 2026-12-20.327 shipped as bundles. Keep only the pure parser
// and scheduler. Never initialise its shell, module registry or storage.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

function source(name, digest) {
  const js = readFileSync(
    new URL('../bridgewater/app/dist/' + name + '.js', import.meta.url),
    'utf8',
  ).replace(/\r\n/g, '\n');
  if (createHash('sha256').update(js).digest('hex') !== digest)
    throw new Error('Review Bridgewater module boundaries before updating ' + name);
  return js;
}

export function bridgewaterEngines() {
  const nlp = source('nlp', 'b1f1c25163a0744269273df0e3a1ca570dfc103078c87316fa94be6cc262e6a9');
  const study = source('study', '9cf571a07b98922ff205e258ab7edda85e72297b4f6605b07e8e15b902360f27');
  const parser = nlp.slice(nlp.indexOf('function Ae('), nlp.indexOf(',Ae(116,'));
  const schedule = study.slice(
    study.indexOf('Ie(31,function'),
    study.indexOf(',Ie(0,function', study.indexOf('Ie(31,function')),
  );
  return (
    nlp.split('\n')[0] +
    `
    (function(){
      'use strict';
      const fe = {f:Object.create(null),m:Object.create(null)};
      ${parser};
      const planner = {};
      function Ie(id, init) { init(null, planner); }
      ${schedule};
      globalThis.PlannerEngines = Object.freeze({
        parse: we(99).a, schedule: planner.b, inputs: planner.e
      });
    })();`
  );
}
