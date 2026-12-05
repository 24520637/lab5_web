import { useEffect, useEffectEvent } from 'react';

export function registerTool(tool, controller) {
  const context = navigator.modelContext;
  if (!context?.registerTool) return;
  if (context.unregisterTool) {
    context.registerTool(tool);
    controller.signal.addEventListener('abort', () => context.unregisterTool(tool.name), { once: true });
  } else {
    context.registerTool(tool, { signal: controller.signal });
  }
}

export function useEvidenceMcp(clips) {
  const search = useEffectEvent((player) => {
    if (typeof player !== 'string' || !player.trim()) throw new Error('Enter a player name.');
    return clips.filter((clip) => clip.player.toLowerCase() === player.trim().toLowerCase());
  });
  useEffect(() => {
    const controller = new AbortController();
    registerTool({
      name: 'searchEvidenceClips',
      description: 'Find evidence currently loaded in the library for one player.',
      inputSchema: {
        type: 'object', additionalProperties: false, required: ['player'],
        properties: { player: { type: 'string', minLength: 1 } },
      },
      annotations: { readOnlyHint: true },
      execute: async (input) => {
        controller.signal.throwIfAborted();
        if (!input || Object.keys(input).length !== 1) throw new Error('Provide only a player name.');
        return search(input.player);
      },
    }, controller);
    return () => controller.abort();
  }, []);
}
