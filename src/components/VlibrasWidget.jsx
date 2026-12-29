import { useEffect, useRef, useState } from 'react';

const VLIBRAS_SCRIPT = 'https://vlibras.gov.br/app/vlibras-plugin.js';

// Official gov.br VLibras widget markup is created imperatively so React does not
// interfere with the custom attributes (vw, vw-access-button, vw-plugin-wrapper).
export function VlibrasWidget() {
  const hostRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let cancelled = false;
    let script = document.querySelector(`script[src="${VLIBRAS_SCRIPT}"]`);

    const boot = () => {
      if (cancelled) return;
      try {
        if (window.VLibras?.Widget && !host.dataset.ready) {
          new window.VLibras.Widget('https://vlibras.gov.br/app');
          host.dataset.ready = 'true';
        }
      } catch {
        setFailed(true);
      }
    };

    if (!host.dataset.mounted) {
      const wrapper = document.createElement('div');
      wrapper.setAttribute('vw', '');
      wrapper.className = 'enabled';
      const button = document.createElement('div');
      button.setAttribute('vw-access-button', '');
      button.className = 'active';
      const pluginWrapper = document.createElement('div');
      pluginWrapper.setAttribute('vw-plugin-wrapper', '');
      const top = document.createElement('div');
      top.className = 'vw-plugin-top-wrapper';
      pluginWrapper.appendChild(top);
      wrapper.append(button, pluginWrapper);
      host.appendChild(wrapper);
      host.dataset.mounted = 'true';
    }

    if (window.VLibras?.Widget) {
      boot();
    } else if (script) {
      script.addEventListener('load', boot);
    } else {
      script = document.createElement('script');
      script.src = VLIBRAS_SCRIPT;
      script.async = true;
      script.addEventListener('load', boot);
      script.addEventListener('error', () => {
        if (!cancelled) setFailed(true);
      });
      document.body.appendChild(script);
    }

    return () => {
      cancelled = true;
      script?.removeEventListener('load', boot);
    };
  }, []);

  return (
    <div ref={hostRef} className="vlibras-host" data-failed={failed ? 'true' : 'false'} aria-label="Tradutor de Libras VLibras" />
  );
}
