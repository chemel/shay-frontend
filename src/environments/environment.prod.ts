export const environment = {
  production: true,
  backendUrl: '[PROTOCOL]//[HOSTNAME]/api'
    .replace('[PROTOCOL]', window.location.protocol)
    .replace('[HOSTNAME]', window.location.hostname)
};
