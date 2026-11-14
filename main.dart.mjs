// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: b => !!b,
      AC: Function.prototype.call.bind(DataView.prototype.setUint16),
      AD: x0 => x0.width,
      AE: (o, p) => p in o,
      AF: x0 => x0.key,
      AG: (x0,x1) => x0.querySelectorAll(x1),
      AH: (x0,x1) => x0.writeText(x1),
      AI: x0 => x0.groups,
      AJ: x0 => x0.height,
      AK: x0 => x0.readyState,
      AL: (x0,x1) => x0.copyTo(x1),
      AM: x0 => x0.userAgent,
      AN: () => globalThis.firebase_core.getApp(),
      AO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      AP: x0 => x0.maxTouchPoints,
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint8),
      BD: x0 => x0.screen,
      BE: (x0,x1) => { x0.textContent = x1 },
      BF: x0 => x0.identifier,
      BG: (x0,x1) => x0.requestAnimationFrame(x1),
      BH: x0 => x0.unlock(),
      BI: (x0,x1,x2) => x0.insertBefore(x1,x2),
      BJ: x0 => x0.width,
      BK: (x0,x1) => { x0.timeout = x1 },
      BL: (x0,x1) => { x0.height = x1 },
      BM: () => globalThis.AppleID.auth.signIn(),
      BN: x0 => x0.name,
      BO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BP: x0 => x0.hardwareConcurrency,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setInt8),
      CD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      CE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CF: x0 => x0.touches,
      CG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CH: (x0,x1) => x0.lock(x1),
      CI: x0 => x0.id,
      CJ: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      CK: x0 => new WebSocket(x0),
      CL: (x0,x1) => { x0.width = x1 },
      CM: x0 => x0.error,
      CN: (x0,x1) => globalThis.firebase_auth.linkWithCredential(x0,x1),
      CO: (x0,x1,x2) => x0.onAuthStateChanged(x1,x2),
      CP: x0 => x0.vendorSub,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.getInt8),
      DD: x0 => x0.tabIndex,
      DE: x0 => x0.matches,
      DF: x0 => x0.pressure,
      DG: x0 => x0.now(),
      DH: x0 => x0.orientation,
      DI: x0 => x0.offsetHeight,
      DJ: (x0,x1) => x0.createImageBitmap(x1),
      DK: (x0,x1) => new WebSocket(x0,x1),
      DL: (x0,x1) => x0.toDataURL(x1),
      DM: x0 => x0.lastName,
      DN: (x0,x1,x2) => ({accessToken: x0,idToken: x1,rawNonce: x2}),
      DO: x0 => x0.currentUser,
      DP: x0 => x0.productSub,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      ED: (x0,x1) => x0.contains(x1),
      EE: (x0,x1) => x0.matchMedia(x1),
      EF: x0 => x0.tiltY,
      EG: x0 => x0.performance,
      EH: (x0,x1) => x0.querySelector(x1),
      EI: x0 => x0.offsetWidth,
      EJ: x0 => new Blob(x0),
      EK: x0 => x0.data,
      EL: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      EM: x0 => x0.firstName,
      EN: (x0,x1) => x0.credential(x1),
      EO: x0 => x0.tenantId,
      EP: x0 => x0.product,
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      FD: x0 => x0.activeElement,
      FE: x0 => x0.matches,
      FF: x0 => x0.tiltX,
      FG: (d, digits) => d.toFixed(digits),
      FH: (x0,x1) => { x0.title = x1 },
      FI: x0 => x0.stopPropagation(),
      FJ: x0 => x0.close(),
      FK: (x0,x1) => { x0.binaryType = x1 },
      FL: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      FM: x0 => x0.name,
      FN: x0 => new firebase_auth.OAuthProvider(x0),
      FO: x0 => globalThis.firebase_auth.signInAnonymously(x0),
      FP: x0 => x0.platform,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.parentNode,
      GE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      GF: x0 => x0.pointerType,
      GG: x0 => x0.maxHeight,
      GH: (x0,x1) => x0.vibrate(x1),
      GI: x0 => x0.disabled,
      GJ: x0 => x0.naturalHeight,
      GK: x0 => x0.binaryType,
      GL: (x0,x1) => x0.getContext(x1),
      GM: x0 => x0.email,
      GN: (x0,x1) => globalThis.firebase_auth.EmailAuthProvider.credential(x0,x1),
      GO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GP: x0 => x0.languages,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.tagName,
      HE: f => f.dartFunction,
      HF: x0 => x0.pointerId,
      HG: x0 => x0.maxWidth,
      HH: x0 => x0.arrayBuffer(),
      HI: (x0,x1) => { x0.min = x1 },
      HJ: x0 => x0.naturalWidth,
      HK: x0 => x0.close(),
      HL: x0 => x0.format,
      HM: x0 => x0.user,
      HN: (x0,x1) => ({displayName: x0,photoURL: x1}),
      HO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      HP: x0 => x0.language,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.target,
      IE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IF: x0 => x0.getCoalescedEvents(),
      IG: x0 => x0.minHeight,
      IH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      II: (x0,x1) => { x0.max = x1 },
      IJ: (x0,x1) => { x0.src = x1 },
      IK: (x0,x1) => x0.send(x1),
      IL: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      IM: x0 => x0.state,
      IN: x0 => ({displayName: x0}),
      IO: x0 => x0.sessionStorage,
      IP: x0 => x0.deviceMemory,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.clientY,
      JE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      JF: s => s.trimLeft(),
      JG: x0 => x0.minWidth,
      JH: x0 => x0.status,
      JI: (x0,x1) => { x0.disabled = x1 },
      JJ: x0 => x0.displayHeight,
      JK: x0 => globalThis.Object.keys(x0),
      JL: x0 => x0.data,
      JM: x0 => x0.id_token,
      JN: x0 => ({photoURL: x0}),
      JO: x0 => x0.token,
      JP: x0 => x0.appVersion,
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientX,
      KE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      KF: s => s.toUpperCase(),
      KG: (x0,x1) => x0.removeProperty(x1),
      KH: (x0,x1) => x0.fetch(x1),
      KI: (x0,x1) => { x0.scrollLeft = x1 },
      KJ: x0 => x0.displayWidth,
      KK: x0 => x0.size,
      KL: x0 => x0.canvasKitMaximumSurfaces,
      KM: x0 => x0.code,
      KN: x0 => x0.reload(),
      KO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KP: x0 => x0.appName,
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      LD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      LE: (o, i) => o[i],
      LF: x0 => x0.pop(),
      LG: (x0,x1) => x0.add(x1),
      LH: x0 => x0.content,
      LI: (x0,x1) => { x0.spellcheck = x1 },
      LJ: x0 => x0.duration,
      LK: x0 => x0.send(),
      LL: x0 => x0.nextSibling,
      LM: x0 => x0.authorization,
      LN: (x0,x1) => globalThis.firebase_auth.updateProfile(x0,x1),
      LO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LP: x0 => x0.appCodeName,
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      ME: o => o.length,
      MF: x0 => x0.flags,
      MG: x0 => x0.data,
      MH: x0 => x0.document,
      MI: (x0,x1) => { x0.disabled = x1 },
      MJ: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      MK: x0 => x0.type,
      ML: (x0,x1) => x0.debug(x1),
      MM: (x0,x1) => x0.getItem(x1),
      MN: (x0,x1) => globalThis.firebase_auth.linkWithPopup(x0,x1),
      MO: (x0,x1,x2) => globalThis.firebase_app_check.onTokenChanged(x0,x1,x2),
      MP: (x0,x1) => { x0.src = x1 },
      N: o => String(o),
      NB: x0 => new Uint16Array(x0),
      NC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      ND: (x0,x1) => x0.closest(x1),
      NE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      NF: (a, s) => a.join(s),
      NG: (x0,x1) => x0.removeAttribute(x1),
      NH: () => typeof dartUseDateNowForTicks !== "undefined",
      NI: (x0,x1) => x0.querySelectorAll(x1),
      NJ: (x0,x1) => x0.decode(x1),
      NK: x0 => x0.response,
      NL: x0 => x0.baseURI,
      NM: x0 => x0.localStorage,
      NN: (x0,x1) => x0.setCustomParameters(x1),
      NO: x0 => new firebase_app_check.ReCaptchaV3Provider(x0),
      NP: (x0,x1) => { x0.currentTime = x1 },
      O: o => o === undefined,
      OB: x0 => new Int32Array(x0),
      OC: (x0,x1) => x0.querySelector(x1),
      OD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      OE: x0 => x0.language,
      OF: (x0,x1) => x0.error(x1),
      OG: (x0,x1) => { x0.value = x1 },
      OH: () => Date.now(),
      OI: (x0,x1,x2) => x0.insertAdjacentHTML(x1,x2),
      OJ: x0 => x0.image,
      OK: x0 => x0.vendor,
      OL: x0 => x0.hostElement,
      OM: (x0,x1) => x0.key(x1),
      ON: (x0,x1) => x0.addScope(x1),
      OO: x0 => new firebase_app_check.ReCaptchaEnterpriseProvider(x0),
      OP: x0 => x0.pause(),
      P: (x0,x1) => x0.exec(x1),
      PB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      PC: (x0,x1) => x0.item(x1),
      PD: (handle) => clearTimeout(handle),
      PE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      PF: () => globalThis.console,
      PG: (x0,x1) => { x0.value = x1 },
      PH: () => 1000 * performance.now(),
      PI: (x0,x1) => x0.removeChild(x1),
      PJ: x0 => x0.close(),
      PK: x0 => x0.navigator,
      PL: x0 => x0.location,
      PM: x0 => x0.length,
      PN: () => new firebase_auth.GoogleAuthProvider(),
      PO: x0 => ({provider: x0}),
      PP: x0 => x0.currentTime,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: x0 => new Uint32Array(x0),
      QC: x0 => x0.length,
      QD: x0 => x0.maxTouchPoints,
      QE: () => globalThis.window.FinalizationRegistry,
      QF: s => s.trimRight(),
      QG: x0 => x0.value,
      QH: x0 => x0.debugSkipFontRetryDelay,
      QI: (x0,x1) => x0.item(x1),
      QJ: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      QK: () => new FileReader(),
      QL: (x0,x1) => x0.getModifierState(x1),
      QM: (x0,x1) => x0.removeItem(x1),
      QN: (x0,x1) => globalThis.firebase_auth.reauthenticateWithCredential(x0,x1),
      QO: (x0,x1) => globalThis.firebase_app_check.initializeAppCheck(x0,x1),
      QP: (x0,x1) => { x0.loop = x1 },
      R: o => o,
      RB: x0 => new Float32Array(x0),
      RC: (x0,x1) => x0.querySelectorAll(x1),
      RD: x0 => x0.platform,
      RE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RF: x0 => x0.blur(),
      RG: x0 => x0.selectionDirection,
      RH: x0 => new Uint8Array(x0),
      RI: x0 => x0.length,
      RJ: x0 => new window.ImageDecoder(x0),
      RK: (x0,x1) => x0.readAsArrayBuffer(x1),
      RL: x0 => x0.metaKey,
      RM: (x0,x1,x2) => x0.setItem(x1,x2),
      RN: (x0,x1) => globalThis.firebase_auth.reauthenticateWithPopup(x0,x1),
      RO: (o, p, v) => o[p] = v,
      RP: x0 => x0.play(),
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      SC: (x0,x1) => x0.getAttribute(x1),
      SD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      SE: x0 => new window.FinalizationRegistry(x0),
      SF: x0 => x0.button,
      SG: x0 => x0.selectionStart,
      SH: (x0,x1,x2) => x0.set(x1,x2),
      SI: x0 => x0.body,
      SJ: x0 => x0.name,
      SK: x0 => x0.result,
      SL: x0 => x0.altKey,
      SM: x0 => x0.baseURI,
      SN: x0 => x0.delete(),
      SO: (x0,x1) => globalThis.firebase_app_check.getToken(x0,x1),
      SP: () => new AudioContext(),
      T: o => o instanceof RegExp,
      TB: x0 => new Float64Array(x0),
      TC: x0 => x0.remove(),
      TD: Date.now,
      TE: (x0,x1) => x0.unregister(x1),
      TF: (x0,x1) => x0.prepend(x1),
      TG: x0 => x0.selectionEnd,
      TH: x0 => x0.buffer,
      TI: () => globalThis.document,
      TJ: x0 => x0.repetitionCount,
      TK: (x0,x1) => x0.getRandomValues(x1),
      TL: x0 => x0.ctrlKey,
      TM: x0 => x0.document,
      TN: (x0,x1) => x0.getIdToken(x1),
      TO: (x0,x1) => globalThis.firebase_analytics.setAnalyticsCollectionEnabled(x0,x1),
      TP: (x0,x1) => x0.createMediaElementSource(x1),
      U: (string, times) => string.repeat(times),
      UB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      UC: (x0,x1) => x0.appendChild(x1),
      UD: (x0,x1) => x0.contains(x1),
      UE: x0 => x0.preventDefault(),
      UF: x0 => x0.parentElement,
      UG: x0 => x0.value,
      UH: x0 => x0.wasmMemory,
      UI: x0 => x0.head,
      UJ: x0 => x0.frameCount,
      UK: () => globalThis.crypto,
      UL: x0 => x0.isComposing,
      UM: x0 => globalThis.firebase_auth.OAuthProvider.credentialFromError(x0),
      UN: x0 => x0.providerId,
      UO: (x0,x1) => globalThis.firebase_analytics.initializeAnalytics(x0,x1),
      UP: x0 => x0.createStereoPanner(),
      V: o => o,
      VB: x0 => new ArrayBuffer(x0),
      VC: (x0,x1) => x0.append(x1),
      VD: (decoder, codeUnits) => decoder.decode(codeUnits),
      VE: x0 => x0.parent,
      VF: x0 => x0.innerHeight,
      VG: x0 => x0.selectionDirection,
      VH: () => globalThis.window._flutter_skwasmInstance,
      VI: (a, i) => a.splice(i, 1),
      VJ: x0 => x0.selectedTrack,
      VK: l => new DataView(new ArrayBuffer(l)),
      VL: x0 => x0.code,
      VM: x0 => x0.session,
      VN: x0 => x0.uid,
      VO: (x0,x1,x2) => globalThis.firebase_analytics.setUserProperties(x0,x1,x2),
      VP: (x0,x1) => x0.connect(x1),
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      WC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      WD: () => new TextDecoder("utf-8", {fatal: true}),
      WE: x0 => x0.timeStamp,
      WF: x0 => x0.innerWidth,
      WG: x0 => x0.selectionStart,
      WH: x0 => x0.fontFallbackBaseUrl,
      WI: a => a.pop(),
      WJ: x0 => x0.completed,
      WK: x0 => x0.abort(),
      WL: x0 => x0.repeat,
      WM: x0 => x0.phoneNumber,
      WN: x0 => x0.providerData,
      WO: (x0,x1,x2,x3) => globalThis.firebase_analytics.logEvent(x0,x1,x2,x3),
      WP: x0 => x0.load(),
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new DataView(x0,x1,x2),
      XC: x0 => x0.style,
      XD: () => new TextDecoder("utf-8", {fatal: false}),
      XE: (x0,x1) => x0.hasAttribute(x1),
      XF: x0 => x0.height,
      XG: x0 => x0.selectionEnd,
      XH: (x0,x1,x2) => x0.slice(x1,x2),
      XI: () => new AbortController(),
      XJ: x0 => x0.ready,
      XK: (a, l) => a.length = l,
      XL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XM: x0 => x0.uid,
      XN: x0 => x0.tenantId,
      XO: x0 => x0.measurementId,
      XP: x0 => x0.destination,
      Y: x0 => x0.unicode,
      YB: (o, p) => o[p],
      YC: x0 => x0.debugShowSemanticsNodes,
      YD: (a, i, v) => a[i] = v,
      YE: x0 => x0.type,
      YF: x0 => x0.width,
      YG: (x0,x1) => { x0.name = x1 },
      YH: (x0,x1) => x0.decode(x1),
      YI: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      YJ: x0 => x0.tracks,
      YK: x0 => x0.decode(),
      YL: x0 => globalThis.Wakelock.toggle(x0),
      YM: x0 => x0.enrollmentTime,
      YN: x0 => x0.refreshToken,
      YO: x0 => x0.appId,
      YP: x0 => x0.code,
      Z: x0 => x0.ignoreCase,
      ZB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      ZC: (x0,x1) => x0.warn(x1),
      ZD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      ZE: (x0,x1) => x0.getModifierState(x1),
      ZF: x0 => x0.clientHeight,
      ZG: (x0,x1) => { x0.placeholder = x1 },
      ZH: (x0,x1) => x0.adoptText(x1),
      ZI: (x0,x1) => globalThis.fetch(x0,x1),
      ZJ: () => globalThis.window.ImageDecoder,
      ZK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      ZL: (x0,x1) => x0.appendChild(x1),
      ZM: x0 => x0.factorId,
      ZN: x0 => x0.photoURL,
      ZO: x0 => x0.messagingSenderId,
      ZP: x0 => x0.message,
      a: x0 => x0.multiline,
      aB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      aC: x0 => x0.console,
      aD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aE: x0 => x0.buttons,
      aF: x0 => x0.clientWidth,
      aG: (x0,x1) => { x0.autocomplete = x1 },
      aH: x0 => x0.first(),
      aI: (x0,x1) => x0.get(x1),
      aJ: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      aK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aL: x0 => x0.id,
      aM: x0 => x0.displayName,
      aN: x0 => x0.phoneNumber,
      aO: x0 => x0.authDomain,
      aP: x0 => x0.error,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: o => o.byteOffset,
      bC: () => globalThis.window,
      bD: (s) => +s,
      bE: x0 => x0.ctrlKey,
      bF: x0 => x0.isConnected,
      bG: (x0,x1) => { x0.type = x1 },
      bH: x0 => x0.next(),
      bI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      bJ: (a, s, e) => a.slice(s, e),
      bK: (x0,x1,x2) => x0.addEventListener(x1,x2),
      bL: (x0,x1) => x0.createElement(x1),
      bM: x0 => x0.hints,
      bN: x0 => x0.lastSignInTime,
      bO: x0 => x0.projectId,
      bP: x0 => x0.duration,
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.buffer,
      cC: (o, c) => o instanceof c,
      cD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      cE: x0 => x0.getBoundingClientRect(),
      cF: x0 => x0.head,
      cG: (x0,x1) => { x0.name = x1 },
      cH: x0 => x0.current(),
      cI: (x0,x1) => x0.forEach(x1),
      cJ: x0 => new WeakRef(x0),
      cK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cL: (x0,x1) => { x0.id = x1 },
      cM: x0 => x0.tenantId,
      cN: x0 => x0.creationTime,
      cO: (x0,x1,x2,x3,x4,x5,x6,x7) => ({apiKey: x0,authDomain: x1,databaseURL: x2,projectId: x3,storageBucket: x4,messagingSenderId: x5,measurementId: x6,appId: x7}),
      cP: (x0,x1) => { x0.playbackRate = x1 },
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: Function.prototype.call.bind(DataView.prototype.getUint8),
      dC: (x0,x1) => x0[x1],
      dD: s => s.trim(),
      dE: x0 => x0.y,
      dF: (x0,x1) => { x0.content = x1 },
      dG: (x0,x1) => { x0.placeholder = x1 },
      dH: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      dI: x0 => x0.name,
      dJ: x0 => x0.deref(),
      dK: x0 => x0.send(),
      dL: (x0,x1) => { x0.src = x1 },
      dM: x0 => x0.phoneNumber,
      dN: x0 => x0.metadata,
      dO: (x0,x1) => globalThis.firebase_core.initializeApp(x0,x1),
      dP: (x0,x1) => { x0.volume = x1 },
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: (b, o) => new DataView(b, o),
      eC: x0 => x0.length,
      eD: x0 => x0.classList,
      eE: x0 => x0.x,
      eF: (x0,x1) => { x0.name = x1 },
      eG: (x0,x1) => { x0.scrollTop = x1 },
      eH: x0 => x0.v8BreakIterator,
      eI: x0 => x0.statusText,
      eJ: () => globalThis.WeakRef,
      eK: x0 => x0.status,
      eL: (x0,x1) => { x0.async = x1 },
      eM: x0 => x0.email,
      eN: x0 => x0.isAnonymous,
      eO: x0 => globalThis.firebase_core.initializeApp(x0),
      eP: (x0,x1) => { x0.crossOrigin = x1 },
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o, l) => new DataView(b, o, l),
      fC: (string, token) => string.split(token),
      fD: x0 => x0.relatedTarget,
      fE: x0 => x0.top,
      fF: (x0,x1) => x0.removeChild(x1),
      fG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      fH: () => globalThis.Intl,
      fI: x0 => x0.url,
      fJ: o => o.byteLength,
      fK: x0 => x0.response,
      fL: (x0,x1) => { x0.charset = x1 },
      fM: (x0,x1) => globalThis.firebase_auth.getMultiFactorResolver(x0,x1),
      fN: x0 => x0.emailVerified,
      fO: x0 => x0.storageBucket,
      fP: (x0,x1) => { x0.preload = x1 },
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      gC: o => o instanceof Array,
      gD: x0 => x0.hasFocus(),
      gE: x0 => x0.left,
      gF: x0 => x0.firstChild,
      gG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      gH: (x0,x1) => x0.segment(x1),
      gI: x0 => x0.status,
      gJ: (a, i) => a.splice(i, 1)[0],
      gK: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      gL: (x0,x1) => { x0.type = x1 },
      gM: x0 => x0.customData,
      gN: x0 => x0.email,
      gO: x0 => x0.databaseURL,
      gP: x0 => x0.extraAssets,
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      hC: (a, i) => a[i],
      hD: x0 => x0.shiftKey,
      hE: x0 => x0.scrollTop,
      hF: x0 => x0.viewConstraints,
      hG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      hH: x0 => x0.index,
      hI: x0 => x0.getReader(),
      hJ: () => new XMLHttpRequest(),
      hK: (x0,x1) => { x0.responseType = x1 },
      hL: (x0,x1) => x0.querySelector(x1),
      hM: x0 => x0.message,
      hN: x0 => x0.displayName,
      hO: x0 => x0.apiKey,
      hP: x0 => x0.fontManifest,
      i: x0 => new Promise(x0),
      iB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      iC: a => a.length,
      iD: x0 => x0.body,
      iE: x0 => x0.offsetTop,
      iF: x0 => x0.hostElement,
      iG: x0 => x0.keyCode,
      iH: x0 => x0.next(),
      iI: x0 => x0.read(),
      iJ: (x0,x1) => { x0.responseType = x1 },
      iK: () => new XMLHttpRequest(),
      iL: (x0,x1) => x0.canShare(x1),
      iM: x0 => x0.code,
      iN: x0 => globalThis.firebase_auth.multiFactor(x0),
      iO: x0 => x0.options,
      iP: x0 => x0.assetManifest,
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: (t, s) => t.set(s),
      jC: (x0,x1) => x0.test(x1),
      jD: x0 => x0.visibilityState,
      jE: x0 => x0.scrollLeft,
      jF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jG: (x0,x1) => x0.scrollIntoView(x1),
      jH: x0 => x0.value,
      jI: x0 => x0.value,
      jJ: x0 => x0.hostname,
      jK: (a, s, e) => a.splice(s, e),
      jL: (x0,x1) => x0.share(x1),
      jM: x0 => x0.idToken,
      jN: x0 => x0.toJSON(),
      jO: () => globalThis.firebase_core.SDK_VERSION,
      jP: x0 => x0.buildConfig,
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      kC: x0 => x0.userAgent,
      kD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      kE: x0 => x0.offsetLeft,
      kF: x0 => ({runApp: x0}),
      kG: x0 => x0.multiViewEnabled,
      kH: x0 => x0.done,
      kI: x0 => x0.done,
      kJ: x0 => x0.port,
      kK: x0 => globalThis.URL.createObjectURL(x0),
      kL: x0 => x0.message,
      kM: x0 => x0.secret,
      kN: x0 => x0.user,
      kO: (x0,x1,x2) => globalThis.firebase_core.registerVersion(x0,x1,x2),
      kP: x0 => x0.length,
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      lC: x0 => x0.navigator,
      lD: x0 => x0.disconnect(),
      lE: x0 => x0.offsetParent,
      lF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      lG: (x0,x1) => x0.replaceWith(x1),
      lH: (o, m, a) => o[m].apply(o, a),
      lI: x0 => x0.cancel(),
      lJ: x0 => x0.protocol,
      lK: x0 => ({type: x0}),
      lL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      lM: x0 => x0.accessToken,
      lN: x0 => globalThis.firebase_auth.OAuthProvider.credentialFromResult(x0),
      lO: (x0,x1) => x0.debug(x1),
      lP: x0 => x0.getReader(),
      m: o => [o],
      mB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      mC: Function.prototype.call.bind(String.prototype.toLowerCase),
      mD: x0 => new Intl.Locale(x0),
      mE: x0 => x0.offsetY,
      mF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      mG: (x0,x1) => { x0.className = x1 },
      mH: x0 => x0.iterator,
      mI: x0 => x0.body,
      mJ: x0 => x0.location,
      mK: (x0,x1) => new Blob(x0,x1),
      mL: x0 => x0.click(),
      mM: x0 => x0.signInMethod,
      mN: x0 => x0.username,
      mO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      mP: x0 => x0.value,
      n: (o0, o1) => [o0, o1],
      nB: Function.prototype.call.bind(DataView.prototype.getUint32),
      nC: Object.is,
      nD: x0 => x0.region,
      nE: x0 => x0.offsetX,
      nF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      nG: (x0,x1) => { x0.tabIndex = x1 },
      nH: () => globalThis.Symbol,
      nI: x0 => x0.headers,
      nJ: () => globalThis.window,
      nK: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      nL: x0 => x0.remove(),
      nM: x0 => x0.providerId,
      nN: x0 => x0.providerId,
      nO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nP: x0 => x0.done,
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      oC: x0 => x0.vendor,
      oD: x0 => x0.script,
      oE: (o, p, r) => o.replace(p, () => r),
      oF: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      oG: (x0,x1) => { x0.action = x1 },
      oH: (x0,x1) => new Intl.Segmenter(x0,x1),
      oI: x0 => x0.signal,
      oJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      oK: x0 => x0.arrayBuffer(),
      oL: (o, a) => o + a,
      oM: x0 => x0.message,
      oN: x0 => x0.profile,
      oO: (x0,x1) => ({createScript: x0,createScriptURL: x1}),
      oP: x0 => x0.read(),
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: Function.prototype.call.bind(DataView.prototype.getInt32),
      pC: (x0,x1) => x0.createTextNode(x1),
      pD: x0 => x0.language,
      pE: (o, p, r) => o.replaceAll(p, () => r),
      pF: x0 => x0.history,
      pG: (x0,x1) => { x0.method = x1 },
      pH: x0 => x0.Segmenter,
      pI: x0 => x0.naturalHeight,
      pJ: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      pK: (x0,x1) => x0.transferFromImageBitmap(x1),
      pL: x0 => x0.children,
      pM: x0 => x0.code,
      pN: x0 => x0.isNewUser,
      pO: (x0,x1,x2) => x0.createPolicy(x1,x2),
      pP: x0 => x0.body,
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      qC: (x0,x1) => { x0.id = x1 },
      qD: x0 => x0.languages,
      qE: x0 => x0.deltaMode,
      qF: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      qG: (x0,x1) => { x0.noValidate = x1 },
      qH: () => new TextDecoder(),
      qI: x0 => x0.naturalWidth,
      qJ: (x0,x1) => x0.send(x1),
      qK: x0 => x0.rasterEndMilliseconds,
      qL: (x0,x1) => { x0.download = x1 },
      qM: x0 => x0.name,
      qN: x0 => globalThis.firebase_auth.getAdditionalUserInfo(x0),
      qO: (x0,x1) => x0.createScriptURL(x1),
      qP: x0 => x0.assetBase,
      r: (o, p) => o[p],
      rB: o => o instanceof Uint16Array,
      rC: (x0,x1) => { x0.nonce = x1 },
      rD: (x0,x1) => x0.observe(x1),
      rE: x0 => x0.deltaY,
      rF: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      rG: x0 => x0.click(),
      rH: (map, o, v) => map.set(o, v),
      rI: (x0,x1) => x0.createElement(x1),
      rJ: x0 => x0.abort(),
      rK: x0 => x0.rasterStartMilliseconds,
      rL: (x0,x1) => { x0.display = x1 },
      rM: (x0,x1,x2) => globalThis.firebase_auth.sendPasswordResetEmail(x0,x1,x2),
      rN: (x0,x1,x2) => globalThis.firebase_auth.createUserWithEmailAndPassword(x0,x1,x2),
      rO: (x0,x1,x2) => x0.createScript(x1,x2),
      rP: x0 => x0.loader,
      s: () => globalThis,
      sB: Function.prototype.call.bind(DataView.prototype.getUint16),
      sC: x0 => x0.nonce,
      sD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      sE: x0 => x0.deltaX,
      sF: o => Object.keys(o),
      sG: (x0,x1) => x0.getElementsByClassName(x1),
      sH: (map, o) => map.get(o),
      sI: (x0,x1) => { x0.pointerEvents = x1 },
      sJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      sK: x0 => x0.imageBitmaps,
      sL: x0 => x0.style,
      sM: (x0,x1,x2) => ({errorMap: x0,persistence: x1,popupRedirectResolver: x2}),
      sN: (x0,x1,x2) => globalThis.firebase_auth.signInWithEmailAndPassword(x0,x1,x2),
      sO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sP: () => globalThis._flutter,
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: o => o instanceof Int16Array,
      tC: () => globalThis.window.flutterConfiguration,
      tD: x0 => new ResizeObserver(x0),
      tE: x0 => x0.wheelDeltaY,
      tF: x0 => x0.state,
      tG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      tH: () => new WeakMap(),
      tI: (x0,x1) => { x0.height = x1 },
      tJ: (x0,x1) => { x0.withCredentials = x1 },
      tK: (x0,x1) => { x0.height = x1 },
      tL: (x0,x1) => { x0.href = x1 },
      tM: (x0,x1) => globalThis.firebase_auth.initializeAuth(x0,x1),
      tN: (x0,x1) => globalThis.firebase_auth.signInWithCredential(x0,x1),
      tO: (o, p) => delete o[p],
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: Function.prototype.call.bind(DataView.prototype.getInt16),
      uC: (x0,x1) => x0.attachShadow(x1),
      uD: (x0,x1) => x0.getPropertyValue(x1),
      uE: x0 => x0.wheelDeltaX,
      uF: x0 => x0.state,
      uG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      uH: (handle) => clearInterval(handle),
      uI: (x0,x1) => { x0.width = x1 },
      uJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      uK: (x0,x1) => { x0.width = x1 },
      uL: (x0,x1) => ({files: x0,text: x1}),
      uM: () => globalThis.firebase_auth.browserPopupRedirectResolver,
      uN: (x0,x1) => globalThis.firebase_auth.signInWithPopup(x0,x1),
      uO: (x0,x1) => { x0.text = x1 },
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: o => o instanceof Uint8ClampedArray,
      vC: (x0,x1) => x0.createElement(x1),
      vD: x0 => globalThis.parseFloat(x0),
      vE: x0 => x0.bottom,
      vF: (x0,x1) => x0.go(x1),
      vG: (x0,x1) => x0.dispatchEvent(x1),
      vH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      vI: x0 => x0.style,
      vJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vK: x0 => x0.convertToBlob(),
      vL: x0 => ({files: x0}),
      vM: () => globalThis.firebase_auth.debugErrorMap,
      vN: x0 => x0.signOut(),
      vO: (x0,x1) => { x0.text = x1 },
      w: (l, r) => l === r,
      wB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      wC: x0 => x0.scale,
      wD: (x0,x1) => x0.getComputedStyle(x1),
      wE: x0 => x0.right,
      wF: x0 => x0.hash,
      wG: (x0,x1) => x0.createEvent(x1),
      wH: () => Date.now(),
      wI: (x0,x1) => { x0.src = x1 },
      wJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wK: (x0,x1,x2) => new ImageData(x0,x1,x2),
      wL: x0 => ({text: x0}),
      wM: () => globalThis.firebase_auth.browserSessionPersistence,
      wN: x0 => x0.call(),
      wO: x0 => x0.trustedTypes,
      x: x0 => x0.random(),
      xB: Function.prototype.call.bind(DataView.prototype.setInt32),
      xC: x0 => x0.visualViewport,
      xD: x0 => x0.documentElement,
      xE: x0 => x0.clientY,
      xF: x0 => x0.location,
      xG: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      xH: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      xI: () => globalThis.document,
      xJ: (x0,x1) => x0.getResponseHeader(x1),
      xK: (x0,x1) => x0.getContext(x1),
      xL: () => ({}),
      xM: () => globalThis.firebase_auth.browserLocalPersistence,
      xN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xO: () => globalThis.console,
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setUint32),
      yC: x0 => x0.devicePixelRatio,
      yD: x0 => x0.computedStyleMap(),
      yE: x0 => x0.clientX,
      yF: x0 => x0.search,
      yG: x0 => x0.readText(),
      yH: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      yI: x0 => x0.src,
      yJ: x0 => x0.responseText,
      yK: (x0,x1) => new OffscreenCanvas(x0,x1),
      yL: (x0,x1,x2) => new File(x0,x1,x2),
      yM: () => globalThis.firebase_auth.indexedDBLocalPersistence,
      yN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      yO: x0 => x0.trustedTypes,
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setInt16),
      zC: x0 => x0.height,
      zD: (x0,x1) => x0.get(x1),
      zE: x0 => x0.changedTouches,
      zF: x0 => x0.pathname,
      zG: x0 => x0.clipboard,
      zH: (o, p) => p in o,
      zI: x0 => x0.close(),
      zJ: x0 => x0.status,
      zK: x0 => x0.allocationSize(),
      zL: (x0,x1) => { x0.type = x1 },
      zM: x0 => globalThis.firebase_core.getApp(x0),
      zN: (x0,x1,x2) => x0.onIdTokenChanged(x1,x2),
      zO: (x0,x1) => { x0.crossOrigin = x1 },

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
