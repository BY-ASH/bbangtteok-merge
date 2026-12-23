// 브라우저의 <script src="vendor/matter.min.js"> 와 같은 자리에 Matter 를 넣어요.
import { createRequire } from 'node:module';
globalThis.Matter = createRequire(import.meta.url)('../vendor/matter.min.js');
