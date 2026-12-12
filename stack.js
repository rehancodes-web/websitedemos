// Isometric section through a web app. All coordinates are local to each layer.
(() => {
  const art = document.querySelector('.art');
  const orange = '#ed4b11';
  const plane = 'matrix(.92 .46 -.92 .46 0 0)';
  const repeat = (n, draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
  function slab(width,height,radius,fill,side,depth,stroke='#252622') {
    const shape = '<rect x="'+(-width/2)+'" y="'+(-height/2)+'" width="'+width+'" height="'+height+'" rx="'+radius+'"/>';
    return '<g stroke-width="1.7" stroke="'+stroke+'">'+
      repeat(depth,i=>'<g transform="translate(0 '+(depth-i)+') '+plane+'" fill="'+side+'">'+shape+'</g>')+
      '<g transform="'+plane+'" fill="'+fill+'">'+shape+'</g></g>';
  }
  function caption(y,name) {
    return `<g class="caption-line" transform="translate(412 ${y})">
      <path d="M0 0H26L45 -19H68" fill="none" stroke="#767773" stroke-width="1.3"/>
      <circle r="4.5" fill="#e8490e" stroke="white" stroke-width="1.4"/>
      <text x="77" y="-13" fill="#242422" font-family="Plex,monospace" font-weight="520" font-size="20">${name}</text>
    </g>`;
  }
  const connectors = repeat(2,i=>`
    <g transform="translate(${i?389:140} 0)" fill="none">
      <path d="M0 102V313" stroke="#676862" stroke-dasharray="3 5" stroke-width="1.5"/>
      <path class="signal" d="M0 102V313" stroke="${orange}" stroke-width="4" stroke-linecap="round"/>
    </g>`);
  const wires = repeat(4,i=>`
    <g transform="rotate(${i*90})" fill="none" stroke="#ffaa7a" stroke-width="1.15">
      <path d="M-33 -29V-45L-47 -59V-70M-23 -28V-48L-29 -54V-63M-12 -31V-67M0 -32V-52L9 -61V-70M12 -34V-46L26 -60V-68M23 -28V-45L41 -63V-72M33 -28V-39L50 -56H66"/>
      ${[[-47,-70],[-29,-63],[-12,-67],[9,-70],[26,-68],[41,-72],[66,-56]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.8" fill="${orange}"/>`).join('')}
    </g>`);
  const server = repeat(2,i=>`
    <g transform="translate(265 ${320-i*24})">
      ${slab(184,148,11,'url(#aluminium)','#4d4e4b',18)}
      <g transform="matrix(.92 .46 0 1 -143 3)">
        <rect x="2" y="-2" width="154" height="17" rx="3" fill="#deded8"/>
        ${repeat(12,k=>`<rect x="${10+k*6}" y="1" width="2.7" height="11" rx="1.35" fill="#2a2b2b"/>`)}
        <rect x="96" y="1.5" width="28" height="10" rx="2" fill="#2b2a28"/>
        <circle cx="135" cy="6" r="3.6" fill="${orange}"/><circle cx="146" cy="6" r="3.6" fill="#252525"/>
      </g>
      <g transform="matrix(.92 -.46 0 1 26 72)">
        ${repeat(3,k=>`<rect x="${k*42}" width="38" height="12" rx="2" fill="#252525"/><path d="M${k*42+6} 6h19" stroke="#bcbdb6" stroke-width="2"/><circle cx="${k*42+32}" cy="6" r="1.6" fill="#ff8e48"/>`)}
      </g>
    </g>`);
  art.innerHTML = `<svg viewBox="0 0 620 442" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="aluminium" x2="60%" y2="100%"><stop stop-color="#fff"/><stop offset="1" stop-color="#bebfbb"/></linearGradient>
      <linearGradient id="surface" x2=".7" y2=".9"><stop stop-color="#fff"/><stop offset=".73" stop-color="#fbfbf9"/><stop offset="1" stop-color="#eeefeb"/></linearGradient>
      <linearGradient id="board" x2=".4" y2="1"><stop stop-color="#1c1d1d"/><stop offset="1" stop-color="#404043"/></linearGradient>
      <filter id="stack-shadow" x="-35%" y="-65%" width="170%" height="250%"><feGaussianBlur stdDeviation="11"/></filter>
      <pattern id="browser-grid" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M13 0H0V13" fill="none" stroke="#d6d6d0" stroke-width=".9"/></pattern>
    </defs>
    <g fill="none" stroke="#b0b0aa" stroke-width="1.4">
      ${repeat(4,i=>`<path d="M${13+i*12} ${250+i*9}h48l40 -39v-38l40 -22"/><circle cx="${13+i*12}" cy="${250+i*9}" r="3" fill="#fafaf8"/>`)}
      <path d="M217 64l-61 -30H83M207 69l-53 -26H104M209 79l-52 -26H94"/>
      <circle cx="83" cy="34" r="3"/><circle cx="104" cy="43" r="3"/><circle cx="94" cy="53" r="3"/>
    </g>
    <g class="lower">
      <path d="M110 353l143 -73 164 65 -136 76Z" fill="#10110e" opacity=".2" filter="url(#stack-shadow)"/>
      ${server}
      ${caption(308,'Database')}
      <g transform="translate(265 296) ${plane}">
        <rect x="-83" y="-65" width="166" height="130" rx="6" fill="none" stroke="#878882"/>
        ${repeat(4,i=>`<rect x="${-74+i*39}" y="-52" width="32" height="104" rx="3" fill="#babbb8" stroke="#8e8e89"/>`)}
      </g>
    </g>
    ${connectors}
    <g transform="translate(265 205)">
      ${slab(184,148,11,'url(#board)','#161713',12)}
      <g transform="${plane}">
        <rect x="-88" y="-70" width="176" height="140" rx="8" fill="none" stroke="#83837f"/>
        ${wires}
        ${repeat(4,i=>`<g transform="rotate(${i*90})">${repeat(9,j=>`<rect x="${j*7-30}" y="-44" width="4" height="12" rx="1" fill="#deded7"/>`)}</g>`)}
      </g>
      <g transform="translate(0 -6)">
        ${slab(76,76,7,orange,'#ab350e',7,'#241f1c')}
        <text transform="${plane}" text-anchor="middle" y="8" font-size="25" font-family="Arial,sans-serif" font-weight="700" fill="white">API</text>
      </g>
    </g>
    ${caption(217,'Backend')}
    <g class="upper">
      <g transform="translate(265 100)">
        ${slab(184,148,11,'url(#surface)','#b5b5b0',9)}
        <g transform="${plane}">
          <rect x="-87" y="-46" width="174" height="115" rx="5" fill="url(#browser-grid)"/>
          <path d="M-92 -49V-63Q-92 -74 -81 -74H81Q92 -74 92 -63V-49Z" fill="${orange}" stroke="#242421" stroke-width="1.8"/>
          ${repeat(3,i=>`<circle cx="${i*13-77}" cy="-61" r="3.8" fill="white"/>`)}
          <rect x="-33" y="-65" width="111" height="8" rx="4" fill="#b22c06"/>
          <g fill="none" stroke="#171817" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">
            <path d="M-34 -11L-58 13 -34 37M34 -11L58 13 34 37"/>
            <path d="M10 -23L-10 49" stroke="${orange}"/>
          </g>
        </g>
      </g>
      ${caption(112,'Frontend')}
    </g>
  </svg>`;
  art.addEventListener('click',()=>art.setAttribute('aria-pressed',art.getAttribute('aria-pressed')!=='true'));
})();
