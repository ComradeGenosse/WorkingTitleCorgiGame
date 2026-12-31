// Optional preloader for running legacy suites against a specific policy.
// Example: node --import ./test/motion-mode.mjs test/gates.mjs pivot
import {Tune} from '../src/play/tune.js';
import {defaults,modes} from '../src/play/motion.js';
const mode=process.argv[2];
if(!modes.includes(mode))throw new Error('Select baseline, arc or pivot');
const reset=Tune.prototype.reset;
Tune.prototype.reset=function(...args){
  reset.apply(this,args);
  Object.assign(this,defaults,{motion:mode});
};
console.log('Motion policy:',mode);
