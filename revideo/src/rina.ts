import {makeProject} from '@revideo/core';
import rina from './scenes/rina';

export default makeProject({
  name: 'rina',
  scenes: [rina],
  settings: {
    shared: {size: {x: 1080, y: 1920}},
    rendering: {fps: 30},
  },
});
