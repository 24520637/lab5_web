import { useEffect, useEffectEvent } from 'react';

import { clockFields, compareBanTimeline, queryEvidenceTelemetry } from '../services/evidenceTools.js';

export function registerTool(tool, controller) {
  if (!('modelContext' in navigator)) return;
  const context = navigator.modelContext;
  if (!context?.registerTool) return;
  if (context.unregisterTool) {
    context.registerTool(tool);
    controller.signal.addEventListener('abort', () => context.unregisterTool(tool.name), { once: true });
  } else {
    context.registerTool(tool, { signal: controller.signal });
  }
}

export function useEvidenceMcp(reels) {
  const query = useEffectEvent(input => queryEvidenceTelemetry(reels, input));
  useEffect(() => {
    const lifetime = new AbortController();
    function register(name, description, properties, run) {
      const keys = Object.keys(properties);
      registerTool({ name, description, annotations: {readOnlyHint:true},
        inputSchema: {type:'object', properties, required:keys, additionalProperties:false},
        async execute(input) {
          lifetime.signal.throwIfAborted();
          if (!input || Array.isArray(input) || Object.keys(input).length !== keys.length ||
              !keys.every(key => Object.hasOwn(input,key))) throw new Error('Invalid tool arguments.');
          return run(input);
        },
      }, lifetime);
    }
    try {
      register('queryEvidenceTelemetry','Read synthetic telemetry for a player from the loaded reels.',
        {player:{type:'string',enum:['Himass','TanVuu']}}, input => {
          if (!['Himass','TanVuu'].includes(input.player)) throw new Error('Unknown player.');
          return query(input);
        });
      register('compareBanTimeline','Compare a supplied ban log time with a frame on a supplied UTC capture clock.', clockFields, compareBanTimeline);
    } catch (error) { lifetime.abort(); throw error; }
    return () => lifetime.abort();
  }, []);
}
