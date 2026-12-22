const palettes = [
  ["Solar Bloom", 125, ["#36196a","#c04185","#ff7354","#ffdf87"]],
  ["Marine Depths", 200, ["#0070d8","#003aa6","#002a78","#060061","#0d001a"]],
  ["Cold Snap", 45, ["#18144f","#166ada","#83f9e3"]],
  ["Pear Soda", 160, ["#fff6b0","#c0fb76","#008e73"]],
  ["Arabian Sunset", 145, ["#100e00","#241e00","#423000","#976d01"]],
  ["After Hours", 210, ["#100c25","#552da1","#ff70ec"]],
  ["Soft Clay", 90, ["#71352f","#cd8364","#fae2bd"]],
  ["Ink Wash", 0, ["#10151d","#52627a","#d7e2ec"]],
  ["Lagoon", 110, ["#092237","#008888","#ffdba5"]],
  ["Cherry Ice", 145, ["#9a0030","#ff5363","#fff1e2"]],
  ["Aero", 145, ["#ff98ea","#b6b1ff","#e2ffe3"]],
  ["Stargazer", 145, ["#0c000e","#07000e","#0a0730","#0a0091"]],
  ["Ultraviolet", 60, ["#3720ae","#844bfc","#c2eaff"]],
  ["Moss", 30, ["#142821","#638552","#ecdb81"]],
  ["Alpine", 30, ["#03d1ff","#aefcff","#f7feff"]],
  ["Apricot", 180, ["#fff6c1","#ff9872"]],
  ["Stormglass", 235, ["#182745","#766d9e","#c1cadb"]]
]

function presetFocusIndex(index, key) {
  const last = palettes.length - 1
  if (key === 'ArrowLeft') return Math.max(0, index - 1)
  if (key === 'ArrowRight') return Math.min(last, index + 1)
  if (key === 'Home') return 0
  if (key === 'End') return last
  return null
}

function css(colors, angle) {
  return 'linear-gradient(' + angle + 'deg, ' + colors.join(', ') + ')'
}

function tokens(colors, angle) {
  return [
    ':root {',
    '  --stopdeck-angle: ' + angle + 'deg;',
    ...colors.map((c, i) => '  --stopdeck-color-' + (i + 1) + ': ' + c + ';'),
    '}'
  ].join('\n')
}

function encodeGradient(colors, angle, format) {
  if (format === 'Tokens') return tokens(colors, angle)
  if (format === 'CSS') return '.gradient { background: ' + css(colors, angle) + '; }'
  if (format === 'JSON') return JSON.stringify({angle, colors}, null, 2)

  // Project the corners of a square onto the CSS gradient axis.
  const radians = angle * Math.PI / 180
  const x = Math.sin(radians), y = -Math.cos(radians)
  const half = (Math.abs(x) + Math.abs(y)) / 2
  const coord = v => +(0.5 + v * half).toFixed(7)
  const stops = colors.map((c,i) =>
    '<stop offset="' + i/(colors.length-1) + '" stop-color="' + c + '"/>'
  )
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">',
    '<defs><linearGradient id="g" x1="'+coord(-x)+'" y1="'+coord(-y)+'" x2="'+coord(x)+'" y2="'+coord(y)+'">',
    ...stops, '</linearGradient></defs>',
    '<rect width="1024" height="1024" fill="url(#g)"/></svg>'
  ].join('\n')
}
if (typeof module !== 'undefined') module.exports = { palettes, css, tokens, encodeGradient, presetFocusIndex }
