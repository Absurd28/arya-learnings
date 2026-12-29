import { fineTune, type Lesson } from './core/classifier.ts'; import { Net } from './core/nn.ts';
self.onmessage = (e: MessageEvent<{ model: string; lessons: Lesson[] }>) => { const r = fineTune(Net.load(e.data.model), e.data.lessons, 6, (n, of) => self.postMessage({ progress: n / of })); self.postMessage({ model: r.net.save(), before: r.before, after: r.after, kept: r.kept }); };
