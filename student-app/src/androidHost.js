const capacitor = window.Capacitor;

if (capacitor?.isNativePlatform?.()) {
  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    if (typeof input === 'string') {
      input = input.replace('http://localhost:', 'http://10.0.2.2:')
        .replace('http://127.0.0.1:', 'http://10.0.2.2:')
        .replace('https://localhost:', 'http://10.0.2.2:')
        .replace('https://127.0.0.1:', 'http://10.0.2.2:');
    }
    return nativeFetch(input, init);
  };
}
