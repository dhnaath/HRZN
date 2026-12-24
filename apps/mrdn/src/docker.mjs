export function docker(d) {
  if (
    !/^[a-zA-Z0-9][\w.-]*$/.test(d.container) ||
    !/^[./a-zA-Z0-9_-]+$/.test(d.path) ||
    !/^[\w/+-]+$/.test(d.tz) ||
    !/^\d+[kmg]b?$/i.test(d.shm) ||
    ![d.puid, d.pgid, d.http, d.https].every((x) => /^\d+$/.test(x)) ||
    ![d.http, d.https].every((x) => +x > 0 && +x <= 65535) ||
    +d.http === +d.https ||
    !['unless-stopped', 'always', 'no', 'on-failure'].includes(d.restart)
  )
    throw Error('Periksa nama, folder, memori, zona waktu, dan dua port berbeda (1–65535).')
  if (d.seccomp && !/^(?:\.\/|\/)[a-zA-Z0-9_/-]+\.json$/.test(d.seccomp))
    throw Error('Gunakan path profil seccomp JSON lokal.')
  if (d.compat && d.seccomp) throw Error('Pilih satu profil seccomp.')
  const profile = d.compat === 'yes' ? 'unconfined' : d.seccomp
  const img = 'lscr.io/linuxserver/wps-office:latest',
    env = ['PUID=' + d.puid, 'PGID=' + d.pgid, 'TZ=' + d.tz]
  if (d.auth)
    env.push('CUSTOM_USER=$' + '{WPS_USER:?Isi WPS_USER}', 'PASSWORD=$' + '{WPS_PASSWORD:?Isi WPS_PASSWORD}')
  const ports = ['127.0.0.1:' + d.http + ':3000', '127.0.0.1:' + d.https + ':3001']
  if (d.format === 'cli')
    return [
      'docker run -d',
      '--name=' + d.container,
      ...(profile ? ['--security-opt seccomp=' + profile] : []),
      ...env.map((x) => '-e "' + x + '"'),
      ...ports.map((x) => '-p ' + x),
      '-v "' + d.path + ':/config"',
      '--shm-size=' + d.shm,
      '--restart=' + d.restart,
      img
    ].join(' \\\n  ')
  return [
    'services:',
    '  wps-office:',
    '    image: ' + img,
    '    container_name: "' + d.container + '"',
    ...(profile ? ['    security_opt:', '      - seccomp=' + profile] : []),
    '    environment:',
    ...env.map((x) => '      - "' + x + '"'),
    '    ports:',
    ...ports.map((x) => '      - "' + x + '"'),
    '    volumes:',
    '      - "' + d.path + ':/config"',
    '    shm_size: "' + d.shm + '"',
    '    restart: "' + d.restart + '"'
  ].join('\n')
}
