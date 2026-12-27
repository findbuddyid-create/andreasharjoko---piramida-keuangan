import {makeProject} from '@revideo/core';
import piramida from './scenes/piramida';

export default makeProject({
  name: 'piramida',
  scenes: [piramida],
  settings: {
    shared: {size: {x: 1080, y: 1920}},
    rendering: {fps: 30},
  },
});
