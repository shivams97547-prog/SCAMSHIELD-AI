import app from './app.js';
import { config } from './config/env.js';

app.listen(config.port, () => {
  console.log(`SCAMSHIELD AI backend listening on http://localhost:${config.port}`);
});
